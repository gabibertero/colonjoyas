# Colón Joyas · Guía de implementación y verificación

**Operación actual** — Venta exclusiva en el local físico y stock únicamente manual. Las cantidades, reservas y pagos de las tareas posteriores son simulaciones privadas. Mantener desactivada la venta automática hasta una decisión expresa del local.

**Primera entrega** — Una tienda funcional para presentar a los padres de Gabi en un entorno privado. Deben poder publicar una joya, consultarla desde otra sesión y confirmar la reserva desde el local, ver el pedido en administración y comprobar el stock después de reiniciar. El pago se ensaya sin dinero real. WhatsApp será el canal principal de consulta. Simular la consulta sin envío.

**Portfolio** — Los dos HTML actuales siguen siendo una muestra ficticia independiente. No conectarlos a la base, al panel ni a las credenciales de la tienda. La validación del negocio se hará sobre la aplicación con datos persistentes.

**Próxima tarea** — CJ-067, verificar los controles del panel privado. CJ-070 sigue bloqueada por CJ-067; CJ-059 aún espera CJ-058. El taller debe validar las equivalencias y CJ-108 depende de CJ-039.

**CJ-020 · 17 de diciembre de 2026 · Estándar** — En tienda, `node tests/busqueda.mjs` confirmó solo Grumet CJCA002 en singular y plural, exclusión de pasacadena, cruces, medallas, material mixto, tildes y 33 códigos con sus alias. `node_modules/.bin/tsc --noEmit --incremental false` pasó. Diff revisado. Portfolio intacto.

## Cómo leer este documento

- [x] indica evidencia registrada. Una casilla vacía significa pendiente. Escribir «en curso», «bloqueada por…» o «descartada por…» junto al identificador cuando corresponda. Conservar el motivo.
- **P0** protege el recorrido de compra o desbloquea una entrega. **P1** mejora una tarea frecuente. **P2** requiere validar su utilidad. **Condicional** requiere una decisión explícita de la familia antes de invertir en esa función. Un requisito de seguridad de una función opcional se vuelve obligatorio al elegirla.
- Cada fila es una unidad de trabajo. La columna «Después de» identifica la dependencia mínima por número. «Base» indica que no hay dependencia previa. Las rutas y pruebas comunes se heredan de cada fase. El texto de la última columna es el asunto propuesto del commit, precedido por el identificador CJ correspondiente.
- Al empezar, leer [PLAN.md](PLAN.md), [README.md](README.md), el historial y el estado de Git. Revisar el código real aunque una tarea figure hecha. Acordar alcance, riesgos, archivos, controles y prueba de aceptación. Trabajar una tarea por sesión. Pedir aprobación del plan antes de implementar.
- Al terminar, marcar la casilla solo después de verificar. Anotar fecha, entorno, resultados, pendientes y decisiones en la bitácora. Incluir cambios, pruebas, copia portátil si corresponde y registro en el mismo commit. Buscarlo luego con `git log --oneline --grep=CJ-002`. Esto evita editar el commit para insertar su propio hash.
- Si aparece otro problema, registrar cómo reproducirlo y asignarle un identificador nuevo. Corregir de inmediato lo que rompa la tarea actual. Dejar el resto ordenado por impacto. Después del commit revisar `git status -sb` y recordar `/clear`.

## Estado de partida

| Estado | Evidencia | Qué preservar |
|---|---|---|
| [x] Imágenes ilustrativas | 13083f9 | Cuatro láminas JPEG para los productos. La portada usa otra maqueta PNG. |
| [x] Catálogo | 0586cfd | 33 piezas y tres materiales. Desde CJ-015 hay nueve categorías, con medallas y cruces dentro de Dijes. |
| [x] Navegación y versión portátil | 6ea4d4e | Menú, búsqueda, filtros, favoritos en memoria, consulta simulada y expansión de la lista. |
| [ ] Presentación familiar validada | Guion en PLAN.md | Registrar observaciones reales antes de atribuir preferencias a la familia. |
| [ ] Operación comercial | Pendiente de decisión | Las imágenes generadas, los códigos y las descripciones sirven para probar. No ofrecer existencias, precios, pagos o reservas reales. |

**Mapa de archivos** — [index.html](index.html) contiene interfaz, estilos y lógica. [catalogo.js](catalogo.js) conserva los 33 códigos y recortes del portfolio. [empaquetar.mjs](empaquetar.mjs) incrusta datos e imágenes en [Colon-Joyas.html](Colon-Joyas.html). Editar la fuente y regenerar la copia. [prueba.cjs](prueba.cjs) usa Playwright y Chrome. Las capturas de demo/ son locales. Mantener fuera del repositorio datos personales, credenciales, notas privadas, inventarios internos y registros de clientes.

## Qué versión recibe cada cambio

- **Portfolio** · CJ-001, CJ-003, CJ-004, CJ-036 y CJ-083 trabajan sobre los HTML y sus ensayos. Pueden mantenerse sin bloquear la tienda. El defecto de búsqueda de CJ-020 es también una prueba de regresión para la tienda.
- **Diseño de la tienda** · Usar CJ-002, CJ-005 a CJ-035, CJ-037 a CJ-046 y CJ-078 a CJ-082 como requisitos de interfaz, adaptados a la aplicación desde CJ-051. Las menciones al HTML portátil en estas filas aplican solo si se modifica el portfolio. CJ-100 comprueba el recorrido comercial independientemente de prueba.cjs.
- **Aplicación y operación** · CJ-047 a CJ-077 y CJ-084 en adelante corresponden a la tienda. La primera presentación requiere CJ-100 y CJ-101. La salida pública exige además aprobación, contenido verificado y controles de producción. Promociones y estadísticas avanzadas pueden esperar los comentarios del mostrador.
- **En cada entrega web** · Aplicar gavi-web, gavi-ux, gavi-motion y gavi-publicacion desde el diseño de cada pantalla. Verificar cliente y administrador por separado. Registrar versión, capturas, pruebas y riesgos en esta bitácora. No registrar datos comerciales privados.

## Encargo para el agente verificador

El responsable de cada sesión debe convocar a un agente independiente tras implementar y antes del commit. [AGENTS.md](AGENTS.md) conserva esta instrucción para las próximas sesiones. Es una revisión por tarea. No existe un proceso que siga ejecutándose con la sesión cerrada.

> Actuá como verificador de Colón Joyas. Leé la fila CJ asignada, sus dependencias, las guías aplicables y el diff. Explicá el resultado esperado con tus palabras. Reproducí el recorrido por tu cuenta. Comprobá el caso normal, un error recuperable, una interrupción y una función vecina que podría romperse. Probá ambas versiones si afecta la demo. Para movimiento, compará preferencia normal y reducida. Para documentación, verificá rutas, coherencia, numeración, dependencias y que las instrucciones sean reproducibles. No edites fuentes ni hagas commits. Informá entorno, pasos, resultado esperado y real, evidencia, gravedad y dudas. Separá lo ejecutado de lo inferido. Devolvé APROBADA, REQUIERE CAMBIOS o BLOQUEADA. Si hay una corrección, repetí el caso y la regresión relacionada.

**Responsabilidades** — El implementador ejecuta las pruebas iniciales. El verificador intenta reproducirlas sin depender del informe del implementador. El code-reviewer de ECC analiza el diff, la mantenibilidad y los casos límite. Sumar security-reviewer de ECC al tocar autenticación, secretos o datos sensibles. Esas revisiones se complementan.

**Cuándo detener el cierre** — Datos expuestos, acción involuntaria, código de pieza incorrecto, navegación bloqueada, pérdida de selección inesperada, controles inaccesibles o prueba obligatoria fallida. Documentar el fallo, corregir y volver a probar. Si falta un equipo físico, distinguir simulación de dispositivo real. No atribuir una prueba a un dispositivo que no se usó.

### Prueba común de la tienda

Desde CJ-051 ejecutar los ensayos de la aplicación en entorno aislado y documentar los comandos reales en la [guía técnica](docs/GUIA-TECNICA.md). Con CJ-052 comprobar el estado de los servicios en Docker Desktop. Usar datos ficticios y probar el cambio y una función vecina en sesiones independientes. Desde CJ-100 recorrer [el guion de la tienda](PLAN.md) antes de presentar. Exigir código de salida fallido ante errores de página o datos incoherentes. Nunca probar un cobro real para validar una tarea.

### Prueba común de la demo de portfolio

1. Ejecutar `git status -sb` y guardar capturas iniciales cuando cambie la interfaz. Identificar la versión de Chrome y anotar cómo se resuelve Playwright. Comprobar con `node -p "require.resolve('playwright')"`.
2. Si cambió la fuente o un recurso, ejecutar `node empaquetar.mjs`. Abrir ambos HTML. Copiar solo el portátil a una carpeta vacía y desactivar la red. Confirmar logo, portada, categorías, fotos y consulta. Una ruta relativa puede funcionar por accidente junto al original.
3. Ejecutar `node prueba.cjs` con Playwright disponible. Si está instalado fuera del proyecto, definir NODE_PATH para esa ejecución. En el Mac de desarrollo se puede usar el siguiente comando mientras exista ese entorno.

   ```sh
   NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules" node prueba.cjs
   ```

4. Repetir en 320, 390, 768 y 1440 px. Recorrer menú → Plata → Cadenas → ficha → guardar → consulta → Escape → favoritos → quitar. Esperar una cadena de plata, el mismo código y una salida clara al quedar vacío. Probar también orden inverso de filtros, búsqueda sin resultados, recuperación y «Ver más».
5. Con teclado usar Tab, Shift+Tab, Enter, Espacio y Escape. Confirmar foco visible al abrir, cerrar o quitar el último elemento. Con zoom al 200 % revisar títulos, contenido largo y teclado virtual. Probar tacto y puntero fino por separado cuando sea posible.
6. Observar la consola y la red. Registrar excepciones, archivos ausentes y solicitudes imprevistas. Una ejecución verde del script actual cubre solo parte del recorrido. La fluidez se mide por separado.
7. Ejecutar `git diff --check` y revisar `git diff --stat`. Evitar pegar el HTML con imágenes incrustadas en un informe. Verificar que regenerar dos veces produce el mismo resultado.

## Fluidez y referencias de diseño

La interacción debe responder desde el primer gesto. El estado cambia aunque el usuario interrumpa la transición. La foto de la joya, su nombre, material y acción de consulta deben conservar su jerarquía.

| Referencia de la biblioteca | Aplicación concreta |
|---|---|
| [Reel 1 · UX](https://www.instagram.com/p/Dg5dwfkizu0/) | Acción primaria clara, búsqueda recuperable, personalización y controles móviles. |
| [Reel 2 · continuidad](https://www.instagram.com/p/DgOXXIOtR2O/) | Relacionar una ficha con la tarjeta de origen y confirmar cambios reversibles. |
| [Reel 3 · interacción](https://www.instagram.com/p/Dg_YniKNg2k/) | Corazón, búsqueda, selector, menú y estados de carga. |
| [Reel 4 · publicación](https://www.instagram.com/p/Dg9qRwsIzuK/) | Veinte comprobaciones con evidencia antes de lanzar. |

Usar gavi-web para dirección visual, gavi-ux para recorridos, gavi-motion para movimiento y gavi-publicacion para regresiones y salida. Los segundos de los reels son aproximados. Los tiempos siguientes son hipótesis para prototipar.

- **Respuesta corta** — Ensayar 120–180 ms para color, opacidad e indicadores. Para un cambio espacial probar 200–300 ms y una curva de salida suave como `cubic-bezier(.2,.8,.2,1)`. Escalonar grupos 35–55 ms solo si mejora la lectura. Nunca acumular retrasos en las 33 tarjetas.
- **Continuidad** — Antes de empezar otra animación, capturar la posición visible y cancelar la anterior. Mantener el control enfocado y su zona de toque quietos. Separar el contenido que se anima del botón que recibe el gesto. No esperar a `animationend` para actualizar datos.
- **Rendimiento** — Priorizar transform y opacity. Agrupar lecturas de tamaño antes de escrituras. Usar un único requestAnimationFrame pendiente por gesto continuo. Cancelar trabajo al cerrar. Evitar animar tamaño de la cuadrícula, desenfoques grandes, sombras costosas y desplazamientos forzados.
- **Accesibilidad** — Diseñar primero el estado final sin animar. Activar movimiento opcional con prefers-reduced-motion: no-preference. Bajo reduce eliminar viajes, ondas, rebotes, desplazamiento suave y zoom. Conservar etiqueta, selección, foco, mensaje y posibilidad de deshacer. Objetivo táctil de 44 × 44 px cuando el espacio lo permita.
- **Medición** — Grabar antes y después tres recorridos idénticos con Performance de Chrome, mismo ancho, carga de CPU y caché. Examinar cuadros perdidos, tareas largas, cambios de disposición y repintado. A 60 Hz hay unos 16,7 ms por cuadro. Investigar pausas de más de 50 ms coincidentes con el gesto. Anotar qué se midió y cómo se reproduce. Sin una traza, describir solo la observación visual.
- **Efectos descartados por defecto** — Nada de desplazamiento secuestrado, cursores magnéticos en táctil, reproducción infinita, esperas artificiales, confeti por navegar o animar letras una por una. Una foto que ya cargó se muestra directamente.

## 00 · Pruebas y primer cambio visible

Trabajar en prueba.cjs, index.html y empaquetar.mjs según el caso. Antes de tocar estilos, guardar la comparación inicial fuera del control de versiones.

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-001 P0 | Base | Añadir al ensayo los dos modos de movimiento. Hacer fallar la ejecución ante errores de página y capturar evidencia al fallar. | Ejecutar ambos HTML en ambos modos. Provocar un error en una copia desechable y confirmar salida no exitosa. | Ampliar las pruebas de movimiento y errores |
| [ ] CJ-002 P1 | 053 | Primer efecto. En la ficha, llenar el corazón SVG y estabilizarlo al guardar. Reel 3, 40,5–45 s. Cambiar aria-pressed y texto en el acto. | Alternar cinco veces y luego una sexta. Verificar una sola pieza y después ninguna. Con reduce cambiar directamente el estado. | Animar favoritos sin perder el foco |
| [ ] CJ-003 P0 | 001 | Hacer reproducible la ejecución en una instalación limpia. Documentar Node, Chrome y Playwright y fijar dependencias de desarrollo si se aprueba. | Ejecutar desde una copia limpia. Abrir además la demo sin instalar herramientas. | Documentar un entorno de pruebas repetible |
| [ ] CJ-004 P1 | 003 | Probar el HTML portátil en aislamiento y verificar el contenido generado antes de cada entrega. | Una imagen local omitida debe detectarse aunque siga presente junto a index.html. | Detectar dependencias externas de la demo |

## 01 · Identidad visual

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-005 P1 | 051 | Extraer del CSS actual colores por función, escala tipográfica, márgenes y foco. Mantener marfil, marrón y fotografía cálida. | Comparar cabecera, portada, ficha y pie en cuatro anchos. Revisar contraste y fuentes sin conexión. | Unificar estilos de la joyería |
| [ ] CJ-006 P1 | 005 | Ordenar títulos, bajadas, nombres y códigos. Ensayar una pieza con nombre de dos líneas y una palabra larga. | A 320 px y 200 % se leen nombre y acción sin recortes ni solapamientos. | Ajustar jerarquía tipográfica |
| [ ] CJ-007 P2 | 005 | Preparar variantes del logo para fondo claro, oscuro e icono con recursos autorizados de marca/. | Verificar legibilidad a 16 y 32 px y que el logo principal lleve al inicio. | Adaptar la marca a cada tamaño |

## 02 · Portada y taller

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-008 P1 | 005 | Separar la foto principal de la maqueta cuando haya un recurso adecuado. Definir recorte y punto focal para móvil. | Ambas alianzas son reconocibles, el titular no invade la foto y la acción queda visible en pantalla baja. | Optimizar el encuadre de portada |
| [ ] CJ-009 P1 | 008 | Reel 2, 14–19 s. Mostrar el mensaje principal al instante y dar entrada breve al texto secundario. | Recargar con red lenta y volver desde el pie. El botón funciona desde el inicio y la secuencia no se repite al navegar. | Dar continuidad a la entrada de portada |
| [ ] CJ-010 P1 | Base | Preparar una sección de historia y servicios con el vocabulario de la familia. Señalar datos sin confirmar. | Revisar con el local dirección, horarios, grabados y reparaciones. Omitir afirmaciones dudosas de la versión pública. | Presentar el taller familiar |

## 03 · Menú y categorías

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-011 P1 | 005 | Reel 3, 27–31 s. Abrir el menú desde su disparador. Sincronizar aria-expanded y gestionar cierre, Escape y foco. | Abrir y cerrar varias veces con teclado y tacto. Al elegir un destino enfocar su título. Con reduce apertura inmediata. | Conectar el menú con su botón |
| [ ] CJ-012 P1 | 005 | Dar respuesta visual a cada foto sin mover su contenedor. Limitar el acercamiento a puntero fino. Ofrecer borde o subrayado con teclado. | Pasar rápido entre categorías sin saltos. Un toque en móvil selecciona directamente. Sin zoom bajo reduce. | Afinar la interacción de categorías |
| [ ] CJ-013 P1 | 011 | Hacer visible tipo y material activos al volver a abrir el menú. Permitir quitar uno sin borrar el otro. | Probar Plata → Cadenas y Cadenas → Plata. Quitar Plata conserva Cadenas. Ver todas limpia ambos. | Mostrar la selección activa del menú |
| [ ] CJ-014 P2 | 006 | Reel 1, 23–28 s. Evaluar etiquetas móviles para menú, buscar y favoritos sin competir con el logo. | Observar si la familia identifica las acciones sin ayuda. Descartar la variante si tapa controles o reduce el área táctil. | Mejorar la identificación de acciones móviles |

## 04 · Catálogo y materiales

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-015 P0 | 054 | Sustituir códigos derivados de posición por identificadores explícitos. Separar datos y presentación manteniendo el empaquetado. | Comparar las 33 correspondencias antes y después. Migrar a CJ + categoría + tres cifras y comprobar que el reordenamiento mantiene cada referencia. Conservar los anteriores como alias de búsqueda. | Estabilizar códigos de pieza |
| [ ] CJ-016 P1 | 015 | Validar que cada pieza tenga código único, categoría, material, nombre, descripción y foto válida. | Probar duplicado, material desconocido y foto ausente con datos ficticios. Informar campo y pieza afectados. | Validar el catálogo de muestra |
| [ ] CJ-017 P1 | 005 | Reel 3, 13,5–18 s. Probar selector de material con radios y marca deslizante en escritorio. Conservar alternativa compacta si el ancho es insuficiente. | Usar flechas, tacto y cambios rápidos. Sincronizar todos los controles. Con reduce la marca aparece en destino. | Mostrar el material con un selector accesible |
| [ ] CJ-018 P1 | 015, 017 | Reel 2, 23,5–28,5 s. Mantener nodos por código y mover solo las tarjetas que cambian de lugar. | Alternar tres filtros antes de terminar la animación. Sin duplicados, clics en piezas equivocadas ni pérdida de foco. Con reduce ordenar al instante. | Dar continuidad al filtrado de piezas |
| [ ] CJ-019 P1 | 018 | Conservar la posición al cargar más resultados y anunciar el nuevo total una vez. | Pasar de 8 a 16, 24, 32 y 33. Verificar acceso al último producto y desaparición del botón sin foco perdido. | Mejorar la carga de más piezas |

## 05 · Búsqueda y recuperación

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-020 P0 | 053 | Corregir el fallo reproducido en la versión base. Reconocer nombres de categoría completos, singular y plural. Separar la búsqueda por tipo del texto descriptivo y respetar el material solicitado. | «Cadena de plata» y «cadenas de plata» deben devolver solo la misma Grumet. Excluir el falso positivo «pasacadena». Conservar «cruces», «medallas», «plata y oro», tildes y códigos. | Corregir coincidencias parciales de joyas |
| [ ] CJ-021 P1 | 020 | Reel 3, 31–36 s. Desplegar el buscador desde la lupa, enfocar el campo y permitir retomar la consulta. | Abrir con teclado, escribir, cerrar, reabrir y borrar. Preservar filtros. A 320 px el teclado no oculta la salida. Con reduce mostrar campo directamente. | Abrir la búsqueda sin perder contexto |
| [ ] CJ-022 P1 | 020 | Reel 1, 18–23 s. Sugerir correcciones para errores frecuentes sin cambiar lo escrito a espaldas de la persona. | «Anilos» ofrece «anillos». Aceptar y deshacer. Una consulta sin relación ofrece una salida clara. | Sugerir correcciones reversibles |
| [ ] CJ-023 P1 | 020 | Diferenciar colección vacía, favoritos vacíos, filtros incompatibles y búsqueda sin coincidencias. Ofrecer limpiar solo lo que bloquea. | Usar Oro con un código de Plata. Quitar el material y recuperar la pieza sin reescribir el código. | Recuperar resultados sin reiniciar todo |

## 06 · Fichas y galería

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-024 P1 | 015 | Reel 2, 4–9 s. Abrir la ficha desde la tarjeta mediante cambio de posición y escala de la foto. Mantener el texto sin deformar y el diálogo nativo. | Cerrar durante la entrada y abrir otra pieza. Volver al mismo botón y altura. Si desapareció, enfocar un vecino o el título. Con reduce abrir sin viaje. Verificado en Chrome 159.0.8154.108 con prueba.cjs y Playwright vía NODE_PATH, ambos HTML sin red, 320/390/768/1440 px. Reapertura, foco, altura y reduce OK. En la fuente, Escape con vecino y captura final idéntica. | Relacionar tarjeta y ficha de producto |
| [x] CJ-025 P1 | 024 | Presentar medidas, material, variantes y código cuando existan. No deducir pureza ni piedra natural de una foto. | Probar pieza sin medida, pieza con varias medidas y descripción larga. Al cambiar de pieza se limpia la selección anterior. | Mostrar detalles y variantes por pieza |
| [ ] CJ-026 P2 | 025 | Añadir galería solo a piezas con más de una vista del mismo diseño. Botones anterior y siguiente, contador y gesto horizontal opcional. | Con una foto no hay navegación sobrante. Con varias, teclado y tacto recorren las mismas vistas sin bloquear el scroll vertical. | Incorporar una galería por diseño |
| [ ] CJ-027 P2 | 026 | Permitir ampliar una foto de detalle cuando la resolución lo justifique. Mantener el zoom del navegador. | Entrar, mover y salir con Escape. Restaurar la foto activa y el foco. Evitar ampliar pixelado. | Ampliar detalles de la joya |
| [ ] CJ-028 P1 | 016 | Reel 3, 18–22,5 s. Reservar espacio para fotos y gestionar demora o error. Mostrar indicador solo durante una espera real. | Bloquear una imagen. La ficha conserva nombre, descripción y consulta. Reintentar. Con reduce usar fondo estático y sin barrido. | Recuperar fotos ausentes sin saltos |

## 07 · Favoritos y continuidad

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-029 P1 | 002, 015 | Mostrar cantidad guardada y acceso desde las tarjetas. Separar botón de ficha y corazón sin anidar controles interactivos. | Guardar desde tarjeta y quitar desde ficha. Encabezado y lista coinciden. El corazón nunca abre la ficha por accidente. | Sincronizar favoritos en todo el catálogo |
| [ ] CJ-030 P1 | 029 | Ofrecer deshacer al quitar un favorito. Mantener el contexto de búsqueda al entrar y salir de la lista. | Quitar el último elemento y deshacer por teclado. Recuperar resultados y posición previos. | Permitir deshacer al quitar favoritos |
| [ ] CJ-031 P2 | 029 | Evaluar guardado local entre visitas con la familia. Si se elige, guardar solo códigos y ofrecer borrado. | Probar almacenamiento bloqueado, dato corrupto, código retirado y dos pestañas. Si falla, seguir en memoria y comunicarlo. | Recordar favoritos en el dispositivo |
| [ ] CJ-032 P2 | 031 | Reel 1, 43–49 s. Valorar una lista breve de vistos recientes con límite y caducidad definidos. | Reabrir una pieza no la duplica. Borrar historial funciona. No conservar consultas ni mensajes. | Facilitar el regreso a piezas vistas |

## 08 · Revisión conjunta del movimiento

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-033 P1 | 002, 005 | Centralizar duraciones y curvas en variables CSS. Definir estados de reposo, pulsación, seleccionado y deshabilitado. | Auditar que el cambio de duración no afecte la lógica. Cambiar el ajuste de movimiento del sistema con la página abierta. | Unificar tiempos y preferencias de movimiento |
| [ ] CJ-034 P1 | 011, 018, 021, 024, 033 | Revisar el recorrido completo con cambios de dirección, doble toque y Escape. Registrar trazas de CPU y capturas comparables. | Interrumpir cada efecto a mitad, repetir tres veces y comprobar estado final. Corregir el mayor salto detectado. | Eliminar interrupciones del recorrido principal |
| [ ] CJ-035 P1 | 034 | Validar en un teléfono disponible con la familia. Registrar modelo, navegador, modo de ahorro y gesto que se siente lento. | Comparar dos versiones del mismo gesto. Conservar la más clara y liviana. Dejar pendiente si solo hubo emulación. | Documentar fluidez en dispositivo real |

## 09 · Consultas por WhatsApp

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-036 P0 | 015 | Mejorar la vista previa ficticia con código, pieza y material. Incluir variante solo si fue elegida. Explicar la simulación antes de tocar. | Abrir dos productos seguidos y comparar sus mensajes. Ningún clic hace una solicitud externa ni envía datos. | Aclarar la consulta de demostración |
| [ ] CJ-037 P1 | 024, 039 | Reel 1, 0–9 s. Si la acción se pierde en una ficha larga, mantener un único botón de consulta visible y reservar el espacio inferior. | Probar pantalla horizontal, teclado virtual, zoom y última línea de la ficha. Sin tapar contenido ni duplicar acciones. | Mantener accesible la consulta móvil |
| [ ] CJ-038 P1 | 039 | Reel 2, 9–14 s. Ofrecer copiar el texto. Confirmar con tilde y mensaje solo al resolver el portapapeles. | Denegar permiso o abrir como archivo local. Permitir seleccionar manualmente el mensaje. Con reduce cambiar icono sin transición. | Copiar consultas con alternativa manual |
| [ ] CJ-039 Condicional | 049, 053 | Confirmar número comercial, responsable, texto y permiso para habilitar el enlace. Separar explícitamente demo y tienda. | En entorno de prueba revisar codificación, tildes, código y variante en móvil y escritorio. Detenerse antes de enviar. La copia de portfolio continúa simulada. | Preparar apertura autorizada de WhatsApp |

## 10 · Grabados y encargos

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-040 P2 | 025 | Identificar diseños aptos para grabado con el taller. Definir caras, caracteres permitidos y límites por pieza. | Ver una alianza compatible y otra pieza sin servicio. No prometer plazos o resultados sin confirmar. | Especificar opciones de grabado |
| [ ] CJ-041 P2 | 040 | Reel 1, 13–18 s. Previsualizar el grabado como texto plano y aclarar que es orientativo. | Probar Ñ, tildes, texto largo y símbolos. Nunca interpretar HTML. Vaciar al cerrar si no se acordó conservarlo. | Previsualizar el grabado localmente |
| [ ] CJ-042 P2 | 010, 039 | Diferenciar encargo a medida, reparación y consulta de catálogo. Preparar preguntas mínimas para cada recorrido. | Cambiar de servicio sin mezclar códigos o datos de otra solicitud. Mantener la vista previa sin envíos. | Guiar consultas de taller y encargos |

## 11 · Accesibilidad y móvil

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-043 P0 | 051 | Auditar orden de encabezados, nombres de controles y navegación con teclado. Añadir acceso directo al catálogo si evita recorridos largos. | Completar el recorrido sin ratón en ambas versiones. No quedar atrapado al cerrar un diálogo. | Asegurar navegación completa por teclado |
| [ ] CJ-044 P1 | 043 | Revisar con VoiceOver u otro lector disponible etiquetas, estados de favoritos, resultados, ficha y errores. | Escuchar una sola confirmación por acción. El nombre del producto no se lee dos veces por su imagen. | Mejorar anuncios y nombres accesibles |
| [ ] CJ-045 P0 | 005 | Medir contraste, foco y áreas táctiles en fotos claras y oscuras. Comprobar colores forzados y zoom. | Documentar valores y capturas. Probar los límites de ancho y orientación horizontal sin desplazamiento lateral. | Corregir contraste y superficies táctiles |
| [ ] CJ-046 P1 | 021, 024 | Revisar Safari móvil y Chrome Android reales cuando estén disponibles. Comparar teclado virtual, barra del navegador, cierres y scroll. | Anotar dispositivo y versión. Distinguir abrir un HTML descargado de navegar por un sitio servido. | Documentar compatibilidad móvil |

## 12 · Validación familiar

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-047 P0 | 100, 101 | Presentar la tienda privada siguiendo PLAN.md con un comprador y un administrador. | Observar alta, compra, pago de ensayo, pedido, cancelación y persistencia. Registrar dudas anónimas. | Registrar la prueba familiar de la tienda |
| [ ] CJ-048 P0 | 047 | Priorizar con la familia tres problemas por frecuencia e impacto. Crear una fila nueva por ajuste con su prueba y dependencia. | Dejar tres filas con un caso reproducible cada una. En la sesión de cada ajuste repetir el caso tras implementarlo y comparar con el primer intento. | Priorizar los cambios acordados en el local |
| [x] CJ-049 P0 | 096 | Especificar una venta de ensayo desde el alta hasta la entrega. Definir roles, variantes, moneda de prueba, estados, reserva, vencimiento y cancelación. | Escribir ejemplos con una última unidad y dos compradores. Diferenciar las decisiones de prueba de las políticas comerciales pendientes. | Definir la primera venta y sus reglas |

## 13–17 · Implementación de la tienda

La tienda requiere estas fases. Usar Docker Compose para desarrollo local y mantener la aplicación aislada del portfolio. El detalle del framework, el modelo de datos y el despliegue se documentarán en CJ-050. Usar datos ficticios en desarrollo.

### 13 · Arquitectura y Docker

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-050 P0 | 049 | Diseñar la tienda con Docker Compose. Evaluar Next.js, TypeScript, Prisma y PostgreSQL para la aplicación y separar desarrollo, pruebas y producción. | Registrar diagrama, límites de acceso, almacenamiento, migraciones, puertos y recuperación. Ninguna dependencia del HTML de portfolio. | Definir arquitectura y aislamiento de la tienda |
| [x] CJ-051 P0 | 050 | Crear la aplicación en un directorio propio con una ficha ficticia y pruebas de teclado, movimiento normal y reducido. Preparar su imagen de desarrollo. | Compilar y probar la ficha en un entorno aislado. Detectar errores de página. Mantener independiente el HTML del portfolio. | Crear la aplicación y su primera ficha |
| [x] CJ-052 P0 | 051 | Configurar Compose con aplicación, PostgreSQL, volumen persistente, comprobaciones de salud y ejemplo de variables sin credenciales reales. Escribir tutorial desde cero para Mac. | Mostrar arranque, URL, registros, parada y reinicio en terminal y Docker Desktop. Guardar un dato de ensayo, recrear el contenedor conservando el volumen y verificarlo. Explicar cómo diagnosticar un puerto ocupado. | Levantar la tienda y PostgreSQL en Docker Desktop |
| [x] CJ-053 P0 | 056 | Migrar listado y filtros con pruebas de equivalencia. Omitir códigos visibles en tarjetas. Mostrar la referencia discreta al pie de la ficha y conservar los códigos para búsqueda, consulta y control manual del local. Separar componentes de interfaz de acceso a datos. | Comparar las 27 combinaciones, los 33 códigos y fichas. Verificar compilación limpia. | Migrar el catálogo con pruebas de equivalencia |

### 14 · Datos y PostgreSQL

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-054 P0 | 050 | Definir modelo de producto, variante, material, categoría, imágenes, código y estado de publicación. Diferenciar desconocido, agotado y por encargo. | Representar un par de alianzas, una pieza única y un diseño en tres materiales sin perder la identidad. | Modelar productos y variantes |
| [x] CJ-055 P0 | 052, 054 | Crear migraciones versionadas con claves únicas, relaciones y restricciones. Escribir procedimiento de recuperación. | Aplicar en base vacía y copia de prueba con datos. Rechazar duplicados y relaciones inexistentes. | Crear esquema y validaciones de catálogo |
| [x] CJ-056 P0 | 015, 055 | Importar las piezas de prueba de forma repetible y separar datos de muestra de producción. | Dos importaciones dejan exactamente 33 piezas. Probar fila inválida sin importación parcial inadvertida. | Cargar datos de demostración reproducibles |

### 15 · Administración privada

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-057 P0 | 049 | Diseñar un prototipo privado con las tareas del mostrador. Definir qué acciones corresponden a cada rol. | Pedir a quien atiende que encuentre un código y cambie una foto en el prototipo ficticio. | Definir los recorridos de administración |
| [ ] CJ-058 P0 | 056, 057, 064, 097 | Implementar listado privado y edición de borrador con validación por campo y en servidor. | Probar datos inválidos, permiso insuficiente y dos ediciones simultáneas. Mantener cambios recuperables. | Editar fichas privadas con validación |
| [ ] CJ-059 P0 | 058, 065 | Incorporar carga de fotos, orden, portada y texto alternativo. Mostrar avance real y permitir reintento. | Probar archivo inválido, pérdida de red y reemplazo cancelado. Conservar la imagen anterior ante fallo. | Administrar imágenes de producto |
| [ ] CJ-060 P0 | 058 | Añadir vista previa, publicación y archivo reversible. Registrar quién cambió qué y cuándo sin datos innecesarios. | Un borrador no aparece públicamente. Al archivar, retirar de resultados y ofrecer alternativas en enlaces viejos. | Controlar publicación y archivo de piezas |

### 16 · Precios y disponibilidad

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-061 P0 | 049, 054 | Definir moneda, vigencia, redondeo y «Consultar precio» para el ensayo. Pendiente la validación comercial del local. | Probar precio desconocido, cambio de valor y moneda. Distinguir cero de dato faltante. | Definir reglas de precios |
| [ ] CJ-062 P0 | 058, 061 | Permitir cambios de precio por variante con previa revisión e historial. Usar representación monetaria exacta. | Confirmar que un cambio afecta solo al código elegido y puede corregirse. Revisar formato argentino. | Administrar importes por variante |
| [x] CJ-063 P0 | 055, 056 | Implementar en servidor el registro de existencias de prueba por variante, movimientos, unidades reservadas y disponibles. Documentar cómo conciliar con el papel antes del uso comercial. | Simular dos operaciones sobre la última unidad. Verificar que la disponibilidad nunca sea negativa y que el inventario de prueba quede aislado. | Controlar stock por variante |

### 17 · Acceso, seguridad y datos

Activar revisión de seguridad antes de conectar información real. La numeración temática permite ejecutar CJ-064 antes de CJ-058.

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-064 P0 | 051, 057, 066 | Preparar una cuenta de administración exclusiva de prueba con segundo factor obligatorio, autenticación mantenida, roles mínimos, recuperación, cierre de sesión y permisos validados en servidor. | Con cuentas de prueba comprobar lectura, edición y publicación permitidas y denegadas. Probar sesión vencida. | Restringir la administración por rol |
| [x] CJ-065 P0 | 064 | Limitar formatos y tamaños, validar archivos en servidor, retirar metadatos sensibles y separar originales privados de recursos públicos. | Rechazar archivos de prueba incompatibles. Verificar acceso solo a las versiones previstas. | Proteger el tratamiento de fotos |
| [x] CJ-066 P0 | 050 | [Inventariar datos y proveedores, definir conservación y eliminación y separar secretos por entorno](DATOS-Y-SECRETOS.md). | Revisar artefactos, registros y ejemplos sin imprimir valores sensibles. Registrar responsable de incidentes. | Documentar manejo de datos y secretos |
| [ ] CJ-067 P0 | 064, 066 | Revisar sesiones, límites de solicitudes, validación del servidor y trazabilidad de acciones administrativas. | Ejecutar pruebas defensivas en entorno propio de ensayo. Resolver hallazgos críticos y repetir la revisión. | Verificar controles del panel privado |

## 18 · Carrito, pedidos y reservas

El carrito y los pedidos persistentes forman parte de la primera entrega. Una consulta por WhatsApp no crea una reserva.

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-068 P0 | 049, 061 | Especificar un carrito persistente con cantidades, dos talles del mismo modelo y precios de servidor. | Definir qué ocurre al recargar, cambiar precios o agotar un talle antes de confirmar. | Especificar carrito y confirmación |
| [x] CJ-069 P0 | 053, 061, 068 | Usar precios de ensayo del servidor antes de disponer del editor CJ-062. Permitir agregar, modificar y quitar líneas. Revalidar el precio antes de confirmar. | Dos variantes se mantienen separadas. Al cambiar el precio, solicitar revisión antes de continuar. | Gestionar líneas y totales del carrito |
| [ ] CJ-070 P0 | 063, 067, 069 | Aplicar CJ-049. Reservar por 24 horas desde la confirmación del local tras cotejar stock manual. Separar encargos, cancelaciones, vencimientos y pagos tardíos. Registrar operaciones repetibles sin duplicar. | Simular dos confirmaciones, último artículo y expiración. Restituir disponibilidad exactamente una vez. | Controlar reservas y pedidos concurrentes |

## 19 · Cobros y entregas

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-071 P0 | 068 | Acordar retiro en local, zonas, plazos, embalaje y restricciones del transportista para joyería. | Probar destino sin cobertura y retiro gratuito. Mostrar el costo antes de confirmar o señalar que falta cotizar. | Especificar opciones de entrega |
| [ ] CJ-072 P0 | 069, 071 | Reel 1, 9–13 y 28–43 s. Mostrar total completo, dirección editable y errores junto al campo. | Cambiar destino, conservar datos correctos y recalcular. Desactivar extras no solicitados. | Revisar envío e importe final |
| [ ] CJ-073 P0 | 070, 072, 097 | Probar Mercado Pago en entorno de ensayo o registrar la alternativa aprobada. Validar confirmación en servidor y evitar capturar datos de tarjeta. | Ensayar aprobado, pendiente, rechazo, cancelación y notificación duplicada. Una redirección sola no confirma el pago. | Ensayar pagos con confirmación verificable |
| [ ] CJ-074 Condicional | 073 | Acordar devoluciones, conciliación y respuesta a incidentes antes de habilitar cobros. | Simular devolución parcial y total con datos de prueba. Cuadrar pedido, proveedor y disponibilidad. | Documentar conciliación y devoluciones |

## 20 · Descubrimiento y presencia local

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-075 P1 | 049, 051 | Preparar títulos, descripción, horarios y contacto confirmados. Mantener la demo con noindex. | Comparar textos con datos validados por el local. Revisar resultado sin imágenes y vista social. | Preparar identidad pública de Colón Joyas |
| [ ] CJ-076 P0 | 053, 075 | Definir enlaces estables por pieza y material, títulos y rutas canónicas. | Abrir directamente un producto, volver al catálogo y probar código retirado. Evitar enlaces que abran otra pieza. | Crear enlaces compartibles por joya |
| [ ] CJ-077 P0 | 060, 076 | Generar sitemap.xml, robots.txt y datos estructurados solo para contenido real verificable. | Excluir borradores, piezas de muestra y datos inventados. Verificar rutas públicas y tratamiento de retiradas. | Preparar indexación del catálogo real |

## 21 · Imágenes y velocidad

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-078 P1 | 051 | Medir tamaño de los archivos, tiempos de apertura y memoria de imágenes de ambas versiones. Documentar equipo y condiciones. | Registrar tres cargas comparables, separar primera visita y caché y guardar una referencia visual. | Medir el costo inicial de la demo |
| [ ] CJ-079 P1 | 078 | Comparar recortes actuales con fotos individuales optimizadas. Reservar dimensiones y cargar primero la portada. | Comparar peso, detalle del metal, ausencia de bordes vecinos y apertura sin red. No degradar las piezas ampliadas. | Optimizar fotografías del catálogo |
| [ ] CJ-080 P1 | 034, 078 | Revisar filtrado y renderizado con una colección ficticia mayor en un entorno aislado. | Medir escritura rápida y cambio de material. Retirar datos extra tras la prueba y confirmar las 33 piezas originales. | Reducir trabajo al filtrar la colección |

## 22 · Pruebas repetibles

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-081 P1 | 020, 051 | Separar casos de búsqueda, materiales y códigos de las pruebas visuales. Usar etiquetas accesibles o identificadores estables en lugar de posiciones frágiles. | Alterar el orden de las categorías en un ensayo. La prueba sigue seleccionando Cadenas. Verificar las 27 combinaciones en más de un ancho. | Robustecer las pruebas de catálogo |
| [ ] CJ-082 P1 | 005, 051 | Crear referencias visuales de portada, menú, categoría, ficha, favoritos vacíos y consulta. Registrar navegador y resolución. | Introducir un recorte temporal en una copia y comprobar que la comparación lo detecta. Aprobar referencias nuevas tras inspección humana. | Detectar regresiones visuales |
| [ ] CJ-083 P1 | 004 | Preparar un comando local que valide datos, empaquetado y recorrido. Conservar salida de fallo y evidencia útil. | Una prueba rota produce resultado fallido. Una ejecución correcta deja el repositorio limpio. | Agrupar la verificación local |
| [ ] CJ-084 Condicional | 100 | Si se autoriza, configurar integración continua de la tienda para cambios futuros. Limitar permisos y excluir archivos privados. | Una rama de prueba falla con un caso roto y pasa con su corrección. La ejecución no despliega el sitio. | Automatizar las pruebas del repositorio |

## 23 · Publicación y dominio

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-085 Condicional | 049, 066, 075 | Elegir dominio, responsable, alojamiento y entorno de ensayo. Registrar costo y renovación antes de contratar. | Acordar acceso y recuperación. No comprar ni modificar DNS durante la planificación. | Definir alojamiento y responsabilidades |
| [ ] CJ-086 Condicional | 048, 085 | Preparar una versión candidata con fotos autorizadas, contenido confirmado y sin piezas ficticias. Mantener separada la demo de portfolio. | Revisar la candidata en un entorno autorizado. Comparar listado de productos, recursos y destinos con el listado del local. | Separar la tienda real de la demostración |
| [ ] CJ-087 Condicional | 077, 086, 089, 100, 101, 102, 103 | Completar los veinte controles siguientes. Incluir revisión de seguridad si hay datos o panel. Exigir CJ-074 antes de activar cobros reales o verificar que sigan desactivados al publicar. Ensayar reversión. | Adjuntar evidencia por control y explicar excepciones. Resolver bloqueos antes de pedir autorización. | Registrar la revisión previa al lanzamiento |
| [ ] CJ-088 Condicional | 087 | Publicar únicamente la versión autorizada y comprobar producción. Mantener disponible el retorno a la versión previa. | Revisar HTTPS, enlaces, compra, administración y recursos en móvil y escritorio. Ante un bloqueo, ejecutar la reversión acordada. | Registrar versión publicada y comprobaciones |

### Veinte controles de gavi-publicacion

Estado inicial de esta lista para producción — **pendiente**. En CJ-087 registrar por cada control verificado, fallido, pendiente o no aplicable con motivo, evidencia, fecha y entorno. Repetir en CJ-088 lo que dependa del dominio definitivo. La revisión legal y las obligaciones locales se validan con fuentes vigentes para Argentina cuando se conozca el flujo real.

| N.º | Control | Evidencia que debe quedar |
|---|---|---|
| 01 | Privacidad | Inventario de datos, finalidad, proveedores, retención y contacto comparados con el aviso visible. |
| 02 | Términos | Revisión de condiciones, precios, encargos, cancelaciones y entregas que efectivamente se ofrecen. |
| 03 | Secretos | Revisión de artefactos y configuración pública sin copiar valores. Registrar rotación si correspondiera. |
| 04 | HTTPS | Certificado, redirecciones y ausencia de contenido mixto en el dominio servido. |
| 05 | Cookies | Tecnologías presentes, solicitudes reales y controles de consentimiento cuando correspondan. |
| 06 | Títulos | Título descriptivo y encabezado coherente por página pública. |
| 07 | Vista social | Título, descripción, URL e imagen absoluta accesible con recorte revisado. |
| 08 | Favicon | Icono legible a 16 y 32 px con tema claro y oscuro. |
| 09 | Sitemap y robots | Solo rutas públicas, respuestas correctas y demo excluida. Proteger el acceso privado independientemente de robots. |
| 10 | Alternativas textuales | Recorrido sin imágenes, descripciones útiles y gráficos decorativos omitidos por el lector. |
| 11 | Compresión | Bytes, nitidez, dimensiones reservadas y estrategia de carga comparados por ancho. |
| 12 | Velocidad | Si hay datos de campo, medir percentil 75 por dispositivo. Objetivos LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1. Informar laboratorio por separado. |
| 13 | Contraste | Texto normal 4,5 a 1, grande 3 a 1 y elementos gráficos esenciales 3 a 1 donde aplique. Revisar foco y fondo fotográfico. |
| 14 | Móvil | 320 y 390 px, teclado, orientación, zoom, márgenes seguros y último control accesible. |
| 15 | Página inexistente | Ruta inválida con salida útil y estado HTTP 404 si se controla el servidor. |
| 16 | Enlaces | Menú, pie, anclas, destinos externos y acciones revisados sin envíos reales. |
| 17 | Formularios | Datos válidos, incompletos, doble activación y error recuperable. Confirmar solo tras éxito real. |
| 18 | Antispam | Límites del servidor y mensajes accesibles ensayados en entorno de prueba, si hay recepción de datos. |
| 19 | Analítica | Si se autorizó, un evento por acción confirmada, respetando preferencias y evitando datos personales innecesarios. |
| 20 | Acción principal | Una persona reconoce qué hacer, completa el recorrido con teclado o tacto y entiende el resultado. |

## 24 · Continuidad del negocio

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-089 Condicional | 085 | Preparar copias de código, medios y base cuando exista. Definir responsables, frecuencia, acceso y retención. | Restaurar en entorno aislado y comparar piezas, imágenes y códigos. Registrar tiempo y pérdida máxima aceptable acordada. | Ensayar una restauración completa |
| [ ] CJ-090 Condicional | 088 | Establecer revisión de errores, dominio, vencimientos, dependencias y formularios realmente activos. | Simular una alerta de ensayo sin contactar clientes. Dejar instrucciones y responsable de respuesta. | Documentar mantenimiento periódico |
| [ ] CJ-091 Condicional | 088 | Entregar al local una guía de cambios cotidianos y un procedimiento de emergencia. | Pedir que actualicen una pieza de prueba y recuperen la versión previa siguiendo la guía. | Entregar manual de operación del local |

## 25 · Experimentos para evaluar más adelante

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-092 Condicional | 049 | Comparar búsqueda mejorada con asistente de preguntas frecuentes basado en contenidos autorizados. | Ensayar preguntas sin respuesta, precio cambiante y falta de stock. Derivar al local sin inventar disponibilidad. | Evaluar asistencia para consultas frecuentes |
| [ ] CJ-093 Condicional | 026, 078 | Probar una vista de 360 grados en una pieza con material visual suficiente y derechos confirmados. | Medir peso y uso en móvil. Ofrecer siempre foto estática y controles de teclado. Sin giro automático con reduce. | Evaluar una vista giratoria de producto |
| [ ] CJ-094 Condicional | 093 | Comparar el visor anterior con un modelo 3D real de una joya. Definir presupuesto de descarga y precisión antes de construirlo. | Cargar solo por pedido. Si falla WebGL, mantener fotos y consulta. Registrar si mejora una decisión concreta. | Evaluar el valor de un visor 3D |
| [ ] CJ-095 Condicional | 049, 066 | Considerar cita para encargos solo si el taller necesita administrar turnos. Definir horarios, cancelación y datos mínimos. | Probar choques de horario y cancelación con turnos ficticios sin enviar invitaciones. | Evaluar turnos del taller |

## Entregas transversales de la tienda

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-096 P0 | Base | Separar tienda operativa y portfolio en la hoja de ruta, el guion familiar y README. | Verificar dependencias sin ciclos, rutas y los veinte controles de publicación. | Separar tienda y portfolio en la planificación |
| [ ] CJ-097 P0 | 070, 072 | Preparar la consulta de WhatsApp desde el carrito sin enviar. Solo la confirmación del local crea el pedido persistente. Validar importes y stock en servidor dentro de una operación atómica. | Reintentar tras un corte de red con el mismo identificador. Solo existe un pedido y una reserva. Confirmar que la referencia permite consultar únicamente el pedido autorizado. | Crear pedidos sin duplicar reservas |
| [ ] CJ-098 P0 | 060, 073, 097, 111 | Añadir gestión privada de pedidos con búsqueda, detalle, estado de pago, preparación, entrega y cancelación autorizada. | Una segunda sesión ve el pedido y los cambios tras recargar. Impedir saltos de estado inválidos, acceso de terceros y liberaciones duplicadas. | Gestionar pedidos desde el panel |
| [ ] CJ-099 P1 | 053, 069 | Mantener carrito y favoritos entre visitas en el mismo dispositivo. Revalidar precio, disponibilidad y código al restaurar. | Cerrar y reabrir. Probar sesión distinta, producto retirado y almacenamiento bloqueado. No mezclar compradores. | Conservar la selección del comprador |
| [ ] CJ-100 P0 | 059, 067, 098, 099 | Automatizar con Playwright el guion de PLAN.md en servicios aislados y datos reproducibles. Simular WhatsApp, control manual, encargo, rechazo, concurrencia, reintentos y vencimiento con reloj de prueba. | Verificar con tres sesiones que catálogo, pedido y stock persisten después de reiniciar. Comprobar que el ensayo falla ante un error deliberado en una copia desechable. | Verificar la compra de principio a fin |
| [ ] CJ-101 P0 | 034, 043, 045, 098, 099 | Aplicar las cuatro guías Gavi al recorrido de tienda y panel. Comparar antes y después de filtros, ficha, favoritos y confirmación. | Cuatro anchos, zoom, teclado, movimiento normal y reducido, interrupciones y traza de rendimiento. Probar singular y plural de cadena de plata. Sin fallos de foco ni activación doble. | Revisar fluidez y accesibilidad de la tienda |
| [ ] CJ-102 P0 | 085 | Configurar HTTPS en el alojamiento de ensayo autorizado. Redirigir HTTP a HTTPS manteniendo ruta y parámetros. Revisar recursos, enlaces y cookies. | Probar certificado, redirección sin bucles, ausencia de contenido mixto y renovación prevista. Repetir en producción al publicar. | Forzar conexiones HTTPS en la tienda |
| [ ] CJ-103 P0 | 077, 086 | Probar robots.txt y sitemap.xml de la versión candidata y verificar URLs canónicas y metadatos de productos. | Solo productos reales publicados en el mapa. Excluir pruebas, portfolio, panel y pedidos. Comprobar que las rutas privadas exigen permisos aunque se conozca su dirección. | Verificar indexación y privacidad de rutas |
| [ ] CJ-104 P2 | 098, 048 | Diseñar estadísticas del panel por período con pedidos y cancelaciones de prueba. | Comparar totales contra un conjunto conocido sin duplicar pagos ni exponer datos de clientes. | Mostrar estadísticas del negocio |
| [ ] CJ-105 P2 | 069, 048, 112 | Aplicar promociones por vigencia y variante desde el servidor. | Ensayar vencimiento y devolución con importes ficticios y mostrar el descuento antes de confirmar. | Gestionar promociones por variante |

## 26 · Guía de medidas de la tienda

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-106 P1 | 025, 049 | Ilustrar los métodos de PLAN.md para dedos, anillos, alianzas, cadenas, pulseras y esclavas. Acceso desde menú y ficha. | Comprobar unidades, largos y texto alternativo en móvil y con teclado. Volver sin perder foco ni variante. | Incorporar la guía de medidas |
| [x] CJ-107 P1 | 106 | Calcular talles orientativos según la tabla validada por el taller. Distinguir diámetro y contorno en mm. | Ensayar coma y punto decimal, límites, valores inválidos e intermedios. Sin tabla confirmada, mostrar la medida solo en memoria y ofrecer consulta. | Incorporar la medición de anillos y la consulta |
| [ ] CJ-108 P1 | 039, 107 | Sin guardar medidas en el perfil, incluir opcionalmente método, medida, unidad y talle sugerido en la vista previa editable de WhatsApp por pieza. | Probar dos alianzas con medidas distintas, cambio de pieza y consulta sin talle. No enviar ni crear reservas. | Incorporar medidas a la consulta |

## 27 · Cuentas opcionales y gestión del local

El recorrido de invitado siempre queda disponible. El servidor de inventario y los permisos se preparan antes de los pedidos. La cuenta de prueba de CJ-064 se usa primero en pruebas aisladas. El panel de uso diario llega al final del recorrido de compra. Separar los códigos de variante de las medidas corporales, que nunca se guardan en el perfil.

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-109 P1 | 066, 099 | Incorporar acceso opcional con Google y correo verificado, recuperación, límites de intentos, revocación y segundo factor opcional. Revisar seguridad antes de habilitar. | Probar cuenta no verificada, sesión vencida, cierre global y compra sin registro. Impedir acceso al panel. | Proteger las cuentas opcionales |
| [ ] CJ-110 P1 | 109 | Sincronizar carrito y favoritos entre dispositivos. Pedir confirmación antes de combinar. | Ensayar dos cuentas, dos dispositivos, variante repetida, cancelación y salida. Sin mezclar datos, guardar medidas personales ni reservar stock. | Sincronizar la selección del cliente |
| [ ] CJ-111 P0 | 058, 062, 063, 073 | Añadir al panel de prueba consulta y ajuste de existencias por variante, reservas y movimientos. | Dos sesiones ven el cambio. Rechazar ajustes sin permiso o por debajo de las reservas. Registrar responsable. | Administrar stock desde el panel |
| [ ] CJ-112 P1 | 098, 066 | Preparar gestión privada de clientes e historial de pedidos con datos mínimos, sin medidas personales. Verificar titularidad antes de vincular compras. | Comprobar permisos y aislamiento de invitados con contactos coincidentes. | Gestionar clientes e historial |
| [ ] CJ-113 P1 | 112, 105 | Diseñar beneficios y campañas de correo con suscripción voluntaria independiente de la cuenta. | Simular alta, baja y exclusión de contactos sin consentimiento, sin enviar correos. | Preparar campañas y beneficios |

## 28 · Documentación y presentación para el CV

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [x] CJ-114 P1 | 052, 053 | Reescribir README como portada de la tienda: problema, estado y alcance, funciones verificadas, stack, arranque rápido y enlaces. Mover tutoriales de Docker y procedimientos de ensayo a documentación técnica sin perderlos, y actualizar sus enlaces entrantes. | Una persona identifica la tienda, su estado y cómo probarla en menos de un minuto. Validar los comandos en un entorno local limpio y los enlaces internos. No presentar funciones planificadas como disponibles. | Documentar la tienda para nuevos lectores |

## Bitácora y traspaso

**18 de diciembre de 2026 · CJ-114 · Documentación** — [Portada de la tienda](README.md) y [guía técnica](docs/GUIA-TECNICA.md). En una copia limpia en macOS arm64 con Node 26.12.0, se ejecutaron `npm ci` y `npm run dev`: `/marea` respondió 200 y Playwright pasó 2/2 casos del carrito. Se comprobaron los enlaces internos y se conservaron los procedimientos. No se repitieron los ensayos de Docker/PostgreSQL ni se publicaron cambios. CJ-115 queda pendiente.

**18 de diciembre de 2026 · CJ-065 · Crítica** — [Fotos del ensayo](docs/GUIA-TECNICA.md#protección-de-fotos-de-ensayo--cj-065), en macOS arm64, Chrome y Keycloak 26.8.3 local. Playwright: 2/2 casos de acceso (MFA, permisos, validación JPEG, EXIF y vencimiento) y 13/13 de regresión (ficha, carrito y procesamiento PNG/límite de bytes). Solo Administración accede al original; el WebP limpio no se sirve hasta publicar la pieza ficticia. La entrada inválida no dejó foto disponible y el reinicio descartó el derivado. Compilación y TypeScript aprobados; GET y POST de fotos devolvieron 404 en producción. Verificación independiente: 2/2 y revisión de autorización y procesamiento; sin prueba dinámica de publicación simultánea con una carga. Todo en memoria, sin PostgreSQL, cambios al portfolio, interfaz de carga ni publicación real.

**4 de enero de 2027 · CJ-064 · Crítica** — [Acceso local por rol](docs/GUIA-TECNICA.md#acceso-por-rol-de-ensayo--cj-064) en macOS arm64: Keycloak 26.8.3, segundo factor obligatorio y códigos de recuperación de un solo uso. Vendedor lee; Administración también edita y publica una pieza ficticia en memoria. Chrome: 2/2 pruebas de acceso y sesión, 18/18 de regresión de ficha, carrito y lógica de catálogo; foco de teclado y sin desborde a 320, 390, 768 y 1440 px. Compilación y TypeScript aprobados; la ruta responde 404 en la compilación de producción. Verificación independiente 2/2. Sin cambios en PostgreSQL, catálogo público, portfolio ni despliegue. CJ-065 y CJ-067 quedan habilitadas.

**18 de diciembre de 2026 · CJ-066 · Documentación** — [Manejo de datos y secretos](DATOS-Y-SECRETOS.md): inventario, proveedores por estado, conservación y eliminación, entornos y responsables por rol. Revisión estática local en macOS: 73 archivos de texto versionados y un artefacto de texto sin coincidencias en los patrones comprobados de claves privadas, tokens, URL de base con clave literal y cabeceras de autorización. Verificados el ejemplo sin clave de base, exclusiones Git/compilación y mensaje de error fijo. Capturas y demás binarios no inspeccionados visualmente; tampoco contenedores, archivos de credenciales ni historial completo. Sin cambios operativos. Antes de datos reales quedan por confirmar la designación nominal, los proveedores y los plazos comerciales.

**18 de diciembre de 2026 · CJ-063 · Crítica** — PostgreSQL 17 desechable en Docker Desktop, macOS arm64, sin red ni puertos. Pasaron `sh tienda/tests/inventario.sh`, validación Prisma y diff. La segunda sesión esperó el bloqueo y recibió 23514; tras reiniciar, quedaron 1 existente, 1 retenida, 0 disponibles y dos movimientos. La liberación devolvió una unidad; el fallo del historial revirtió el saldo. Migración aplicada por SQL sobre un catálogo ficticio, con regresión de publicación y lector sin acceso al saldo. Verificación independiente aprobada. Sin despliegue con `./migrar`, restauración desde copia ni cambios en Compose, portfolio, carrito o stock real.

**18 de diciembre de 2026 · CJ-057 · Estándar** — [Prototipo local](prototipos/mostrador.html), separado de la app y el portfolio. Chrome 159 en macOS arm64: 8/8 combinaciones de ancho y movimiento sin red; búsqueda sin resultado y recuperación, cancelación con Escape, foco, cambio de foto, aislamiento por variante y reinicio al recargar. Zoom CSS al 200 % sin desborde. Administración ensaya editar la foto; Vendedor solo consulta el catálogo. El selector no implementa permisos reales. En la validación de mostrador, el usuario confirmó que se pudo localizar AN-01-16 y cambiar la foto a «Recorte de detalle». No informó detalles sobre dudas o sobre el reconocimiento del aviso de confirmación. No se tocó la tienda, la base ni el portfolio.

**18 de diciembre de 2026 · CJ-069 · Crítica** — Carrito de ensayo en Marea. Solo persiste código y cantidad; la cotización en centavos de ARS se recalcula en servidor con datos ficticios. Chrome en macOS arm64: Playwright 11/11 en carrito y ficha; prueba focalizada final 2/2, con foco al quitar una línea. Verificación independiente aprobada: sesiones separadas, dos talles, cambio de precio, agotado y reintento sin descontar unidades. TypeScript y compilación de Next.js aprobados. Sin prueba en teléfono físico, Docker ni PostgreSQL; sin pedidos, reservas, pagos ni cambios de portfolio. CJ-070 sigue bloqueada por CJ-063 y CJ-067.

**18 de diciembre de 2026 · CJ-068 · Documentación** — [Especificación del carrito de ensayo](PLAN.md#cj-068--carrito-de-ensayo). Verificación de escritorio en macOS arm64: dos talles y cantidades al recargar, centavos y nueva aceptación tras cambio de precio, corrección explícita del talle agotado y reintento sin reserva. Contrastado con CJ-049, CJ-061 y el diseño de invitado en ARQUITECTURA.md. No se ejecutó la aplicación: CJ-069 implementará líneas y totales; CJ-070, pedidos y reservas. Sin cambios de código, Docker ni portfolio.

**CJ-061 · Crítica** — Reglas de precios de ensayo en PLAN.md. Pasaron los casos de escritorio de importe ausente, cero, cambio de valor, moneda incompatible y recuperación tras un fallo. Node verificó los importes en formato argentino y el total por cantidad. Verificación independiente aprobada. Validación comercial pendiente con el local. Sigue CJ-068.

**17 de diciembre de 2026 · CJ-106 · Estándar** — Guía ilustrada desde el menú del catálogo, la ficha y Marea. Pasaron 23 pruebas de Playwright en colon-test, incluidas comprobaciones de unidades, largos, alternativas textuales, foco y variante en Chrome a 320, 390, 768 y 1440 px con movimiento normal y reducido. Compilación en Docker sin red aprobada. Sin prueba en teléfono físico. Sigue CJ-107.

**17 de diciembre de 2026 · CJ-107 · Estándar** — Guía con diámetro interior y contorno en mm, medida temporal y acceso a la vista previa desde la ficha. En `colon-test`, Playwright pasó 3 pruebas focalizadas y 24/24 en total. Se probaron coma, punto, cero, negativos, formatos inválidos, valores intermedios sin redondeo, descarte al cerrar y foco al volver. Chrome a 320, 390, 768 y 1440 px con movimiento normal y reducido. Capturas iniciales en `/tmp/cj107-antes.nRSOIl/` y finales en `tienda/test-results/`. Compilación Docker sin red y `git diff --check` aprobados. El taller debe validar la tabla y sus límites antes de sugerir talles. Sigue CJ-061 para habilitar CJ-068. Commit «CJ-107 Incorporar la medición de anillos y la consulta».

**17 de diciembre de 2026 · CJ-025 · Crítica** — Migración aprobada y aplicada en PostgreSQL 17 de colon-test. La ficha muestra variantes publicadas por diseño, actualiza foto, material, disponibilidad y referencia de consulta, e inicia cada apertura en la variante de la tarjeta. Chrome 159.0.8154.108 pasó las 23 pruebas a 320, 390, 768 y 1440 px con ambos modos de movimiento. En esos cuatro anchos también pasó la pieza ficticia con talles 16 y 18,5 y descripción larga. Se retiró al terminar. Ensayo y capturas temporales en /tmp/cj025-pruebas/. Sin teléfono físico.

La compilación sin red, la prueba SQL de permisos y borradores y la equivalencia de 27 filtros, 33 fichas y 66 búsquedas pasaron. Se detuvo PostgreSQL y se recuperó el catálogo con Reintentar. Revisión independiente de la ficha y de la proyección pública aprobada. Portfolio intacto. Sigue CJ-106.

**17 de diciembre de 2026 · CJ-053** — [Catálogo conectado](docs/GUIA-TECNICA.md#catálogo-conectado--cj-053) en / y Marea en /marea. PostgreSQL 17 en colon-test, Docker Desktop, macOS arm64 y Chrome. [Equivalencia](equivalencia.cjs) comprobó códigos exactos en 27 filtros, 33 fichas con foto y consulta simulada, y 66 búsquedas por referencia actual y anterior. Tarjetas sin código visible. Pasaron las 23 pruebas con PROBAR_CATALOGO=1, teclado y movimiento normal y reducido a 320, 390, 768 y 1440 px. Sin teléfono físico. Capturas en tienda/test-results/ y /tmp/cj053-verificador. El portfolio sigue independiente y sin cambios.

Compilación limpia de la imagen sin red, npm audit sin alertas, migraciones sobre base vacía y copia restaurada. [Prueba SQL](tienda/tests/lectura.sql) con reversión para borrador y permisos. Se detuvo la base de ensayo y apareció Reintentar. Tras reiniciar se repitieron equivalencia y 23 pruebas. Verificador, code-reviewer y security-reviewer de ECC revisaron la tarea. Se limitaron los alias a piezas publicadas, se incorporó OpenSSL y se comprobó la autenticación por la red de Compose con rechazo de clave incorrecta y acceso válido. Solo fotos ficticias en rutas públicas. Sigue CJ-020 para distinguir Plata de Plata y oro en la búsqueda por texto.

**17 de diciembre de 2026 · CJ-056** — [Muestra independiente](tienda/muestra/piezas.json) y [guía de carga](docs/GUIA-TECNICA.md#importar-las-joyas-de-ensayo--cj-056). Desde tienda/ en macOS arm64 con Docker Desktop y PostgreSQL 17, dos ejecuciones de `./cargar-muestra test` dejaron 15 diseños, 33 variantes y 33 imágenes. Nueve categorías, 27 combinaciones, tres alianzas por encargo y 30 referencias a confirmar, sin precios ni cantidades. Las fotos servidas desde el puerto 3100 coincidieron con sus 33 hashes. `node tests/muestra.mjs` comprobó reversión, ausencia de duplicados y conservación de registros ajenos y cambios manuales. Se reforzó el bloqueo de producción también en el ensayo y se repitió la prueba. Pasaron las 15 pruebas con TIENDA_URL en 3100. Se detuvo colon-test conservando los datos. Desarrollo intacto.

Por pedido del usuario se retiraron los códigos visibles de las tarjetas de index.html y Colon-Joyas.html. Se preservaron búsqueda, referencia discreta al pie de ficha y consulta. Dos empaquetados iguales. Desde la raíz, `NODE_PATH="$PWD/tienda/node_modules" node prueba.cjs` verificó las 33 tarjetas en Chrome sin red con movimiento reducido. Prueba adicional de CJD003 en ambos HTML a 320, 390, 768, 1440 y 720 px con movimiento normal, teclado y tacto emulado. Capturas temporales en /tmp/cj056-tarjetas.bQdpa2/. Sin teléfono físico. Aprobaron verificador independiente, code-reviewer y security-reviewer de ECC. Sigue CJ-053.

**17 de diciembre de 2026 · CJ-055** — [Esquema Prisma](tienda/prisma/schema.prisma), migraciones versionadas, servicio temporal y [recuperación](docs/GUIA-TECNICA.md#crear-las-tablas-de-prueba--cj-055). En macOS arm64, Docker Desktop y PostgreSQL 17, desde tienda/ se ejecutaron `./migrar test deploy`, `./migrar test status` y `sh tests/migraciones.sh`. En colon-test quedaron nueve categorías, dos subtipos y tres materiales, sin productos. Se conservó la fila de CJ-052. Desarrollo sin cambios. Se verificaron base vacía, copia de ensayo con datos, rechazo de duplicados, claves inexistentes, valores inválidos y publicación incompleta. Reaplicación sin migraciones pendientes. Restauración de catálogo poblado y ensayo independiente de la copia completa según README. Sin datos comerciales ni stock automático.

Tras revisión se corrigieron el bloqueo de borradores al publicar, el alta transaccional del rol y la validación de privilegios y nombres de base. Dos conexiones comprobaron que se rechaza eliminar la última imagen durante la publicación. Verificador independiente, code-reviewer y security-reviewer de ECC aprobaron. Prisma 7.10.1 validó el esquema. Se fijó Effect 3.22.6 y npm audit del paquete de migración quedó sin alertas. Pasaron `npm run build` y las 15 pruebas de `npm test` en tienda/. Sin cambios en la interfaz ni en el portfolio. Sigue CJ-056.

**17 de diciembre de 2026 · CJ-015** — [33 equivalencias](CODIGOS.md) entre la base 456fa13 y los nuevos códigos por categoría y material. Se conservan las referencias antiguas para buscar. Nueve categorías y 27 combinaciones. Dijes incluye medallas y cruces tanto en el portfolio como en el modelo de tienda. Las fichas de la tienda siguen independientes. Regenerar dos veces con `node empaquetar.mjs` dio el mismo SHA-256 (6b03df17…). En macOS con Chrome 159 y Node 26, `NODE_PATH="$PWD/tienda/node_modules" node prueba.cjs` pasó sin red en ambos HTML, portátil aislado, orden invertido, alias, favoritos y consultas. En tienda/, `npm run build` y `npm test` pasaron los 15 casos. Verificador independiente y code-reviewer ECC aprobaron.

Prueba adicional de CJD003 con movimiento normal, teclado y tacto emulado a 320, 390, 768 y 1440 px en ambos HTML. Capturas temporales en /tmp/cj015-XZ9zQs/. Con zoom CSS 2 en body a 1440 × 844 el clic automático en Consultar quedó fuera del área visible. Pasó con teclado y con puntero a 720 × 422 con escala 2. Pendiente comprobar el zoom nativo en CJ-045. Sin equipo táctil físico. Sigue CJ-055.

**17 de diciembre de 2026 · CJ-054** — Modelo en tienda/src/catalogo/, ficha Marea y pruebas en tienda/tests/. Stock exclusivamente manual y venta física. En macOS arm64 desde tienda/, `npm run build` y `npm test` pasaron. Tras `./entorno dev up -d --build --wait app`, `TIENDA_URL=http://127.0.0.1:3000 npm test` también pasó. Seis casos de catálogo y ocho de Chrome por ejecución. Probados par por encargo, pieza única, tres materiales, reordenamiento, validación y fotos públicas. Tras revisión se limitaron ambas galerías a ruta y texto alternativo y se repitieron las pruebas. Verificador independiente y code-reviewer de ECC aprobaron. Capturas temporales de /tmp/cj054-v3 idénticas a /tmp/cj054-prev.vukEZh/antes a 320, 390, 768 y 1440 px con movimiento reducido. Teclado y ambos modos de movimiento emulados. Sin teléfono físico. Sin cambios en el portfolio ni migraciones. Sigue CJ-015.

**17 de diciembre de 2026 · CJ-052** — [Guía para Mac](docs/GUIA-TECNICA.md#docker-desde-cero-para-la-tienda), ARQUITECTURA.md, tienda/compose.yaml, entorno, .env.example y tests/persistencia.sh. En macOS arm64 y Docker Desktop con Compose 5.8.1, los dos proyectos arrancaron con app y db saludables, HTTP 200 en 3000 y 3100 y PostgreSQL 17 interno. Desde tienda/ se ejecutó `sh tests/persistencia.sh`. La marca sobrevivió al reemplazo de db y al reinicio de pruebas. Desarrollo conservó su contenedor sin esa tabla. Playwright pasó 8/8 en Chrome contra 3100. Se verificaron estado, registros y parada desde Terminal. El recorrido gráfico de Docker Desktop quedó documentado sin prueba manual de sus botones.

Verificador independiente y revisiones ECC de código y seguridad aprobados. Se corrigió y volvió a probar el bloqueo de generación de clave ante un volumen existente sin archivo local. Validadas 113 tareas, enlaces y git diff --check. Queda activo colon-dev y detenido colon-test. La ficha sigue usando datos ficticios locales. Sigue CJ-054 para definir productos y variantes antes de migraciones.

**17 de diciembre de 2026 · CJ-051** — Primera ficha AN-01 en tienda/ con imagen ilustrativa, marca local y vista previa sin envío. Portfolio intacto. Actualizados README.md, PLAN.md y ARQUITECTURA.md. CJ-109 a CJ-113 planifican cuentas opcionales, sincronización, panel, CRM y campañas. Se excluyeron las medidas personales del perfil y se separó el inventario de servidor del panel posterior.

En macOS arm64, Docker 29.10.2 y Chrome 159.0.8154.59, repetir los comandos de [README](README.md). Compilaron Next.js y TypeScript localmente y dentro de la imagen sin red. Se corrigieron la interacción antes de cargar y el bloqueo de la conexión de desarrollo para 127.0.0.1. Playwright pasó 8/8 en la compilación local y 8/8 en Docker a 320, 390, 768 y 1440 px con ambos modos de movimiento. Teclado, código, Escape, foco y consulta sin talle correctos. Prueba adicional de tacto emulado con zoom CSS al 200 % a 390 px. Sin teléfono físico. Capturas locales en tienda/test-results/. Aprobaciones del verificador independiente, code-reviewer y security-reviewer de ECC. Validadas 113 tareas sin ciclos y git diff --check. Sigue CJ-052.

**17 de diciembre de 2026 · CJ-050** — [ARQUITECTURA.md](ARQUITECTURA.md) y README.md documentan la aplicación, límites de acceso, entornos, puertos, persistencia, migraciones y recuperación. En macOS arm64, los seis casos de escritorio del documento resultaron coherentes con PLAN.md. Se precisaron y volvieron a revisar el pago posterior a cancelación y la validación de la copia antes de procesar vencimientos. Verificador independiente, code-reviewer y security-reviewer de ECC aprobaron la documentación. Comprobados enlaces locales, 108 tareas sin ciclos y git diff --check. Portfolio intacto. Sin ejecución de servicios ni restauración real. CJ-051 inicia la aplicación, CJ-052 probará la persistencia y CJ-089 la restauración completa.

**17 de diciembre de 2026 · CJ-049** — PLAN.md, README.md y TASK.MD documentan venta por WhatsApp, control manual, reserva de 24 horas y alianzas por encargo. En macOS arm64, prueba de escritorio con los casos de AN-01-16 de PLAN.md. Una sola reserva, liberación única y pago tardío en revisión. Se aclaró el identificador previo al intento y se repitieron corte de red y doble confirmación. Verificador independiente y code-reviewer de ECC aprobaron. Comprobadas 108 tareas únicas sin ciclos, rutas locales y git diff --check. Sin cambios de interfaz, servicios ni datos sensibles. La guía, calculadora e integración quedan pendientes en CJ-106 a CJ-108. El taller debe validar la tabla de talles. Sigue CJ-050.

**17 de diciembre de 2026 · CJ-096** — Separadas las entregas en TASK.MD, PLAN.md y README.md. Verificador independiente y code-reviewer de ECC aprobaron la planificación. Se independizaron las pruebas del portfolio y se explicitó el requisito de conciliación para activar cobros. Validadas 105 tareas, sus dependencias y 20 controles. Docker Desktop respondió en el Mac con cliente y motor 29.10.2, Compose 5.8.1 y contexto desktop-linux. Sin cambios en servicios ni aplicación. Sigue CJ-049.

**16 de diciembre de 2026 · Base 6ea4d4e** — El verificador independiente ejecutó prueba.cjs sin conexión en Chrome. Ambos HTML pasaron a 320, 390, 768 y 1440 px con movimiento reducido. Las 30 combinaciones se ensayaron a 1440 px. A 390 px con movimiento normal comprobó apertura con Enter, duración configurada de 220 ms y retorno del foco con Escape. No se midieron cuadros por segundo ni se probó en un teléfono físico. Hallazgo reproducido en ambas copias, CJ-020. El script de base imprime excepciones sin convertirlas necesariamente en fallo, CJ-001.

**Orden de trabajo** — Preparar CJ-024 y CJ-025 como dependencias de CJ-106. Continuar con guía de medidas, carrito, cuentas opcionales, consultas y pedidos, panel de prueba, revisión de experiencia y CJ-047. Luego CRM y beneficios. Consultar las dependencias de cada fila. Reservar CJ-088 para una autorización de publicación posterior.

### Plantilla para cerrar cada tarea

- Fecha, identificador y objetivo acordado.
- Archivos y comportamiento modificado. Qué permanece igual.
- Pasos reproducibles, navegador, ancho, modo de movimiento y datos de ensayo.
- Resultado esperado y observado. Ruta a evidencia local sin información privada.
- Veredicto del verificador independiente, revisión ECC y revisión de seguridad si corresponde.
- Fallos corregidos, repetición de la prueba y pendientes con responsable.
- Próxima tarea habilitada, motivo y asunto del commit. Al finalizar, recordar /clear.
