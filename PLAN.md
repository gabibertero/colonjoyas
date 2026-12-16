# Colón Joyas · Plan de trabajo

La primera entrega es un catálogo para consultar precio y disponibilidad por WhatsApp. El local de Av. Colón 185, Córdoba, lleva el stock en papel. Cada consulta necesita confirmación del equipo.

## 01 · Probar la demo en familia

Abrí `index.html` en el navegador. Para llevar una copia sin conexión usá `Colon-Joyas.html`. Las cuatro piezas son ilustrativas. Los favoritos duran hasta recargar la página y la consulta solo muestra un mensaje de ejemplo.

Pedile a quien atiende el local que haga estas tareas desde el celular sin explicarle dónde tocar. Anotá qué esperaba encontrar y dónde dudó.

- [ ] Encontrar una joya de plata y abrir su ficha.
- [ ] Guardarla y volver a encontrarla en favoritos.
- [ ] Consultar disponibilidad. ¿Con los datos del mensaje puede reconocer la pieza y responder?
- [ ] Encontrar la dirección y averiguar si hacen grabados.
- [ ] Elegir qué foto del taller, qué productos y qué palabras representan mejor al local.

| Observación | Cambio propuesto | Prioridad | Validado |
| --- | --- | --- | --- |
| | | | |

**Cierre de esta etapa** · Acordar con la familia tres cambios prioritarios antes de ampliar la demo.

## 02 · Ajustar diseño y contenido

- [ ] Aplicar los tres cambios y volver a probar el recorrido.
- [ ] Mantener como referencia [Seed Jewelry](https://seedjewelry.com/). Usar fotos propias, tonos cálidos y una portada centrada en el oficio familiar.
- [ ] Reemplazar los recortes de la maqueta por fotos individuales. Cargar código, nombre, material y medidas confirmados para cada pieza.
- [ ] Verificar dirección, horarios y servicios. Confirmar el año de apertura antes de mencionarlo.
- [ ] Revisar celular y escritorio, teclado, contraste, movimiento reducido y búsqueda sin resultados.

## 03 · Habilitar consultas

- [ ] Definir quién recibe las consultas y confirmar el número comercial.
- [ ] Preparar el mensaje con código, pieza, variante elegida y enlace. Permitir revisarlo antes del envío.
- [ ] Probar en WhatsApp móvil y web. Evitar prometer stock, reserva o pago.
- [ ] Revisar textos, privacidad, enlaces, rendimiento y condiciones de publicación con la familia.

## Desarrollo en VS Code

Editá `index.html`. El logo está en `marca/` y la maqueta en `generated_images/`. Ejecutá `node empaquetar.mjs` desde la raíz para actualizar la copia independiente. Probá ambas versiones y revisá el diff antes de subir cambios al [repositorio público](https://github.com/gabibertero/colonjoyas). Mantené fuera de Git credenciales, datos de clientes y notas privadas.

La demo actual usa HTML, CSS y JavaScript. Después de validarla, evaluar Next.js con TypeScript y PostgreSQL en Docker según cómo se vaya a mantener el catálogo. El bot, los pagos, el visor 3D y el sistema de stock quedan para etapas posteriores.
