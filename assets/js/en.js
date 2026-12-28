/* Traducción al inglés de los textos que escriben las herramientas.
   Solo la cargan las páginas de /en/. La clave es el texto original en español:
   si cambias uno en su archivo, cámbialo también aquí. */
window.TEXTOS_EN = {
  // Comunes
  'archivo': 'file',
  'Copiado': 'Copied',
  'No se ha podido copiar': 'Could not copy',
  'Descargar': 'Download',
  '{0} %': '{0}%',

  // Comprimir imágenes
  'El navegador no puede crear este formato': 'Your browser cannot create this format',
  'Fallo al comprimir el PNG': 'Could not compress the PNG',
  'Imagen demasiado grande': 'The image is too large',
  'No se puede abrir esta imagen': 'This image cannot be opened',
  'Escribe un tamaño máximo en KB': 'Enter a maximum size in KB',
  '-comprimida.': '-compressed.',
  'comprimiendo…': 'compressing…',
  'Ya ocupaba menos. Se conserva el original sin cambios.': 'It was already smaller. The original is kept unchanged.',
  'No se ha podido bajar hasta el tamaño pedido.': 'Could not get it down to the size you asked for.',
  'En este formato ocupa más que el original.': 'In this format it is larger than the original.',
  'Comprimiendo… quedan {0} de {1}': 'Compressing… {0} of {1} left',
  '. Has ahorrado un {0} %.': '. You saved {0}%.',
  'No se ha podido comprimir': 'Could not compress it',
  'Los GIF y SVG no son compatibles. Usa JPG, PNG o WebP.': 'GIF and SVG files are not supported. Use JPG, PNG or WebP.',
  'Este archivo no es una imagen.': 'This file is not an image.',
  'imagenes-comprimidas.zip': 'compressed-images.zip',
  'No se ha podido crear el ZIP. Descarga las imágenes una a una.': 'Could not create the ZIP. Download the images one by one.',
  'WebP (no disponible en este navegador)': 'WebP (not available in this browser)',

  // Contraseñas
  'Marca al menos un tipo de carácter.': 'Select at least one type of character.',
  'Débil': 'Weak',
  'Aceptable': 'Fair',
  'Fuerte': 'Strong',
  'Muy fuerte': 'Very strong',
  'unos {0} bits de entropía': 'about {0} bits of entropy',

  // PDF a imagen
  'Abriendo el PDF…': 'Opening the PDF…',
  'No se ha podido cargar el conversor. Comprueba la conexión y que el navegador esté actualizado.': 'Could not load the converter. Check your connection and make sure your browser is up to date.',
  '1 página.': '1 page.',
  '{0} páginas.': '{0} pages.',
  'La contraseña no es correcta.': 'That password is not correct.',
  'Este PDF está protegido. Escribe su contraseña para abrirlo.': 'This PDF is protected. Enter its password to open it.',
  'No se ha podido abrir. Puede que el archivo esté dañado o que no sea un PDF.': 'Could not open it. The file may be damaged or may not be a PDF.',
  'Revisa las páginas. Este PDF tiene {0}. Ejemplo: 1-3, 5': 'Check the page numbers. This PDF has {0}. Example: 1-3, 5',
  'Convirtiendo página {0} de {1}…': 'Converting page {0} of {1}…',
  '-pagina-': '-page-',
  'Página {0}': 'Page {0}',
  'Descargar página {0}': 'Download page {0}',
  '1 imagen lista.': '1 image ready.',
  '{0} imágenes listas.': '{0} images ready.',
  'Algunas se han hecho con menos resolución de la pedida por su gran tamaño.': 'Some were made at a lower resolution than requested because of their large size.',
  'No se han podido convertir las páginas: {0}.': 'Could not convert these pages: {0}.',
  'Este archivo no es un PDF.': 'This file is not a PDF.',
  'Conversión cancelada.': 'Conversion canceled.',
  'Puedes descargar las páginas que ya están hechas.': 'You can download the pages that are already done.',
  '-imagenes.zip': '-images.zip',
  'No se ha podido crear el ZIP. Descarga las páginas una a una.': 'Could not create the ZIP. Download the pages one by one.',

  // Porcentajes
  'El total no puede ser 0.': 'The total cannot be 0.',
  'No se puede calcular una variación si el valor inicial es 0.': 'A change cannot be calculated when the starting value is 0.',
  'Aumento de {0}': 'Increase of {0}',
  'Disminución de {0}': 'Decrease of {0}',
  'Sin cambios': 'No change',
  'Se suman {0}': '{0} added',
  'Te ahorras {0}': 'You save {0}',
  'El descuento tiene que ser menor que el 100 %.': 'The discount must be less than 100%.',
  'Escribe solo números.': 'Enter numbers only.',
  'Rellena los dos campos.': 'Fill in both fields.',

  // Unidades
  'Escribe solo un número': 'Enter a number only',
  'Escribe una cantidad': 'Enter an amount',
  'No existe esa temperatura': 'That temperature does not exist',
  'El cero absoluto es −273,15 °C, −459,67 °F o 0 K.': 'Absolute zero is −273.15 °C, −459.67 °F or 0 K.',
  'Escribe una cantidad positiva': 'Enter a positive amount',
  'Miligramos': 'Milligrams', 'Gramos': 'Grams', 'Kilogramos': 'Kilograms', 'Toneladas': 'Metric tons',
  'Onzas': 'Ounces', 'Libras': 'Pounds', 'Stones': 'Stones',
  'Milímetros': 'Millimeters', 'Centímetros': 'Centimeters', 'Metros': 'Meters', 'Kilómetros': 'Kilometers',
  'Pulgadas': 'Inches', 'Pies': 'Feet', 'Yardas': 'Yards', 'Millas': 'Miles', 'Millas náuticas': 'Nautical miles',
  'Grados Celsius': 'Degrees Celsius', 'Grados Fahrenheit': 'Degrees Fahrenheit', 'Kelvin': 'Kelvin',
  'Mililitros': 'Milliliters', 'Centilitros': 'Centiliters', 'Litros': 'Liters', 'Metros cúbicos': 'Cubic meters',
  'Cucharaditas (5 ml)': 'Teaspoons (5 mL)', 'Cucharadas (15 ml)': 'Tablespoons (15 mL)', 'Tazas de EE. UU.': 'US cups',
  'Onzas líquidas de EE. UU.': 'US fluid ounces', 'Galones de EE. UU.': 'US gallons', 'Galones británicos': 'UK gallons',
  'Centímetros cuadrados': 'Square centimeters', 'Metros cuadrados': 'Square meters', 'Hectáreas': 'Hectares',
  'Kilómetros cuadrados': 'Square kilometers', 'Pulgadas cuadradas': 'Square inches', 'Pies cuadrados': 'Square feet', 'Acres': 'Acres',
  'ml': 'mL', 'cl': 'cL', 'l': 'L', 'cdta': 'tsp', 'cda': 'tbsp', 'taza': 'cup', 'gal': 'US gal', 'gal UK': 'UK gal',

  // Contador de palabras
  'Publicación en X (Twitter)': 'X (Twitter) post',
  'Metadescripción de Google (orientativo)': 'Google meta description (guideline)',
  'Título SEO (orientativo)': 'SEO title (guideline)',
  'Texto de Instagram': 'Instagram caption',
  // Palabras comunes que no salen en la lista de las más repetidas
  VACIAS: "a about after all also am an and any are aren't as at be because been before being but by can can't could couldn't did didn't do does doesn't doing don't down each even few for from get got had has have haven't having he he's her here hers him his how i i'd i'll i'm i've if in into is isn't it it's its just like me more most much my no nor not now of off on once one only or other our ours out over own same she she's should so some such than that that's the their theirs them then there there's these they they're they've this those through to too two under until up us very was wasn't we we're we've were what when where which while who whom why will with won't would you you'll you're you've your yours"
};
