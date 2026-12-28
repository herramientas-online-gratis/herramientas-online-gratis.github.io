/* Funciones compartidas por todas las herramientas. */
(function () {
  'use strict';

  var Web = (window.Web = {});

  Web.$ = function (sel, base) { return (base || document).querySelector(sel); };
  Web.$$ = function (sel, base) { return Array.from((base || document).querySelectorAll(sel)); };

  /* ---------- Idioma ----------
     Los textos se escriben en español. Las páginas de /en/ cargan antes en.js,
     que trae la traducción de cada uno. {0}, {1}… se sustituyen por los datos. */
  Web.ingles = document.documentElement.lang === 'en';
  Web.local = Web.ingles ? 'en-US' : 'es-ES';
  Web.t = function (texto) {
    var datos = arguments;
    var final = (Web.ingles && window.TEXTOS_EN && window.TEXTOS_EN[texto]) || texto;
    return final.replace(/\{(\d)\}/g, function (_, i) { return datos[Number(i) + 1]; });
  };

  /* Crea un elemento. El texto va siempre con textContent, nunca como HTML. */
  Web.crear = function (etiqueta, props, hijos) {
    var el = document.createElement(etiqueta);
    Object.entries(props || {}).forEach(function (par) {
      if (par[0] in el) el[par[0]] = par[1];
      else el.setAttribute(par[0], par[1]);
    });
    (hijos || []).forEach(function (h) { if (h) el.append(h); });
    return el;
  };

  /* ---------- Números ---------- */

  /* Acepta "1,5", "1.5", "1.234,56" y "1,234.56".
     Un punto seguido de tres cifras ("1.500") se lee como separador de miles;
     en ese caso devuelve ambiguo = true para poder avisar.
     En inglés es al revés: la coma separa los miles y el punto los decimales. */
  Web.leerNumero = function (texto) {
    var t = String(texto).trim().replace(/[\s\u00a0\u202f']/g, '').replace(/^[\u2212\u2013]/, '-');
    var ambiguo = false;
    if (!/^[+-]?[\d.,]+$/.test(t) || !/\d/.test(t)) return { valor: NaN, ambiguo: false };
    var coma = t.lastIndexOf(',');
    var punto = t.lastIndexOf('.');
    if (coma > -1 && punto > -1) {
      if (coma > punto) t = t.replace(/\./g, '').replace(',', '.');
      else t = t.replace(/,/g, '');
    } else if (coma > -1) {
      t = t.split(',').length > 2 || (Web.ingles && /^[+-]?[1-9]\d{0,2},\d{3}$/.test(t)) ? t.replace(/,/g, '') : t.replace(',', '.');
    } else if (/^[+-]?[1-9]\d{0,2}(\.\d{3})+$/.test(t) && !(Web.ingles && t.split('.').length === 2)) {
      ambiguo = t.split('.').length === 2;
      t = t.replace(/\./g, '');
    }
    return { valor: /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN, ambiguo: ambiguo };
  };

  Web.formatoNumero = function (n, maxDecimales) {
    if (!isFinite(n)) return '';
    n = Number(n.toPrecision(12)); // quita restos de coma flotante, como 0,30000000000000004
    if (n === 0) return '0';
    var abs = Math.abs(n);
    if (maxDecimales === undefined) {
      if (abs >= 1e15 || abs < 1e-6) {
        var p = n.toExponential(5).split('e');
        return p[0].replace(/\.?0+$/, '').replace('.', Web.ingles ? '.' : ',') + ' × 10' + String(Number(p[1])).replace(/./g, function (c) { return '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]; });
      }
      if (abs < 1) return n.toLocaleString(Web.local, { maximumSignificantDigits: 6 });
      maxDecimales = abs >= 1000 ? 4 : 6;
    }
    var s = n.toLocaleString(Web.local, { maximumFractionDigits: maxDecimales });
    return s === '-0' ? '0' : s;
  };

  Web.formatoBytes = function (b) {
    if (b < 1000) return b + ' B';
    if (b < 999500) return (b / 1000).toLocaleString(Web.local, { maximumFractionDigits: b < 10000 ? 1 : 0 }) + ' KB';
    return (b / 1e6).toLocaleString(Web.local, { maximumFractionDigits: 2 }) + ' MB';
  };

  /* ---------- Archivos ---------- */

  Web.descargar = function (blob, nombre) {
    var url = URL.createObjectURL(blob);
    var a = Web.crear('a', { href: url, download: nombre });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  };

  Web.sinExtension = function (nombre) { return nombre.replace(/\.[^.]+$/, '') || Web.t('archivo'); };

  /* Evita que dos archivos del ZIP se llamen igual. */
  Web.nombreUnico = function (nombre, usados) {
    var base = Web.sinExtension(nombre);
    var ext = nombre.slice(base.length);
    var final = nombre;
    for (var i = 2; usados.has(final.toLowerCase()); i++) final = base + '-' + i + ext;
    usados.add(final.toLowerCase());
    return final;
  };

  var cargados = {};
  Web.cargarScript = function (src) {
    if (!cargados[src]) {
      cargados[src] = new Promise(function (ok, error) {
        var s = Web.crear('script', { src: src });
        s.onload = ok;
        s.onerror = function () {
          delete cargados[src];
          s.remove();
          error(new Error('No se ha podido cargar ' + src));
        };
        document.head.append(s);
      });
    }
    return cargados[src];
  };

  /* archivos: [{ nombre, blob }] */
  Web.descargarZip = async function (archivos, nombreZip) {
    await Web.cargarScript(Web.raiz + 'assets/lib/jszip/jszip.min.js');
    var zip = new window.JSZip();
    var usados = new Set();
    archivos.forEach(function (a) { zip.file(Web.nombreUnico(a.nombre, usados), a.blob); });
    Web.descargar(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), nombreZip);
  };

  /* Zona para elegir, arrastrar o pegar archivos. */
  Web.zonaArchivos = function (zona, alRecibir) {
    var input = Web.$('input[type=file]', zona);
    input.addEventListener('change', function () {
      var lista = Array.from(input.files);
      input.value = '';
      if (lista.length) alRecibir(lista);
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (!e.dataTransfer || !Array.from(e.dataTransfer.types).includes('Files')) return;
        e.preventDefault();
        zona.classList.add('arrastrando');
      });
    });
    document.addEventListener('dragleave', function (e) {
      if (!e.relatedTarget) zona.classList.remove('arrastrando');
    });
    document.addEventListener('drop', function (e) {
      zona.classList.remove('arrastrando');
      if (!e.dataTransfer || !e.dataTransfer.files.length) return;
      e.preventDefault();
      alRecibir(Array.from(e.dataTransfer.files));
    });
    document.addEventListener('paste', function (e) {
      var lista = Array.from((e.clipboardData && e.clipboardData.files) || []);
      if (lista.length) alRecibir(lista);
    });
  };

  /* ---------- Copiar ---------- */

  Web.copiar = async function (texto, boton) {
    var bien = true;
    try {
      await navigator.clipboard.writeText(texto);
    } catch (e) {
      var t = Web.crear('textarea', { value: texto });
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t);
      t.select();
      bien = document.execCommand('copy');
      t.remove();
      boton.focus();
    }
    clearTimeout(boton._t);
    boton._texto = boton._texto || boton.textContent;
    boton.textContent = Web.t(bien ? 'Copiado' : 'No se ha podido copiar');
    boton._t = setTimeout(function () { boton.textContent = boton._texto; }, 1800);
  };

  Web.retardo = function (fn, ms) {
    var t;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  };

  /* Ruta a la raíz de la web, deducida de la dirección de este archivo. */
  Web.raiz = new URL('../../', document.currentScript.src).href;

  /* ---------- Menú en el móvil ---------- */
  var boton = Web.$('.menu-boton');
  if (boton) {
    var cabecera = boton.closest('.cabecera');
    var abrir = function (si) {
      cabecera.classList.toggle('abierta', si);
      boton.setAttribute('aria-expanded', String(si));
    };
    boton.addEventListener('click', function () { abrir(!cabecera.classList.contains('abierta')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && cabecera.classList.contains('abierta')) { abrir(false); boton.focus(); }
    });
  }

  /* ---------- Contador de visitas (GoatCounter, sin cookies) ----------
     Está aquí porque todas las páginas cargan este archivo.
     Las visitas en local no se cuentan. */
  document.head.append(Web.crear('script', {
    async: true,
    src: 'https://gc.zgo.at/count.js',
    'data-goatcounter': 'https://herramientas-online.goatcounter.com/count'
  }));
})();
