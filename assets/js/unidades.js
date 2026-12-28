(function () {
  'use strict';
  var $ = Web.$, crear = Web.crear, t = Web.t;
  // Cada valor es el equivalente en la unidad base de su grupo (kg, m, l, m²).
  var U = {
    peso: { ini: ['kg', 'lb'], u: {
      mg: ['Miligramos', 1e-6], g: ['Gramos', 1e-3], kg: ['Kilogramos', 1], t: ['Toneladas', 1000],
      oz: ['Onzas', 0.028349523125], lb: ['Libras', 0.45359237], st: ['Stones', 6.35029318] } },
    longitud: { ini: ['cm', 'in'], u: {
      mm: ['Milímetros', 1e-3], cm: ['Centímetros', 0.01], m: ['Metros', 1], km: ['Kilómetros', 1000],
      in: ['Pulgadas', 0.0254], ft: ['Pies', 0.3048], yd: ['Yardas', 0.9144], mi: ['Millas', 1609.344], nmi: ['Millas náuticas', 1852] } },
    temperatura: { ini: ['°C', '°F'], u: {
      '°C': ['Grados Celsius', function (x) { return x + 273.15; }, function (k) { return k - 273.15; }],
      '°F': ['Grados Fahrenheit', function (x) { return (x + 459.67) * 5 / 9; }, function (k) { return k * 9 / 5 - 459.67; }],
      K: ['Kelvin', function (x) { return x; }, function (k) { return k; }] } },
    volumen: { ini: ['l', 'gal'], u: {
      ml: ['Mililitros', 1e-3], cl: ['Centilitros', 0.01], l: ['Litros', 1], 'm³': ['Metros cúbicos', 1000],
      cdta: ['Cucharaditas (5 ml)', 0.005], cda: ['Cucharadas (15 ml)', 0.015], taza: ['Tazas de EE. UU.', 0.2365882365],
      'fl oz': ['Onzas líquidas de EE. UU.', 0.0295735295625], gal: ['Galones de EE. UU.', 3.785411784], 'gal UK': ['Galones británicos', 4.54609] } },
    superficie: { ini: ['m²', 'ft²'], u: {
      'cm²': ['Centímetros cuadrados', 1e-4], 'm²': ['Metros cuadrados', 1], ha: ['Hectáreas', 1e4], 'km²': ['Kilómetros cuadrados', 1e6],
      'in²': ['Pulgadas cuadradas', 0.00064516], 'ft²': ['Pies cuadrados', 0.09290304], ac: ['Acres', 4046.8564224] } }
  };

  var valor = $('#valor'), de = $('#de'), a = $('#a'), aviso = $('#aviso');
  var grupo;

  function convertir(n, x, y) {
    var ux = U[grupo].u[x], uy = U[grupo].u[y];
    if (grupo === 'temperatura') return uy[2](ux[1](n));
    return x === y ? n : n * ux[1] / uy[1];
  }
  function ver(n) { return Web.formatoNumero(n, grupo === 'temperatura' ? 2 : undefined); }

  function calcular() {
    var r = Web.leerNumero(valor.value), n = r.valor, res = $('#resultado'), tabla = $('#equivalencias');
    aviso.textContent = '';
    tabla.textContent = '';
    if (isNaN(n)) {
      res.textContent = t(valor.value.trim() ? 'Escribe solo un número' : 'Escribe una cantidad');
      return;
    }
    if (grupo === 'temperatura' && convertir(n, de.value, 'K') < -1e-9) {
      res.textContent = t('No existe esa temperatura');
      aviso.textContent = t('El cero absoluto es −273,15 °C, −459,67 °F o 0 K.');
      return;
    }
    if (n < 0 && grupo !== 'temperatura') {
      res.textContent = t('Escribe una cantidad positiva');
      return;
    }
    if (r.ambiguo) aviso.textContent = t('Se ha leído como {0}. Para los decimales usa la coma: {1}.', Web.formatoNumero(n), valor.value.trim().replace('.', ','));
    res.textContent = '';
    res.append(ver(n) + ' ' + t(de.value) + ' = ', crear('strong', { textContent: ver(convertir(n, de.value, a.value)) + ' ' + t(a.value) }));
    Object.keys(U[grupo].u).forEach(function (k) {
      if (k === de.value) return;
      tabla.append(crear('tr', {}, [
        crear('th', { scope: 'row', textContent: t(U[grupo].u[k][0]) }),
        crear('td', { textContent: ver(convertir(n, de.value, k)) + ' ' + t(k) })
      ]));
    });
  }

  function elegirGrupo(g) {
    grupo = g;
    valor.inputMode = g === 'temperatura' ? 'text' : 'decimal'; // el teclado numérico del iPhone no tiene signo menos
    [de, a].forEach(function (s, i) {
      s.textContent = '';
      Object.entries(U[g].u).forEach(function (e) {
        s.append(crear('option', { value: e[0], textContent: t(e[1][0]) + ' (' + t(e[0]) + ')' }));
      });
      s.value = U[g].ini[Web.ingles ? 1 - i : i]; // en inglés se parte de libras, pulgadas, °F…
    });
    calcular();
  }

  Web.$$('input[name=grupo]').forEach(function (r) {
    r.addEventListener('change', function () { elegirGrupo(r.value); });
  });
  [de, a].forEach(function (s) { s.addEventListener('change', calcular); });
  valor.addEventListener('input', calcular);
  $('#cambiar').addEventListener('click', function () {
    var x = de.value;
    de.value = a.value;
    a.value = x;
    calcular();
  });
  elegirGrupo($('input[name=grupo]:checked').value);
})();
