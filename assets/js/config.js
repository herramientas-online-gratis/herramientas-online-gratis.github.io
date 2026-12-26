/* ============================================================
   CONFIGURACIÓN DE ADSENSE: este es el único archivo que hay que
   tocar para activar los anuncios en toda la web.

   1. cliente: tu ID de editor, por ejemplo 'ca-pub-1234567890123456'.
      Con solo este dato ya funcionan los anuncios automáticos.
   2. bloques: el número (data-ad-slot) de cada bloque de anuncios que
      crees en AdSense. Deja '' en los que no quieras usar.

   Mientras esté vacío no se carga nada de Google y los huecos no se ven.
   Para ver dónde irán los anuncios, añade ?anuncios=ver a cualquier página.
   ============================================================ */
window.CONFIG_WEB = {
  adsense: {
    cliente: '',
    bloques: {
      principal: '', // debajo de la herramienta
      contenido: '', // en mitad del texto
      lateral: ''    // columna derecha, solo en pantallas anchas
    }
  }
};
