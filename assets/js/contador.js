(function () {
  'use strict';
  var $ = Web.$, crear = Web.crear;
  var texto = $('#texto');
  var PALABRA = /[\p{L}\p{N}\p{M}]+(?:[.,:'’\-·@/_][\p{L}\p{N}\p{M}]+)*/gu;
  var VACIAS = new Set((Web.ingles ? window.TEXTOS_EN.VACIAS : 'a al algo ante antes aquel aquella aún aunque así bien cada casi como cómo con contra cual cuál cuando de del desde donde dos e el él ella ellas ellos en entre era eran es esa esas ese eso esos esta está están estas este esto estos estar fue fueron ha han hasta hay he la las le les lo los más me mi mis muy mucho nada ni no nos o os otra otro otros para pero poco por porque pues que qué quien se sea ser si sí sido sin sobre solo son su sus también tan tanto te tiene todo toda todos todas tu tus un una uno unos unas usted va y ya yo').split(' '));
  var LIMITES = [['Publicación en X (Twitter)', 280], ['SMS', 160], ['Metadescripción de Google (orientativo)', 155], ['Título SEO (orientativo)', 60], ['Texto de Instagram', 2200]];
  var corte = window.Intl && Intl.Segmenter ? new Intl.Segmenter(Web.ingles ? 'en' : 'es', { granularity: 'grapheme' }) : null;
  var num = function (n) { return n.toLocaleString(Web.local); };

  function contar(t) { // un emoji cuenta como un carácter
    if (!corte || t.length > 100000) return Array.from(t).length;
    var n = 0;
    for (var _ of corte.segment(t)) n++; // eslint-disable-line no-unused-vars
    return n;
  }

  function duracion(palabras, porMinuto) {
    if (!palabras) return '0 s';
    var s = Math.max(1, Math.round(palabras / porMinuto * 60));
    if (s < 60) return s + ' s';
    var min = Math.floor(s / 60), h = Math.floor(min / 60);
    if (h) return h + ' h ' + (min % 60) + ' min';
    return min + ' min' + (min < 10 && s % 60 ? ' ' + (s % 60) + ' s' : '');
  }

  var filas = LIMITES.map(function (l) {
    var m = crear('meter', { min: 0, max: l[1], value: 0 });
    m.setAttribute('aria-label', Web.t(l[0]));
    var v = crear('span', { className: 'limite-valor' });
    $('#limites').append(crear('li', {}, [crear('span', { textContent: Web.t(l[0]) }), v, m]));
    return { max: l[1], barra: m, valor: v };
  });

  function actualizar() {
    var t = texto.value;
    var palabras = t.match(PALABRA) || [];
    var linea = t.replace(/\r?\n/g, '');
    var car = contar(linea);
    $('#palabras').textContent = num(palabras.length);
    $('#caracteres').textContent = num(car);
    $('#sin-espacios').textContent = num(contar(t.replace(/\s/g, '')));
    // Una frase termina en . ! ? … seguido de espacio o final, o en un salto de línea.
    var frases = t.split(/[.!?…]+["'»”’)\]]*(?=\s|$)|\n+/).filter(function (f) { return /[\p{L}\p{N}]/u.test(f); });
    $('#frases').textContent = num(frases.length);
    $('#parrafos').textContent = num(t.split(/\n+/).filter(function (p) { return p.trim(); }).length);
    $('#lectura').textContent = duracion(palabras.length, 230);
    $('#voz').textContent = duracion(palabras.length, 130);

    filas.forEach(function (f) {
      f.barra.value = Math.min(car, f.max);
      f.valor.textContent = num(car) + ' / ' + num(f.max);
      f.valor.classList.toggle('pasado', car > f.max);
    });

    var cuenta = new Map();
    palabras.forEach(function (p) {
      p = p.toLocaleLowerCase(Web.ingles ? 'en' : 'es');
      if (p.length > 1 && !VACIAS.has(p.replace(/’/g, "'")) && !/^[\d.,:]+$/.test(p)) cuenta.set(p, (cuenta.get(p) || 0) + 1);
    });
    var top = Array.from(cuenta).filter(function (x) { return x[1] > 1; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);
    var ol = $('#repetidas');
    ol.textContent = '';
    top.forEach(function (x) {
      ol.append(crear('li', {}, [
        crear('span', { textContent: x[0] }),
        crear('span', { textContent: num(x[1]) + ' (' + Web.t('{0} %', (x[1] / palabras.length * 100).toLocaleString(Web.local, { maximumFractionDigits: 1 })) + ')' })
      ]));
    });
    $('#sin-repetidas').hidden = top.length > 0;
    $('#copiar').disabled = $('#borrar').disabled = !t;
  }

  var luego = Web.retardo(actualizar, 200);
  texto.addEventListener('input', function () { texto.value.length > 20000 ? luego() : actualizar(); });
  $('#copiar').addEventListener('click', function () { Web.copiar(texto.value, this); });
  $('#borrar').addEventListener('click', function () { texto.value = ''; actualizar(); texto.focus(); });
  actualizar();
})();
