(function () {
  'use strict';
  var $ = Web.$, crear = Web.crear, t = Web.t;

  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  var MAX_PIXELES_IOS = 16777216; // límite de <canvas> en iPhone y iPad
  var esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  var zona = $('#zona'), panel = $('#panel'), lista = $('#lista'), resumen = $('#resumen');
  var modo = $('#modo'), calidad = $('#calidad'), objetivo = $('#objetivo');
  var formato = $('#formato'), lado = $('#lado');
  var imagenes = [];
  var vuelta = 0;

  /* ---------- Codificación ---------- */

  function aBlob(lienzo, tipo, q) {
    return new Promise(function (ok, error) {
      lienzo.toBlob(function (b) {
        if (b && b.type === tipo) ok(b);
        else error(new Error(t('El navegador no puede crear este formato')));
      }, tipo, q);
    });
  }

  var obrero, pendientes = new Map(), numero = 0;
  function aPng(lienzo, colores) {
    if (!obrero) {
      obrero = new Worker(Web.raiz + 'assets/js/png-worker.js');
      obrero.onmessage = function (e) {
        var p = pendientes.get(e.data.id);
        pendientes.delete(e.data.id);
        if (e.data.error) p.error(new Error(e.data.error));
        else p.ok(new Blob([e.data.png], { type: 'image/png' }));
      };
      obrero.onerror = function () {
        pendientes.forEach(function (p) { p.error(new Error(t('Fallo al comprimir el PNG'))); });
        pendientes.clear();
        obrero.terminate();
        obrero = null;
      };
    }
    var datos = lienzo.getContext('2d').getImageData(0, 0, lienzo.width, lienzo.height).data.buffer;
    return new Promise(function (ok, error) {
      var id = ++numero;
      pendientes.set(id, { ok: ok, error: error });
      obrero.postMessage({ id: id, pixeles: datos, ancho: lienzo.width, alto: lienzo.height, colores: colores }, [datos]);
    });
  }

  function dibujar(img, ancho, alto, tipo) {
    var c = crear('canvas', { width: ancho, height: alto });
    var ctx = c.getContext('2d', { willReadFrequently: tipo === 'image/png' });
    if (!ctx) throw new Error(t('Imagen demasiado grande'));
    if (tipo === 'image/jpeg') { // JPG no admite transparencia
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, ancho, alto);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, ancho, alto);
    return c;
  }

  function codificar(lienzo, tipo, q) {
    if (tipo !== 'image/png') return aBlob(lienzo, tipo, q);
    return aPng(lienzo, q >= 1 ? 0 : Math.max(8, Math.round(256 * Math.pow(q, 1.5))));
  }

  /* Busca la mayor calidad que cabe en el tamaño pedido; si no basta, reduce las medidas. */
  async function hastaTamano(img, ancho, alto, tipo, max) {
    var escala = 1, blob, w, h;
    for (var intento = 0; intento < 10; intento++) {
      w = Math.max(1, Math.round(ancho * escala));
      h = Math.max(1, Math.round(alto * escala));
      var lienzo = dibujar(img, w, h, tipo);
      if (tipo === 'image/png') {
        blob = await codificar(lienzo, tipo, 0.9);
        if (blob.size > max) blob = await codificar(lienzo, tipo, 0.4);
        if (blob.size <= max) return { blob: blob, ancho: w, alto: h };
      } else {
        blob = await codificar(lienzo, tipo, 0.4);
        if (blob.size <= max) {
          var bajo = 0.4, alta = 0.95;
          for (var i = 0; i < 6; i++) {
            var medio = (bajo + alta) / 2;
            var b = await codificar(lienzo, tipo, medio);
            if (b.size <= max) { bajo = medio; blob = b; } else alta = medio;
          }
          return { blob: blob, ancho: w, alto: h };
        }
      }
      if (w <= 16 && h <= 16) break;
      escala *= Math.min(0.9, Math.max(0.3, Math.sqrt(max / blob.size) * 0.95));
    }
    return { blob: blob, ancho: w, alto: h, noCabe: true };
  }

  function abrir(archivo) {
    return createImageBitmap(archivo).catch(function () {
      return new Promise(function (ok, error) { // algunos formatos (HEIC en Safari) solo abren así
        var url = URL.createObjectURL(archivo);
        var img = new Image();
        img.onload = function () { URL.revokeObjectURL(url); ok(img); };
        img.onerror = function () { URL.revokeObjectURL(url); error(new Error(t('No se puede abrir esta imagen'))); };
        img.src = url;
      });
    });
  }

  function ajustes() {
    var kb = Web.leerNumero(objetivo.value).valor;
    return {
      porTamano: modo.value === 'tamano',
      calidad: Number(calidad.value) / 100,
      max: kb > 0 ? kb * 1000 : 0,
      formato: formato.value,
      lado: Number(lado.value)
    };
  }

  async function comprimir(archivo, a) {
    var img = await abrir(archivo);
    try {
      var w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
      var tipo = a.formato || (EXT[archivo.type] ? archivo.type : 'image/jpeg');
      var escala = a.lado ? Math.min(1, a.lado / Math.max(w0, h0)) : 1;
      if (esIOS) escala = Math.min(escala, Math.sqrt(MAX_PIXELES_IOS / (w0 * h0)));
      var w = Math.max(1, Math.round(w0 * escala)), h = Math.max(1, Math.round(h0 * escala));
      var igual = tipo === archivo.type && escala === 1;
      var original = { blob: archivo, ancho: w0, alto: h0, tipo: tipo, intacta: true };

      if (a.porTamano) {
        if (!a.max) throw new Error(t('Escribe un tamaño máximo en KB'));
        if (igual && archivo.size <= a.max) return original;
        var r = await hastaTamano(img, w, h, tipo, a.max);
        r.tipo = tipo;
        return r;
      }
      var blob = await codificar(dibujar(img, w, h, tipo), tipo, a.calidad);
      if (igual && blob.size >= archivo.size) return original;
      return { blob: blob, ancho: w, alto: h, tipo: tipo };
    } finally {
      if (img.close) img.close();
    }
  }

  /* ---------- Interfaz ---------- */

  function nombreFinal(it) { return Web.sinExtension(it.archivo.name) + t('-comprimida.') + EXT[it.resultado.tipo]; }

  function pintar(it) {
    it.detalle.textContent = '';
    it.boton.hidden = !it.resultado;
    it.fila.classList.toggle('con-error', !!it.error);
    if (it.error) { it.detalle.textContent = it.error; return; }
    if (!it.resultado) {
      it.detalle.textContent = Web.formatoBytes(it.archivo.size) + ' · ' + t('comprimiendo…');
      return;
    }
    var r = it.resultado, dif = 1 - r.blob.size / it.archivo.size;
    it.detalle.append(
      Web.formatoBytes(it.archivo.size) + ' → ',
      crear('strong', { textContent: Web.formatoBytes(r.blob.size) }),
      ' · ' + r.ancho + ' × ' + r.alto + ' px'
    );
    var nota = '';
    if (r.intacta) nota = t('Ya ocupaba menos. Se conserva el original sin cambios.');
    else if (r.noCabe) nota = t('No se ha podido bajar hasta el tamaño pedido.');
    else if (dif < 0) nota = t('En este formato ocupa más que el original.');
    if (nota) it.detalle.append(crear('span', { className: 'nota-fila', textContent: nota }));
    it.ahorro.textContent = r.intacta ? '' : (dif >= 0 ? '−' : '+') + t('{0} %', Math.round(Math.abs(dif) * 100));
    var url = URL.createObjectURL(r.blob);
    if (it.url) URL.revokeObjectURL(it.url);
    it.url = url;
    it.mini.src = url;
  }

  function pintarResumen() {
    var hechas = imagenes.filter(function (i) { return i.resultado; });
    var faltan = imagenes.filter(function (i) { return !i.resultado && !i.error; }).length;
    $('#zip').hidden = faltan > 0 || hechas.length < 2;
    if (!imagenes.length) { panel.hidden = true; return; }
    if (faltan) { resumen.textContent = t('Comprimiendo… quedan {0} de {1}', faltan, imagenes.length); return; }
    if (!hechas.length) { resumen.textContent = ''; return; }
    var antes = 0, ahora = 0;
    hechas.forEach(function (i) { antes += i.archivo.size; ahora += i.resultado.blob.size; });
    var pct = Math.round((1 - ahora / antes) * 100);
    resumen.textContent = Web.formatoBytes(antes) + ' → ' + Web.formatoBytes(ahora) +
      (pct > 0 ? t('. Has ahorrado un {0} %.', pct) : '.');
  }

  async function procesar() {
    var mia = ++vuelta, a = ajustes();
    imagenes.forEach(function (it) {
      if (it.firma !== JSON.stringify(a)) { it.resultado = null; it.error = it.rechazo || ''; it.ahorro.textContent = ''; pintar(it); }
    });
    pintarResumen();
    for (var it of imagenes.slice()) {
      if (it.resultado || it.error) continue;
      var r = null, fallo = '';
      try { r = await comprimir(it.archivo, a); } catch (e) { fallo = e.message || t('No se ha podido comprimir'); }
      if (mia !== vuelta) return; // han cambiado los ajustes o la lista
      it.resultado = r;
      it.error = fallo;
      it.firma = JSON.stringify(a);
      pintar(it);
      pintarResumen();
    }
  }
  var procesarLuego = Web.retardo(procesar, 250);

  function anadir(archivos) {
    archivos.forEach(function (archivo) {
      var it = { archivo: archivo };
      if (/gif|svg/.test(archivo.type)) it.rechazo = t('Los GIF y SVG no son compatibles. Usa JPG, PNG o WebP.');
      else if (!/^image\//.test(archivo.type) && !/\.(hei[cf]|avif)$/i.test(archivo.name)) it.rechazo = t('Este archivo no es una imagen.');
      it.error = it.rechazo || '';
      it.mini = crear('img', { className: 'mini', alt: '' });
      it.detalle = crear('p', { className: 'fila-detalle' });
      it.ahorro = crear('span', { className: 'ahorro' });
      it.boton = crear('button', { type: 'button', className: 'boton', textContent: t('Descargar'), hidden: true });
      it.boton.setAttribute('aria-label', t('Descargar') + ' ' + archivo.name);
      it.boton.addEventListener('click', function () { Web.descargar(it.resultado.blob, nombreFinal(it)); });
      it.fila = crear('li', { className: 'fila' }, [
        it.mini,
        crear('div', { className: 'fila-texto' }, [crear('p', { className: 'fila-nombre', textContent: archivo.name }), it.detalle]),
        it.ahorro, it.boton
      ]);
      lista.append(it.fila);
      imagenes.push(it);
      pintar(it);
    });
    panel.hidden = false;
    procesar();
  }

  Web.zonaArchivos(zona, anadir);

  function mostrarModo() {
    $('#campo-calidad').hidden = modo.value !== 'calidad';
    $('#campo-objetivo').hidden = modo.value !== 'tamano';
  }
  modo.addEventListener('change', function () { mostrarModo(); procesarLuego(); });
  calidad.addEventListener('input', function () { $('#calidad-valor').textContent = t('{0} %', calidad.value); procesarLuego(); });
  objetivo.addEventListener('input', Web.retardo(procesar, 600));
  formato.addEventListener('change', procesarLuego);
  lado.addEventListener('change', procesarLuego);
  mostrarModo();
  $('#calidad-valor').textContent = t('{0} %', calidad.value);

  $('#zip').addEventListener('click', async function () {
    var b = this;
    b.disabled = true;
    try {
      await Web.descargarZip(imagenes.filter(function (i) { return i.resultado; }).map(function (i) {
        return { nombre: nombreFinal(i), blob: i.resultado.blob };
      }), t('imagenes-comprimidas.zip'));
    } catch (e) { resumen.textContent = t('No se ha podido crear el ZIP. Descarga las imágenes una a una.'); }
    b.disabled = false;
  });

  $('#vaciar').addEventListener('click', function () {
    vuelta++;
    imagenes.forEach(function (i) { if (i.url) URL.revokeObjectURL(i.url); });
    imagenes = [];
    lista.textContent = '';
    pintarResumen();
  });

  // Safari no sabe crear WebP: se retira la opción si no funciona.
  aBlob(crear('canvas', { width: 1, height: 1 }), 'image/webp', 0.8).catch(function () {
    var op = $('option[value="image/webp"]', formato);
    op.disabled = true;
    op.textContent = t('WebP (no disponible en este navegador)');
  });
})();
