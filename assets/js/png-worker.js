/* Comprime PNG reduciendo su paleta de colores, fuera del hilo principal. */
self.window = self;
importScripts('../lib/upng/pako_deflate.min.js', '../lib/upng/UPNG.js');

self.onmessage = function (e) {
  var d = e.data;
  try {
    var png = self.UPNG.encode([d.pixeles], d.ancho, d.alto, d.colores);
    self.postMessage({ id: d.id, png: png }, [png]);
  } catch (err) {
    self.postMessage({ id: d.id, error: String(err) });
  }
};
