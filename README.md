# Herramientas Online Gratis

Web estática en español e inglés para https://herramientas-online-gratis.github.io/. No necesita compilación ni servidor.

## Publicar

1. En la organización `herramientas-online-gratis` de GitHub, crea un repositorio público llamado `herramientas-online-gratis.github.io`.
2. Pulsa **Add file > Upload files** y arrastra todo el contenido de esta carpeta (no la carpeta en sí). `index.html` tiene que quedar en la raíz.
3. Pulsa **Commit changes**.
4. En **Settings > Pages**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`.

En unos minutos estará en https://herramientas-online-gratis.github.io/.

## Aparecer en Google

En [Search Console](https://search.google.com/search-console) añade la propiedad de tipo «Prefijo de la URL» `https://herramientas-online-gratis.github.io/`, verifica con el archivo HTML que te dan (súbelo a la raíz) y envía `sitemap.xml`.

## Activar AdSense

1. Añade el sitio `herramientas-online-gratis.github.io` en AdSense.
2. Pon tu ID de editor en `assets/js/config.js` y en `ads.txt`. Para verificar el sitio, elige el método **ads.txt**.
3. En AdSense, abre **Privacidad y mensajes** y publica el mensaje de normativas europeas. Es obligatorio para mostrar anuncios personalizados en Europa.
4. Cuando te aprueben, activa los anuncios automáticos o crea bloques y pon sus números en `config.js`.

Para ver los huecos sin activar nada, añade `?anuncios=ver` a cualquier dirección.

## Ver la web en tu ordenador

Abrir `index.html` con doble clic no basta. Ejecuta `python3 -m http.server` en esta carpeta y entra en http://localhost:8000.

## Estructura

- `index.html` y una carpeta por herramienta, en español
- `en/`: las mismas páginas en inglés
- `assets/js/en.js`: traducción de los mensajes que escriben las herramientas
- `assets/css/estilos.css`: todo el diseño. Los colores están al principio.
- `assets/js/`: un archivo por herramienta, más `comun.js`, `config.js` y `anuncios.js`
- `assets/lib/`: PDF.js, JSZip y UPNG.js, con sus licencias

Si añades una página, inclúyela también en el menú de las demás y en `sitemap.xml`. Cada página enlaza con su versión en el otro idioma en el botón de la cabecera y en las etiquetas `hreflang`.

Si cambias `estilos.css` o un archivo de `assets/js/`, sube el número de `?v=2` en las páginas para que los navegadores no usen la copia antigua.
