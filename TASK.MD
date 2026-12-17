# Colón Joyas · Guía de implementación y verificación

**Objetivo inmediato** — Mostrar a la familia una joyería ficticia que puedan recorrer desde el teléfono. El recorrido principal termina cuando alguien encuentra una pieza, reconoce su material y código y puede revisar una consulta. El equipo del local confirma precio y disponibilidad.

**Punto de partida** — Versión local 6ea4d4e. Próxima tarea recomendada **CJ-001**. Primero aprender a detectar regresiones de movimiento. Después implementar el corazón de favoritos como primera interacción completa. Las fases agrupan temas y no obligan a ejecutar tareas opcionales.

## Cómo leer este documento

- [x] indica evidencia registrada. Una casilla vacía significa pendiente. Escribir «en curso», «bloqueada por…» o «descartada por…» junto al identificador cuando corresponda. Conservar el motivo.
- **P0** protege la demo o desbloquea una entrega. **P1** mejora una tarea frecuente. **P2** requiere validar su utilidad. **Condicional** requiere una decisión explícita de la familia antes de invertir en esa función. Un requisito de seguridad de una función opcional se vuelve obligatorio al elegirla.
- Cada fila es una unidad de trabajo. La columna «Después de» identifica la dependencia mínima por número. «Base» remite a la demo existente. Las rutas y pruebas comunes se heredan de cada fase. El texto de la última columna es el asunto propuesto del commit, precedido por el identificador CJ correspondiente.
- Al empezar, leer [PLAN.md](PLAN.md), [README.md](README.md), el historial y el estado de Git. Revisar el código real aunque una tarea figure hecha. Acordar alcance, riesgos, archivos, controles y prueba de aceptación. Trabajar una tarea por sesión. Pedir aprobación del plan antes de implementar.
- Al terminar, marcar la casilla solo después de verificar. Anotar fecha, entorno, resultados, pendientes y decisiones en la bitácora. Incluir cambios, pruebas, copia portátil si corresponde y registro en el mismo commit. Buscarlo luego con `git log --oneline --grep=CJ-002`. Esto evita editar el commit para insertar su propio hash.
- Si aparece otro problema, registrar cómo reproducirlo y asignarle un identificador nuevo. Corregir de inmediato lo que rompa la tarea actual. Dejar el resto ordenado por impacto. Después del commit revisar `git status -sb` y recordar `/clear`.

## Inventario de la demo

| Estado | Evidencia | Qué preservar |
|---|---|---|
| [x] Imágenes ilustrativas | 13083f9 | Cuatro láminas JPEG para los productos. La portada usa otra maqueta PNG. |
| [x] Catálogo | 0586cfd | 33 piezas, tres materiales y diez categorías. Medallas y cruces comparten categoría. |
| [x] Navegación y versión portátil | 6ea4d4e | Menú, búsqueda, filtros, favoritos en memoria, consulta simulada y expansión de la lista. |
| [ ] Presentación familiar validada | Guion en PLAN.md | Registrar observaciones reales antes de atribuir preferencias a la familia. |
| [ ] Operación comercial | Pendiente de decisión | Las imágenes generadas, los códigos y las descripciones sirven para probar. No ofrecer existencias, precios, pagos o reservas reales. |

**Mapa de archivos** — [index.html](index.html) contiene interfaz, estilos, catálogo y lógica. [empaquetar.mjs](empaquetar.mjs) incrusta imágenes en [Colon-Joyas.html](Colon-Joyas.html). Editar la fuente y regenerar la copia. [prueba.cjs](prueba.cjs) usa Playwright y Chrome. Las capturas de demo/ son locales. Mantener fuera del repositorio datos personales, credenciales, notas privadas, inventarios internos y registros de clientes.

## Encargo para el agente verificador

El responsable de cada sesión debe convocar a un agente independiente tras implementar y antes del commit. [AGENTS.md](AGENTS.md) conserva esta instrucción para las próximas sesiones. Es una revisión por tarea. No existe un proceso que siga ejecutándose con la sesión cerrada.

> Actuá como verificador de Colón Joyas. Leé la fila CJ asignada, sus dependencias, las guías aplicables y el diff. Explicá el resultado esperado con tus palabras. Reproducí el recorrido por tu cuenta. Comprobá el caso normal, un error recuperable, una interrupción y una función vecina que podría romperse. Probá ambas versiones si afecta la demo. Para movimiento, compará preferencia normal y reducida. Para documentación, verificá rutas, coherencia, numeración, dependencias y que las instrucciones sean reproducibles. No edites fuentes ni hagas commits. Informá entorno, pasos, resultado esperado y real, evidencia, gravedad y dudas. Separá lo ejecutado de lo inferido. Devolvé APROBADA, REQUIERE CAMBIOS o BLOQUEADA. Si hay una corrección, repetí el caso y la regresión relacionada.

**Responsabilidades** — El implementador ejecuta las pruebas iniciales. El verificador intenta reproducirlas sin depender del informe del implementador. El code-reviewer de ECC analiza el diff, la mantenibilidad y los casos límite. Sumar security-reviewer de ECC al tocar autenticación, secretos o datos sensibles. Esas revisiones se complementan.

**Cuándo detener el cierre** — Datos expuestos, acción involuntaria, código de pieza incorrecto, navegación bloqueada, pérdida de selección inesperada, controles inaccesibles o prueba obligatoria fallida. Documentar el fallo, corregir y volver a probar. Si falta un equipo físico, distinguir simulación de dispositivo real. No atribuir una prueba a un dispositivo que no se usó.

### Prueba común de la demo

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
| [ ] CJ-002 P1 | 001 | Primer efecto. En la ficha, llenar el corazón SVG y estabilizarlo al guardar. Reel 3, 40,5–45 s. Cambiar aria-pressed y texto en el acto. | Alternar cinco veces y luego una sexta. Verificar una sola pieza y después ninguna. Con reduce cambiar directamente el estado. | Animar favoritos sin perder el foco |
| [ ] CJ-003 P0 | 001 | Hacer reproducible la ejecución en una instalación limpia. Documentar Node, Chrome y Playwright y fijar dependencias de desarrollo si se aprueba. | Ejecutar desde una copia limpia. Abrir además la demo sin instalar herramientas. | Documentar un entorno de pruebas repetible |
| [ ] CJ-004 P1 | 003 | Probar el HTML portátil en aislamiento y verificar el contenido generado antes de cada entrega. | Una imagen local omitida debe detectarse aunque siga presente junto a index.html. | Detectar dependencias externas de la demo |

## 01 · Identidad visual

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-005 P1 | 001 | Extraer del CSS actual colores por función, escala tipográfica, márgenes y foco. Mantener marfil, marrón y fotografía cálida. | Comparar cabecera, portada, ficha y pie en cuatro anchos. Revisar contraste y fuentes sin conexión. | Unificar estilos de la joyería |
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
| [ ] CJ-015 P0 | 001 | Sustituir códigos derivados de posición por identificadores explícitos. Separar datos y presentación manteniendo el empaquetado. | Comparar las 33 correspondencias antes y después. Reordenar en una prueba y verificar que CJ-001 a CJ-004 y los demás códigos no cambien. | Estabilizar códigos de pieza |
| [ ] CJ-016 P1 | 015 | Validar que cada pieza tenga código único, categoría, material, nombre, descripción y foto válida. | Probar duplicado, material desconocido y foto ausente con datos ficticios. Informar campo y pieza afectados. | Validar el catálogo de muestra |
| [ ] CJ-017 P1 | 005 | Reel 3, 13,5–18 s. Probar selector de material con radios y marca deslizante en escritorio. Conservar alternativa compacta si el ancho es insuficiente. | Usar flechas, tacto y cambios rápidos. Sincronizar todos los controles. Con reduce la marca aparece en destino. | Mostrar el material con un selector accesible |
| [ ] CJ-018 P1 | 015, 017 | Reel 2, 23,5–28,5 s. Mantener nodos por código y mover solo las tarjetas que cambian de lugar. | Alternar tres filtros antes de terminar la animación. Sin duplicados, clics en piezas equivocadas ni pérdida de foco. Con reduce ordenar al instante. | Dar continuidad al filtrado de piezas |
| [ ] CJ-019 P1 | 018 | Conservar la posición al cargar más resultados y anunciar el nuevo total una vez. | Pasar de 8 a 16, 24, 32 y 33. Verificar acceso al último producto y desaparición del botón sin foco perdido. | Mejorar la carga de más piezas |

## 05 · Búsqueda y recuperación

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-020 P0 | 001 | Corregir el fallo reproducido en la versión base. Reconocer nombres de categoría completos, singular y plural. Separar la búsqueda por tipo del texto descriptivo y respetar el material solicitado. | «Cadena de plata» y «cadenas de plata» deben devolver solo la misma Grumet. Excluir el falso positivo «pasacadena». Conservar «cruces», «medallas», «plata y oro», tildes y códigos. | Corregir coincidencias parciales de joyas |
| [ ] CJ-021 P1 | 020 | Reel 3, 31–36 s. Desplegar el buscador desde la lupa, enfocar el campo y permitir retomar la consulta. | Abrir con teclado, escribir, cerrar, reabrir y borrar. Preservar filtros. A 320 px el teclado no oculta la salida. Con reduce mostrar campo directamente. | Abrir la búsqueda sin perder contexto |
| [ ] CJ-022 P1 | 020 | Reel 1, 18–23 s. Sugerir correcciones para errores frecuentes sin cambiar lo escrito a espaldas de la persona. | «Anilos» ofrece «anillos». Aceptar y deshacer. Una consulta sin relación ofrece una salida clara. | Sugerir correcciones reversibles |
| [ ] CJ-023 P1 | 020 | Diferenciar colección vacía, favoritos vacíos, filtros incompatibles y búsqueda sin coincidencias. Ofrecer limpiar solo lo que bloquea. | Usar Oro con un código de Plata. Quitar el material y recuperar la pieza sin reescribir el código. | Recuperar resultados sin reiniciar todo |

## 06 · Fichas y galería

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-024 P1 | 015 | Reel 2, 4–9 s. Abrir la ficha desde la tarjeta mediante cambio de posición y escala de la foto. Mantener el texto sin deformar y el diálogo nativo. | Cerrar durante la entrada y abrir otra pieza. Volver al mismo botón y altura. Si desapareció, enfocar un vecino o el título. Con reduce abrir sin viaje. | Relacionar tarjeta y ficha de producto |
| [ ] CJ-025 P1 | 024 | Presentar medidas, material, variantes y código cuando existan. No deducir pureza ni piedra natural de una foto. | Probar pieza sin medida, pieza con varias medidas y descripción larga. Al cambiar de pieza se limpia la selección anterior. | Mostrar detalles y variantes por pieza |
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
| [ ] CJ-037 P1 | 024, 036 | Reel 1, 0–9 s. Si la acción se pierde en una ficha larga, mantener un único botón de consulta visible y reservar el espacio inferior. | Probar pantalla horizontal, teclado virtual, zoom y última línea de la ficha. Sin tapar contenido ni duplicar acciones. | Mantener accesible la consulta móvil |
| [ ] CJ-038 P1 | 036 | Reel 2, 9–14 s. Ofrecer copiar el texto. Confirmar con tilde y mensaje solo al resolver el portapapeles. | Denegar permiso o abrir como archivo local. Permitir seleccionar manualmente el mensaje. Con reduce cambiar icono sin transición. | Copiar consultas con alternativa manual |
| [ ] CJ-039 Condicional | 036, 049 | Confirmar número comercial, responsable, texto y permiso para habilitar el enlace. Separar explícitamente demo y tienda. | En entorno de prueba revisar codificación, tildes, código y variante en móvil y escritorio. Detenerse antes de enviar. La copia familiar continúa simulada. | Preparar apertura autorizada de WhatsApp |

## 10 · Grabados y encargos

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-040 P2 | 025 | Identificar diseños aptos para grabado con el taller. Definir caras, caracteres permitidos y límites por pieza. | Ver una alianza compatible y otra pieza sin servicio. No prometer plazos o resultados sin confirmar. | Especificar opciones de grabado |
| [ ] CJ-041 P2 | 040 | Reel 1, 13–18 s. Previsualizar el grabado como texto plano y aclarar que es orientativo. | Probar Ñ, tildes, texto largo y símbolos. Nunca interpretar HTML. Vaciar al cerrar si no se acordó conservarlo. | Previsualizar el grabado localmente |
| [ ] CJ-042 P2 | 010, 036 | Diferenciar encargo a medida, reparación y consulta de catálogo. Preparar preguntas mínimas para cada recorrido. | Cambiar de servicio sin mezclar códigos o datos de otra solicitud. Mantener la vista previa sin envíos. | Guiar consultas de taller y encargos |

## 11 · Accesibilidad y móvil

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-043 P0 | 001 | Auditar orden de encabezados, nombres de controles y navegación con teclado. Añadir acceso directo al catálogo si evita recorridos largos. | Completar el recorrido sin ratón en ambas versiones. No quedar atrapado al cerrar un diálogo. | Asegurar navegación completa por teclado |
| [ ] CJ-044 P1 | 043 | Revisar con VoiceOver u otro lector disponible etiquetas, estados de favoritos, resultados, ficha y errores. | Escuchar una sola confirmación por acción. El nombre del producto no se lee dos veces por su imagen. | Mejorar anuncios y nombres accesibles |
| [ ] CJ-045 P0 | 005 | Medir contraste, foco y áreas táctiles en fotos claras y oscuras. Comprobar colores forzados y zoom. | Documentar valores y capturas. Probar los límites de ancho y orientación horizontal sin desplazamiento lateral. | Corregir contraste y superficies táctiles |
| [ ] CJ-046 P1 | 021, 024 | Revisar Safari móvil y Chrome Android reales cuando estén disponibles. Comparar teclado virtual, barra del navegador, cierres y scroll. | Anotar dispositivo y versión. Distinguir abrir un HTML descargado de navegar por un sitio servido. | Documentar compatibilidad móvil |

## 12 · Validación familiar

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-047 P0 | 004, 020, 036 | Preparar una copia identificada por versión y ejecutar el guion de PLAN.md sin explicar dónde tocar. | Registrar de forma anónima qué buscó cada persona, dónde dudó y si logró consultar. No guardar fotos ni contactos privados en Git. | Registrar la prueba de la demo familiar |
| [ ] CJ-048 P0 | 047 | Priorizar con la familia tres problemas por frecuencia e impacto. Crear una fila nueva por ajuste con su prueba y dependencia. | Dejar tres filas con un caso reproducible cada una. En la sesión de cada ajuste repetir el caso tras implementarlo y comparar con el primer intento. | Priorizar los cambios acordados en el local |
| [ ] CJ-049 P0 | 048 | Elegir si conviene un catálogo por consulta, pedidos o venta completa. Acordar quién mantiene datos, fotos y disponibilidad. | Documentar responsable por función y alcance elegido. Si basta la demo o un sitio estático, posponer infraestructura. | Registrar el alcance comercial acordado |

## 13–17 · Evolución técnica condicional

Las siguientes fases se activan solo si la familia las necesita. Hoy la demo funciona con HTML, CSS y JavaScript. Los nombres de carpetas futuras son propuestas. Mantener utilizable la copia familiar durante cualquier migración y preferir cambios pequeños que se puedan revertir.

### 13 · Arquitectura y Docker

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-050 Condicional | 049 | Comparar mantenimiento estático, gestor de contenidos y aplicación con Next.js, TypeScript y PostgreSQL. Evaluar costos, edición, soporte y exportación. | Registrar decisión, alternativa descartada, costos por confirmar y forma de volver a la demo. | Elegir arquitectura según el uso del local |
| [ ] CJ-051 Condicional | 050 | Si se elige aplicación, crear entorno de desarrollo separado y migrar primero una ficha de muestra. | Misma pieza y consulta en las dos versiones. El HTML independiente continúa funcionando. | Probar una ficha en la nueva arquitectura |
| [ ] CJ-052 Condicional | 051 | Preparar Compose local con servicios necesarios, comprobación de salud, volumen de desarrollo y ejemplo de variables sin secretos. | Arrancar en limpio, reiniciar y detener conservando datos ficticios. Documentar puertos ocupados y recuperación. | Preparar desarrollo local con Docker |
| [ ] CJ-053 Condicional | 052 | Migrar listado y filtros con pruebas de equivalencia. Separar componentes de interfaz de acceso a datos. | Comparar las 30 combinaciones, los 33 códigos, favoritos y consulta. Verificar compilación limpia. | Migrar el catálogo con pruebas de equivalencia |

### 14 · Datos y PostgreSQL

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-054 Condicional | 050 | Definir modelo de producto, variante, material, categoría, imágenes, código y estado de publicación. Diferenciar desconocido, agotado y por encargo. | Representar un par de alianzas, una pieza única y un diseño en tres materiales sin perder la identidad. | Modelar productos y variantes |
| [ ] CJ-055 Condicional | 052, 054 | Crear migraciones versionadas con claves únicas, relaciones y restricciones. Escribir procedimiento de recuperación. | Aplicar en base vacía y copia de prueba con datos. Rechazar duplicados y relaciones inexistentes. | Crear esquema y validaciones de catálogo |
| [ ] CJ-056 Condicional | 055 | Importar las piezas de prueba de forma repetible y separar datos de muestra de producción. | Dos importaciones dejan exactamente 33 piezas. Probar fila inválida sin importación parcial inadvertida. | Cargar datos de demostración reproducibles |

### 15 · Administración privada

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-057 Condicional | 049 | Diseñar un prototipo privado con las tareas del mostrador. Definir qué acciones corresponden a cada rol. | Pedir a quien atiende que encuentre un código y cambie una foto en el prototipo ficticio. | Definir los recorridos de administración |
| [ ] CJ-058 Condicional | 056, 057, 064 | Implementar listado privado y edición de borrador con validación por campo y en servidor. | Probar datos inválidos, permiso insuficiente y dos ediciones simultáneas. Mantener cambios recuperables. | Editar fichas privadas con validación |
| [ ] CJ-059 Condicional | 058, 065 | Incorporar carga de fotos, orden, portada y texto alternativo. Mostrar avance real y permitir reintento. | Probar archivo inválido, pérdida de red y reemplazo cancelado. Conservar la imagen anterior ante fallo. | Administrar imágenes de producto |
| [ ] CJ-060 Condicional | 058 | Añadir vista previa, publicación y archivo reversible. Registrar quién cambió qué y cuándo sin datos innecesarios. | Un borrador no aparece públicamente. Al archivar, retirar de resultados y ofrecer alternativas en enlaces viejos. | Controlar publicación y archivo de piezas |

### 16 · Precios y disponibilidad

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-061 Condicional | 049, 054 | Definir con el local moneda, vigencia, redondeo y criterio para mostrar «Consultar precio». | Probar precio desconocido, cambio de valor y moneda. Distinguir cero de dato faltante. | Definir reglas de precios |
| [ ] CJ-062 Condicional | 058, 061 | Permitir cambios de precio por variante con previa revisión e historial. Usar representación monetaria exacta. | Confirmar que un cambio afecta solo al código elegido y puede corregirse. Revisar formato argentino. | Administrar importes por variante |
| [ ] CJ-063 Condicional | 058 | Decidir si el papel sigue siendo la fuente de disponibilidad. Solo con proceso acordado, registrar movimientos y conciliación. | Simular dos operaciones sobre la última unidad. Evitar cantidades negativas. Si no hay sincronización fiable, exigir consulta. | Registrar disponibilidad y conciliación |

### 17 · Acceso, seguridad y datos

Activar revisión de seguridad antes de conectar información real. La numeración temática permite ejecutar CJ-064 antes de CJ-058.

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-064 Condicional | 051, 057 | Elegir autenticación mantenida, roles mínimos, recuperación, cierre de sesión y permisos validados en servidor. | Con cuentas de prueba comprobar lectura, edición y publicación permitidas y denegadas. Probar sesión vencida. | Restringir la administración por rol |
| [ ] CJ-065 Condicional | 064 | Limitar formatos y tamaños, validar archivos en servidor, retirar metadatos sensibles y separar originales privados de recursos públicos. | Rechazar archivos de prueba incompatibles. Verificar acceso solo a las versiones previstas. | Proteger el tratamiento de fotos |
| [ ] CJ-066 Condicional | 050 | Inventariar datos y proveedores, definir conservación y eliminación y separar secretos por entorno. | Revisar artefactos, registros y ejemplos sin imprimir valores sensibles. Registrar responsable de incidentes. | Documentar manejo de datos y secretos |
| [ ] CJ-067 Condicional | 064, 066 | Revisar sesiones, límites de solicitudes, validación del servidor y trazabilidad de acciones administrativas. | Ejecutar pruebas defensivas en entorno propio de ensayo. Resolver hallazgos críticos y repetir la revisión. | Verificar controles del panel privado |

## 18 · Carrito, pedidos y reservas

Estas tareas requieren una decisión comercial adicional. Una consulta por WhatsApp no crea una reserva.

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-068 Condicional | 049, 061 | Decidir entre lista para consultar y carrito de compra. Definir unidades, variantes y qué significa confirmar. | Mostrar a la familia un pedido con dos talles del mismo diseño y revisar el texto final. | Especificar pedidos y consultas múltiples |
| [ ] CJ-069 Condicional | 062, 068 | Permitir agregar, modificar y quitar líneas. Revalidar el precio antes de confirmar. | Dos variantes se mantienen separadas. Al cambiar el precio, solicitar revisión antes de continuar. | Gestionar líneas y totales del carrito |
| [ ] CJ-070 Condicional | 063, 067, 069 | Definir estados de pedido, reserva temporal, vencimiento y cancelación. Registrar operaciones repetibles sin duplicar. | Simular dos confirmaciones, último artículo y expiración. Restituir disponibilidad exactamente una vez. | Controlar reservas y pedidos concurrentes |

## 19 · Cobros y entregas

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-071 Condicional | 068 | Acordar retiro en local, zonas, plazos, embalaje y restricciones del transportista para joyería. | Probar destino sin cobertura y retiro gratuito. Mostrar el costo antes de confirmar o señalar que falta cotizar. | Especificar opciones de entrega |
| [ ] CJ-072 Condicional | 069, 071 | Reel 1, 9–13 y 28–43 s. Mostrar total completo, dirección editable y errores junto al campo. | Cambiar destino, conservar datos correctos y recalcular. Desactivar extras no solicitados. | Revisar envío e importe final |
| [ ] CJ-073 Condicional | 070, 072 | Elegir proveedor y probar únicamente en su entorno de ensayo. Validar confirmación en servidor y evitar capturar datos de tarjeta. | Ensayar aprobado, pendiente, rechazo, cancelación y notificación duplicada. Una redirección sola no confirma el pago. | Ensayar pagos con confirmación verificable |
| [ ] CJ-074 Condicional | 073 | Acordar devoluciones, conciliación y respuesta a incidentes antes de habilitar cobros. | Simular devolución parcial y total con datos de prueba. Cuadrar pedido, proveedor y disponibilidad. | Documentar conciliación y devoluciones |

## 20 · Descubrimiento y presencia local

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-075 P1 | 010, 049 | Preparar títulos, descripción, horarios y contacto confirmados. Mantener la demo con noindex. | Comparar textos con datos validados por el local. Revisar resultado sin imágenes y vista social. | Preparar identidad pública de Colón Joyas |
| [ ] CJ-076 Condicional | 015, 075 | Definir enlaces estables por pieza y material, títulos y rutas canónicas. | Abrir directamente un producto, volver al catálogo y probar código retirado. Evitar enlaces que abran otra pieza. | Crear enlaces compartibles por joya |
| [ ] CJ-077 Condicional | 076 | Preparar sitemap y datos estructurados solo para contenido real verificable. | Excluir borradores, piezas de muestra y datos inventados. Verificar rutas públicas y tratamiento de retiradas. | Preparar indexación del catálogo real |

## 21 · Imágenes y velocidad

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-078 P1 | 001 | Medir tamaño de los archivos, tiempos de apertura y memoria de imágenes de ambas versiones. Documentar equipo y condiciones. | Registrar tres cargas comparables, separar primera visita y caché y guardar una referencia visual. | Medir el costo inicial de la demo |
| [ ] CJ-079 P1 | 078 | Comparar recortes actuales con fotos individuales optimizadas. Reservar dimensiones y cargar primero la portada. | Comparar peso, detalle del metal, ausencia de bordes vecinos y apertura sin red. No degradar las piezas ampliadas. | Optimizar fotografías del catálogo |
| [ ] CJ-080 P1 | 034, 078 | Revisar filtrado y renderizado con una colección ficticia mayor en un entorno aislado. | Medir escritura rápida y cambio de material. Retirar datos extra tras la prueba y confirmar las 33 piezas originales. | Reducir trabajo al filtrar la colección |

## 22 · Pruebas repetibles

| Estado y prioridad | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-081 P1 | 003, 020 | Separar casos de búsqueda, materiales y códigos de las pruebas visuales. Usar etiquetas accesibles o identificadores estables en lugar de posiciones frágiles. | Alterar el orden de las categorías en un ensayo. La prueba sigue seleccionando Cadenas. Verificar las 30 combinaciones en más de un ancho. | Robustecer las pruebas de catálogo |
| [ ] CJ-082 P1 | 003, 005 | Crear referencias visuales de portada, menú, categoría, ficha, favoritos vacíos y consulta. Registrar navegador y resolución. | Introducir un recorte temporal en una copia y comprobar que la comparación lo detecta. Aprobar referencias nuevas tras inspección humana. | Detectar regresiones visuales |
| [ ] CJ-083 P1 | 004, 016, 081 | Preparar un comando local que valide datos, empaquetado y recorrido. Conservar salida de fallo y evidencia útil. | Una prueba rota produce resultado fallido. Una ejecución correcta deja el repositorio limpio. | Agrupar la verificación local |
| [ ] CJ-084 Condicional | 083 | Si se autoriza, configurar integración continua para cambios futuros. Limitar permisos y excluir archivos privados. | Una rama de prueba falla con un caso roto y pasa con su corrección. La ejecución no despliega el sitio. | Automatizar las pruebas del repositorio |

## 23 · Publicación y dominio

| Estado | Después de | Trabajo | Cómo demostrarlo | Commit |
|---|---|---|---|---|
| [ ] CJ-085 Condicional | 049, 066, 075 | Elegir dominio, responsable, alojamiento y entorno de ensayo. Registrar costo y renovación antes de contratar. | Acordar acceso y recuperación. No comprar ni modificar DNS durante la planificación. | Definir alojamiento y responsabilidades |
| [ ] CJ-086 Condicional | 085 | Preparar una versión candidata con fotos autorizadas, contenido confirmado y sin piezas ficticias. Mantener separada la demo familiar. | Revisar la candidata en un entorno autorizado. Comparar listado de productos, recursos y destinos con el listado del local. | Separar la tienda real de la demostración |
| [ ] CJ-087 Condicional | 086, 083, 089 | Completar los veinte controles siguientes. Incluir revisión de seguridad si hay datos o panel. Ensayar reversión. | Adjuntar evidencia por control y explicar excepciones. Resolver bloqueos antes de pedir autorización. | Registrar la revisión previa al lanzamiento |
| [ ] CJ-088 Condicional | 087 | Publicar únicamente la versión autorizada y comprobar producción. Mantener disponible el retorno a la versión previa. | Revisar HTTPS, enlaces, consulta y recursos en móvil y escritorio. Ante un bloqueo, ejecutar la reversión acordada. | Registrar versión publicada y comprobaciones |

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

## Bitácora y traspaso

**16 de diciembre de 2026 · Base 6ea4d4e** — El verificador independiente ejecutó prueba.cjs sin conexión en Chrome. Ambos HTML pasaron a 320, 390, 768 y 1440 px con movimiento reducido. Las 30 combinaciones se ensayaron a 1440 px. A 390 px con movimiento normal comprobó apertura con Enter, duración configurada de 220 ms y retorno del foco con Escape. No se midieron cuadros por segundo ni se probó en un teléfono físico. Hallazgo reproducido en ambas copias, CJ-020. El script de base imprime excepciones sin convertirlas necesariamente en fallo, CJ-001.

**Orden sugerido para las primeras sesiones** — CJ-001 → CJ-002 → CJ-020 → CJ-003 → CJ-004 → CJ-005. Después, priorizar correcciones que impidan la prueba familiar, elegir una interacción por vez y volver a ejecutar el recorrido completo. Las tareas con dependencias satisfechas se pueden reordenar según los comentarios del local.

### Plantilla para cerrar cada tarea

- Fecha, identificador y objetivo acordado.
- Archivos y comportamiento modificado. Qué permanece igual.
- Pasos reproducibles, navegador, ancho, modo de movimiento y datos de ensayo.
- Resultado esperado y observado. Ruta a evidencia local sin información privada.
- Veredicto del verificador independiente, revisión ECC y revisión de seguridad si corresponde.
- Fallos corregidos, repetición de la prueba y pendientes con responsable.
- Próxima tarea habilitada, motivo y asunto del commit. Al finalizar, recordar /clear.
