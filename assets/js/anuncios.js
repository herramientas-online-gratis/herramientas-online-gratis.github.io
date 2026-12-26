/* Muestra los bloques de AdSense definidos en config.js.
   Se carga en <head> para reservar el espacio antes de pintar la página. */
(function () {
  'use strict';
  var ads = (window.CONFIG_WEB && window.CONFIG_WEB.adsense) || {};
  var bloques = ads.bloques || {};
  var raiz = document.documentElement;
  var prueba = /[?&]anuncios=ver\b/.test(location.search);
  var cliente = String(ads.cliente || '').trim().replace(/^pub-/, 'ca-pub-');
  var activo = /^ca-pub-\d{10,20}$/.test(cliente);
  var nombres = ['principal', 'contenido', 'lateral'];

  function bloque(nombre) {
    var id = String(bloques[nombre] || '').trim();
    return /^\d+$/.test(id) ? id : '';
  }

  if (cliente && !activo) {
    console.warn('AdSense: el ID de editor de config.js no tiene el formato ca-pub-0000000000000000.');
  }
  if (!activo && !prueba) return;

  nombres.forEach(function (n) {
    if (prueba || bloque(n)) raiz.classList.add('ad-' + n);
  });

  if (activo && !prueba) {
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + cliente;
    document.head.appendChild(s);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-anuncio]').forEach(function (hueco) {
      var nombre = hueco.dataset.anuncio;
      if (prueba) {
        hueco.classList.add('anuncio-prueba');
        hueco.textContent = 'Anuncio: ' + nombre;
        return;
      }
      // Un hueco oculto (la columna lateral en el móvil) no debe pedir anuncio.
      if (!bloque(nombre) || !hueco.offsetWidth) return;
      var ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.display = 'block';
      ins.dataset.adClient = cliente;
      ins.dataset.adSlot = bloque(nombre);
      ins.dataset.adFormat = 'auto';
      ins.dataset.fullWidthResponsive = 'true';
      hueco.appendChild(ins);
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.warn('AdSense:', e);
      }
    });
  });
})();
