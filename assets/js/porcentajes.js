(function () {
  'use strict';
  var f = function (n) { return Web.formatoNumero(n, Math.abs(n) >= 0.01 || n === 0 ? 2 : undefined); };
  var t = Web.t;
  var pct = function (n) { return t('{0} %', f(n)); };
  // Cada función recibe los dos valores y devuelve [resultado, explicación].
  var CALCULOS = {
    parte: function (p, total) { return [f(total * p / 100), f(total) + ' × ' + f(p) + ' ÷ 100']; },
    cuanto: function (x, total) {
      if (total === 0) return ['', t('El total no puede ser 0.')];
      return [pct(x / total * 100), f(x) + ' ÷ ' + f(total) + ' × 100'];
    },
    variacion: function (x, y) {
      if (x === 0) return ['', t('No se puede calcular una variación si el valor inicial es 0.')];
      var v = (y - x) / Math.abs(x) * 100;
      return [(v > 0 ? '+' : '') + pct(v), t(v > 0 ? 'Aumento de {0}' : v < 0 ? 'Disminución de {0}' : 'Sin cambios', f(Math.abs(y - x)))];
    },
    aumento: function (total, p) { return [f(total * (1 + p / 100)), t('Se suman {0}', f(total * p / 100))]; },
    descuento: function (total, p) { return [f(total * (1 - p / 100)), t('Te ahorras {0}', f(total * p / 100))]; },
    original: function (total, p) {
      if (p >= 100) return ['', t('El descuento tiene que ser menor que el 100 %.')];
      return [f(total / (1 - p / 100)), f(total) + ' ÷ (1 − ' + f(p) + ' ÷ 100)'];
    }
  };

  Web.$$('[data-calculo]').forEach(function (caja) {
    var campos = Web.$$('input', caja), res = Web.$('.calc-resultado', caja), nota = Web.$('.calc-nota', caja);
    function calcular() {
      var leidos = campos.map(function (c) { return Web.leerNumero(c.value); });
      var v = leidos.map(function (l) { return l.valor; });
      if (v.some(isNaN)) {
        res.textContent = '–';
        nota.textContent = campos.some(function (c, i) { return c.value.trim() && isNaN(v[i]); }) ? t('Escribe solo números.') : t('Rellena los dos campos.');
        return;
      }
      var r = CALCULOS[caja.dataset.calculo](v[0], v[1]);
      res.textContent = r[0] || '–';
      var i = leidos.findIndex(function (l) { return l.ambiguo; });
      nota.textContent = r[1] + (i > -1 ? ' · ' + t('«{0}» se ha leído como {1}. Usa la coma para los decimales.', campos[i].value.trim(), Web.formatoNumero(v[i])) : '');
    }
    campos.forEach(function (c) { c.addEventListener('input', calcular); });
    calcular();
  });
})();
