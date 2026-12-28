(function () {
  'use strict';
  var $ = Web.$;
  var GRUPOS = {
    mayusculas: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    minusculas: 'abcdefghijklmnopqrstuvwxyz',
    numeros: '0123456789',
    simbolos: '!@#$%&*()-_=+[]{};:,.?'
  };
  var CONFUSOS = /[Il1O0o]/g;
  var largo = $('#largo'), salida = $('#clave');
  var actual = '';

  /* Entero aleatorio entre 0 y max - 1, sin sesgo. */
  function azar(max) {
    var limite = Math.floor(4294967296 / max) * max, b = new Uint32Array(1);
    do { crypto.getRandomValues(b); } while (b[0] >= limite);
    return b[0] % max;
  }

  function gruposActivos() {
    return Object.keys(GRUPOS).filter(function (g) { return $('#' + g).checked; }).map(function (g) {
      return $('#claros').checked ? GRUPOS[g].replace(CONFUSOS, '') : GRUPOS[g];
    });
  }

  function generar() {
    var grupos = gruposActivos(), n = Number(largo.value), todos = grupos.join('');
    $('#largo-valor').textContent = n;
    $('#copiar').disabled = $('#otra').disabled = !grupos.length;
    if (!grupos.length) {
      actual = '';
      salida.textContent = '';
      $('#fuerza').textContent = Web.t('Marca al menos un tipo de carácter.');
      $('#nivel').value = 0;
      return;
    }
    // Se repite el sorteo completo hasta que aparecen todos los tipos marcados.
    do {
      actual = Array.from({ length: n }, function () { return todos[azar(todos.length)]; }).join('');
    } while (!grupos.every(function (g) { return Array.from(g).some(function (c) { return actual.includes(c); }); }));

    salida.textContent = '';
    Array.from(actual).forEach(function (c) {
      salida.append(Web.crear('span', { className: /\d/.test(c) ? 'cifra' : /[a-z]/i.test(c) ? '' : 'simbolo', textContent: c }));
    });
    var bits = Math.floor(n * Math.log2(todos.length));
    var nivel = bits < 50 ? 'Débil' : bits < 70 ? 'Aceptable' : bits < 100 ? 'Fuerte' : 'Muy fuerte';
    $('#nivel').value = Math.min(bits, 128);
    $('#fuerza').textContent = Web.t(nivel) + ' · ' + Web.t('unos {0} bits de entropía', bits);
  }

  largo.addEventListener('input', generar);
  Web.$$('#opciones input[type=checkbox]').forEach(function (c) { c.addEventListener('change', generar); });
  $('#otra').addEventListener('click', generar);
  $('#copiar').addEventListener('click', function () { Web.copiar(actual, this); });
  generar();
})();
