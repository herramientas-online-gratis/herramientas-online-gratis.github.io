(function () {
  'use strict';
  var $ = Web.$, crear = Web.crear, t = Web.t;
  var MAX_PIXELES = 16777216; // por encima, los móviles no pueden crear la imagen
  var LIB = Web.raiz + 'assets/lib/pdfjs/';

  var panel = $('#panel'), estado = $('#estado'), paginas = $('#paginas');
  var clave = $('#clave'), formClave = $('#form-clave');
  var archivo, pdf, resultados = [], vuelta = 0, pdfjs;

  function decir(texto, error) {
    estado.textContent = texto;
    estado.classList.toggle('error', !!error);
  }

  /* Los mapas de caracteres (chino, japonés, coreano…) van en un solo archivo
     que solo se descarga si el PDF lo necesita. */
  var mapas;
  class Datos {
    async fetch(p) {
      if (p.kind === 'cMapUrl') {
        mapas = mapas || fetch(LIB + 'cmaps.json').then(function (r) {
          if (!r.ok) throw new Error('cmaps');
          return r.json();
        });
        var b64 = (await mapas)[p.filename.replace(/\.bcmap$/, '') + '.bcmap'];
        return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); });
      }
      var r = await fetch(LIB + (p.kind === 'wasmUrl' ? 'wasm/' : 'fuentes/') + p.filename);
      if (!r.ok) throw new Error(p.filename);
      return new Uint8Array(await r.arrayBuffer());
    }
  }

  async function cargarLibreria() {
    if (!pdfjs) {
      pdfjs = await import(LIB + 'pdf.min.js');
      pdfjs.GlobalWorkerOptions.workerSrc = LIB + 'pdf.worker.min.js';
    }
    return pdfjs;
  }

  async function abrir(password) {
    var mia = ++vuelta;
    limpiar();
    panel.hidden = false;
    $('#opciones').hidden = true;
    formClave.hidden = true;
    $('#nombre').textContent = archivo.name;
    decir(t('Abriendo el PDF…'));
    if (pdf) { pdf.loadingTask.destroy(); pdf = null; }

    var lib;
    try { lib = await cargarLibreria(); } catch (e) {
      if (mia !== vuelta) return;
      return decir(t('No se ha podido cargar el conversor. Comprueba la conexión y que el navegador esté actualizado.'), true);
    }
    try {
      var doc = await lib.getDocument({
        data: new Uint8Array(await archivo.arrayBuffer()),
        password: password,
        BinaryDataFactory: Datos,
        cMapUrl: LIB, cMapPacked: true,
        standardFontDataUrl: LIB + 'fuentes/',
        wasmUrl: LIB + 'wasm/',
        useWorkerFetch: false
      }).promise;
      if (mia !== vuelta) return doc.loadingTask.destroy();
      pdf = doc;
      $('#opciones').hidden = false;
      $('#rango').value = '';
      $('#rango').placeholder = pdf.numPages > 1 ? '1-' + pdf.numPages : '1';
      decir(pdf.numPages === 1 ? t('1 página.') : t('{0} páginas.', pdf.numPages));
    } catch (e) {
      if (mia !== vuelta) return;
      if (e.name === 'PasswordException') {
        formClave.hidden = false;
        decir(t(password ? 'La contraseña no es correcta.' : 'Este PDF está protegido. Escribe su contraseña para abrirlo.'), !!password);
        clave.value = '';
        clave.focus();
      } else {
        decir(t('No se ha podido abrir. Puede que el archivo esté dañado o que no sea un PDF.'), true);
      }
    }
  }

  /* "1-3, 5" → [1, 2, 3, 5]. Devuelve null si no se entiende. */
  function leerRango(texto, total) {
    texto = texto.replace(/\s*[-–]\s*/g, '-').trim();
    var lista = new Set();
    if (!texto) { for (var i = 1; i <= total; i++) lista.add(i); return Array.from(lista); }
    for (var parte of texto.split(/[,;\s]+/).filter(Boolean)) {
      var m = parte.match(/^(\d+)(?:-(\d+))?$/);
      if (!m) return null;
      var a = Number(m[1]), b = Number(m[2] || m[1]);
      if (a < 1 || b < a || b > total) return null;
      for (var n = a; n <= b; n++) lista.add(n);
    }
    return lista.size ? Array.from(lista).sort(function (x, y) { return x - y; }) : null;
  }

  function limpiar() {
    resultados.forEach(function (r) { URL.revokeObjectURL(r.url); });
    resultados = [];
    paginas.textContent = '';
    $('#zip').hidden = true;
  }

  async function paginaAImagen(n, ppp, tipo) {
    var pag = await pdf.getPage(n);
    var base = pag.getViewport({ scale: 1 });
    var escala = ppp / 72, tope = Math.sqrt(MAX_PIXELES / (base.width * base.height));
    var reducida = escala > tope;
    var vista = pag.getViewport({ scale: Math.min(escala, tope) });
    var lienzo = crear('canvas', { width: Math.max(1, Math.floor(vista.width)), height: Math.max(1, Math.floor(vista.height)) });
    await pag.render({ canvas: lienzo, viewport: vista, background: '#ffffff' }).promise;
    var blob = await new Promise(function (ok) { lienzo.toBlob(ok, tipo, 0.92); });
    var r = { blob: blob, ancho: lienzo.width, alto: lienzo.height, reducida: reducida };
    lienzo.width = lienzo.height = 0; // libera memoria en el móvil
    pag.cleanup();
    if (!blob) throw new Error('imagen');
    return r;
  }

  async function convertir() {
    var lista = leerRango($('#rango').value, pdf.numPages);
    if (!lista) {
      $('#rango').focus();
      return decir(t('Revisa las páginas. Este PDF tiene {0}. Ejemplo: 1-3, 5', pdf.numPages), true);
    }
    var mia = ++vuelta, tipo = $('#formato').value, ppp = Number($('#ppp').value);
    var ext = tipo === 'image/png' ? 'png' : 'jpg', cifras = String(pdf.numPages).length;
    var fallos = [], reducidas = 0;
    limpiar();
    $('#convertir').disabled = true;
    $('#cancelar').hidden = false;

    for (var i = 0; i < lista.length; i++) {
      var n = lista[i], r;
      decir(t('Convirtiendo página {0} de {1}…', i + 1, lista.length));
      try { r = await paginaAImagen(n, ppp, tipo); } catch (e) { r = null; }
      if (mia !== vuelta) return;
      if (!r) { fallos.push(n); continue; }
      if (r.reducida) reducidas++;
      r.nombre = Web.sinExtension(archivo.name) + t('-pagina-') + String(n).padStart(cifras, '0') + '.' + ext;
      r.url = URL.createObjectURL(r.blob);
      resultados.push(r);
      paginas.append(crear('li', { className: 'pagina' }, [
        crear('img', { src: r.url, alt: t('Página {0}', n), loading: 'lazy' }),
        crear('p', { textContent: t('Página {0}', n) + ' · ' + r.ancho + ' × ' + r.alto + ' px · ' + Web.formatoBytes(r.blob.size) }),
        crear('a', { className: 'boton', href: r.url, download: r.nombre, textContent: t('Descargar'), 'aria-label': t('Descargar página {0}', n) })
      ]));
    }
    fin();
    var texto = resultados.length === 1 ? t('1 imagen lista.') : t('{0} imágenes listas.', resultados.length);
    if (reducidas) texto += ' ' + t('Algunas se han hecho con menos resolución de la pedida por su gran tamaño.');
    if (fallos.length) texto += ' ' + t('No se han podido convertir las páginas: {0}.', fallos.join(', '));
    decir(texto, fallos.length > 0);
  }

  function fin() {
    $('#convertir').disabled = false;
    $('#cancelar').hidden = true;
    $('#zip').hidden = resultados.length < 2;
  }

  Web.zonaArchivos($('#zona'), function (lista) {
    var f = lista.find(function (x) { return x.type === 'application/pdf' || /\.pdf$/i.test(x.name); });
    fin();
    if (!f) {
      vuelta++;
      limpiar();
      panel.hidden = false;
      $('#opciones').hidden = formClave.hidden = true;
      $('#nombre').textContent = lista[0].name;
      return decir(t('Este archivo no es un PDF.'), true);
    }
    archivo = f;
    abrir();
  });
  formClave.addEventListener('submit', function (e) { e.preventDefault(); if (clave.value) abrir(clave.value); });
  $('#opciones').addEventListener('submit', function (e) { e.preventDefault(); if (pdf) convertir(); });
  $('#cancelar').addEventListener('click', function () {
    vuelta++;
    fin();
    decir(t('Conversión cancelada.') + (resultados.length ? ' ' + t('Puedes descargar las páginas que ya están hechas.') : ''));
  });
  $('#zip').addEventListener('click', async function () {
    var b = this;
    b.disabled = true;
    try { await Web.descargarZip(resultados, Web.sinExtension(archivo.name) + t('-imagenes.zip')); }
    catch (e) { decir(t('No se ha podido crear el ZIP. Descarga las páginas una a una.'), true); }
    b.disabled = false;
  });
})();
