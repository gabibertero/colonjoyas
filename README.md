# Colón Joyas

Prototipo del catálogo de una joyería familiar con taller propio en Córdoba, Argentina.

## Probar la demo

Descargá [Colon-Joyas.html](./Colon-Joyas.html) y abrilo en un navegador. Incluye las imágenes y funciona sin conexión. También podés clonar el repositorio y abrir [index.html](./index.html) desde la carpeta del proyecto.

La demo permite combinar diez categorías con oro, plata o plata y oro, buscar por pieza o código, guardar favoritos durante la visita y ver el texto de una consulta por WhatsApp. Las 33 piezas son ficticias. No se envían mensajes ni se procesan pagos o reservas.

## Editar

- `index.html` contiene la estructura, los estilos y la interacción.
- `marca/Logo.png` contiene el logo del local.
- `generated_images/` contiene la portada y cuatro láminas generadas con IA. Cada ficha muestra un recorte de su lámina mediante CSS.
- Después de modificar la versión editable, ejecutá `node empaquetar.mjs` para regenerar el HTML independiente. No requiere instalar dependencias.

Antes de lanzar la tienda hay que reemplazar las imágenes de ejemplo por fotos reales, validar el catálogo y conectar el número comercial.

## Maqueta de referencia

![Portada de Colón Joyas y cuatro piezas ilustrativas](generated_images/exec-251a6f7b-66ba-4acd-9599-1cc506fece63.png)

## Probar el catálogo

Para mostrarlo en familia alcanza con abrir el HTML independiente. No requiere Docker ni conexión. Probá elegir Plata y después Cadenas, guardar la pieza y abrir la consulta desde Favoritos. Para comparar materiales, cambiá el selector Material. «Ver todas» restablece el catálogo.

Para repetir la prueba automática con Chrome y Playwright disponibles, ejecutá `node prueba.cjs` desde la raíz. Guarda capturas locales en `demo/`.
