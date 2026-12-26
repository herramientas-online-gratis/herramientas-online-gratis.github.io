(function () {
  'use strict';
  var f = function (n) { return Web.formatoNumero(n, Math.abs(n) >= 0.01 || n === 0 ? 2 : undefined); };
  // Cada función recibe los dos valores y devuelve [resultado, explicación].
  var CALCULOS = {
    parte: function (p, t) { return [f(t * p / 100), f(t) + ' × ' + f(p) + ' ÷ 100']; },
    cuanto: function (x, t) {
      if (t === 0) return ['', 'El total no puede ser 0.'];
      return [f(x / t * 100) + ' %', f(x) + ' ÷ ' + f(t) + ' × 100'];
    },
    variacion: function (x, y) {
      if (x === 0) return ['', 'No se puede calcular una variación si el valor inicial es 0.'];
      var v = (y - x) / Math.abs(x) * 100;
      return [(v > 0 ? '+' : '') + f(v) + ' %', (v > 0 ? 'Aumento' : v < 0 ? 'Disminución' : 'Sin cambios') + ' de ' + f(Math.abs(y - x))];
    },
    aumento: function (t, p) { return [f(t * (1 + p / 100)), 'Se suman ' + f(t * p / 100)]; },
    descuento: function (t, p) { return [f(t * (1 - p / 100)), 'Te ahorras ' + f(t * p / 100)]; },
    original: function (t, p) {
      if (p >= 100) return ['', 'El descuento tiene que ser menor que el 100 %.'];
      return [f(t / (1 - p / 100)), f(t) + ' ÷ (1 − ' + f(p) + ' ÷ 100)'];
    }
  };

  Web.$$('[data-calculo]').forEach(function (caja) {
    var campos = Web.$$('input', caja), res = Web.$('.calc-resultado', caja), nota = Web.$('.calc-nota', caja);
    function calcular() {
      var leidos = campos.map(function (c) { return Web.leerNumero(c.value); });
      var v = leidos.map(function (l) { return l.valor; });
      if (v.some(isNaN)) {
        res.textContent = '–';
        nota.textContent = campos.some(function (c, i) { return c.value.trim() && isNaN(v[i]); }) ? 'Escribe solo números.' : 'Rellena los dos campos.';
        return;
      }
      var r = CALCULOS[caja.dataset.calculo](v[0], v[1]);
      res.textContent = r[0] || '–';
      var i = leidos.findIndex(function (l) { return l.ambiguo; });
      nota.textContent = r[1] + (i > -1 ? ' · «' + campos[i].value.trim() + '» se ha leído como ' + Web.formatoNumero(v[i]) + '. Usa la coma para los decimales.' : '');
    }
    campos.forEach(function (c) { c.addEventListener('input', calcular); });
    calcular();
  });
})();
