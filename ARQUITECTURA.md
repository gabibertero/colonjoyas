# Colón Joyas · Arquitectura de la tienda

**CJ-050 · Decisión de diseño**. La primera entrega será una aplicación en `tienda/` con catálogo, panel y lógica de venta, más una base PostgreSQL. Docker Compose coordina ambos servicios en el Mac. CJ-051 usa temporalmente el puerto local 3151 para la ficha. CJ-052 implementa los puertos locales de Compose. La [guía técnica](docs/GUIA-TECNICA.md#docker-desde-cero-para-la-tienda) explica cómo arrancarlos.

El [guion de venta](PLAN.md) manda sobre la interfaz. El comprador prepara una consulta y el local confirma la disponibilidad. Solo entonces empieza la reserva. La tienda debe poder compilarse, probarse y recuperarse sin los HTML, scripts ni imágenes del portfolio. El contexto de construcción será exclusivamente `tienda/`. CJ-056 carga datos ficticios propios y CJ-053 comprueba la equivalencia del catálogo por separado.

## CJ-054 · Catálogo con inventario manual

Hoy se vende únicamente en el local físico. El personal verifica cada pieza en el mostrador. La web permite consultar. Los recorridos de pedido, pago y reserva de este documento corresponden exclusivamente a futuros ensayos privados. Cualquier automatización comercial requiere una nueva decisión del local.

El [modelo TypeScript](tienda/src/catalogo/modelo.ts) define los datos de ensayo. CJ-055 implementa las restricciones en PostgreSQL de pruebas. La [ficha Marea](tienda/src/catalogo/marea.ts) sigue siendo independiente del portfolio.

| Concepto | Identidad y reglas |
|---|---|
| Producto | Diseño con código permanente, nombre, una de las nueve categorías (Medallas y Cruces son subtipos de Dijes), unidad de venta (pieza, par o conjunto) y estado. Solo se muestran productos publicados. Borradores y archivados conservan sus códigos. |
| Variante | Pertenece a un producto. Código explícito y único en todo el catálogo, incluso frente a códigos de producto. Material (oro, plata o plata y oro), talle comercial opcional, precio en centavos de ARS y disponibilidad informada manualmente. El orden nunca define el código. |
| Selección | Por ahora un diseño admite una variante por combinación de material y talle, incluso cuando el talle es nulo. Antes de ofrecer largos o anchos distintos para la misma combinación, habrá que ampliar esa clave. El código sigue siendo la referencia del cliente. |
| Fotos | El orden del arreglo define portada y galería. Cada foto tiene una ruta local y texto alternativo. La galería de la variante reemplaza la general cuando existe. Para publicar se exige al menos una variante y una foto efectiva por variante. |
| Precio | Un entero no negativo representa centavos. Un valor nulo indica que hay que consultar el precio. Cero conserva su valor. Cambiar el precio no cambia el código. |

El catálogo no registra cantidades ni movimientos. El estado manual «desconocida» y el último dato «disponible» se muestran como «Disponibilidad a confirmar». «Agotada» se muestra como «Agotado». «Por encargo» identifica una consulta de fabricación sin stock asociado. Las alianzas pueden cotizarse como par sin asignar talles personales al catálogo. La publicación de una pieza y su disponibilidad son independientes.

La ficha actual ofrece solo plata y dos talles. «No sé mi talle» consulta el código del diseño. Al elegir un talle se usa el código explícito de la variante. Los casos de tres materiales y de alianzas se comprueban en [pruebas del modelo](tienda/tests/catalogo.spec.ts). La carga de las 33 variantes se implementó en CJ-056. La interfaz de catálogo sigue pendiente.

## CJ-055 · Persistencia del catálogo

El [esquema Prisma](tienda/prisma/schema.prisma) se versiona junto al [SQL de migraciones](tienda/prisma/migrations/). La primera migración define la estructura. La segunda carga los valores permitidos de clasificación. El paquete en `tienda/prisma/` fija Prisma 7.10.1 y fuerza Effect 3.22.6 para evitar la alerta de la versión transitiva anterior. El contenedor de migraciones se conecta solo a la red interna y termina al completar el comando. El alta local de la cuenta usa el administrador dentro de PostgreSQL. Prisma opera con el propietario del esquema, sin permisos de superusuario. La tercera migración crea la vista PiezaPublica con una fila por variante publicada y su primera foto propia o del diseño. El rol cj_lector tiene acceso de lectura a esa vista. [lectura.prisma](tienda/lectura.prisma) describe su proyección para el cliente de consulta. Generar migraciones únicamente con el esquema de tienda/prisma. [El servidor](tienda/src/catalogo/lectura.ts) agrega el alias histórico solo para las piezas devueltas. Mantener [alias.json](tienda/src/catalogo/alias.json) sincronizado con la muestra mediante [la prueba externa](equivalencia.cjs).

- **Identidad**. Registrar primero cada código con su clase en Referencia. Las claves externas compuestas y las restricciones de clase impiden compartirlo entre Producto y Variante. Para CJ-056 conservar las referencias comerciales de [CODIGOS.md](CODIGOS.md) en las variantes y asignar identificadores distintos a sus diseños.
- **Clasificación**. Producto incorpora descripción, categoría y subtipo opcional. Una clave compuesta restringe Medallas y Cruces a Dijes. La categoría, el material y el subtipo se validan contra las tablas de referencia.
- **Oferta manual**. La combinación de producto, material y talle es única incluso sin talle. El precio opcional se expresa en centavos enteros y se limita al rango entero seguro del modelo TypeScript. No hay saldos, reservas ni automatismos de venta.
- **Publicación**. Cada imagen ordenada pertenece a un producto o a una variante. Un control diferido bloquea el producto y valida al confirmar la transacción que cada ficha publicada conserve variantes y fotos propias o heredadas. Crear el conjunto en una transacción o publicar al final. Los controles SQL, los disparadores y el índice con `NULLS NOT DISTINCT` deben conservarse al revisar futuras migraciones.

[Pruebas y recuperación](docs/GUIA-TECNICA.md#crear-las-tablas-de-prueba--cj-055). El ensayo opera sobre PostgreSQL 17 real en bases privadas de pruebas. El esquema del catálogo no requiere acceso a los HTML.

## CJ-056 · Datos de muestra locales

La [muestra](tienda/muestra/piezas.json) identifica cada diseño con un código DEM independiente de su posición. Las variantes conservan los códigos comerciales. Los alias históricos se guardan en el archivo para contrastar las equivalencias, sin modificar el esquema de PostgreSQL. Las fotos se extrajeron de los recortes originales y se empaquetaron por separado en `tienda/muestra/fotos/`. Compose las monta en modo de solo lectura. La muestra queda fuera de las imágenes Docker de aplicación y migraciones. Este Compose es exclusivamente local.

[El importador](tienda/muestra/importar.mjs) comprueba el destino, el volumen, los códigos y la integridad de las imágenes antes de enviar los datos por entrada estándar al contenedor verificado. [La transacción SQL](tienda/muestra/importar.sql) usa la cuenta de migración restringida y bloquea escrituras concurrentes durante la comparación. Solo inserta si no existe ninguna de las referencias de muestra. Las repeticiones deben coincidir con las filas existentes. Un fallo revierte todo el lote y conserva los registros ajenos. Para repetir el ensayo ver la [guía de carga](docs/GUIA-TECNICA.md#importar-las-joyas-de-ensayo--cj-056).

## Recorrido y límites de acceso

```text
Comprador ── catálogo, carrito y consulta ─┐
Personal ─── panel privado ───────────────┤
                                          ▼
                          app · Next.js y TypeScript
                          ├─ Vista previa de WhatsApp en el navegador
                          └─ Servidor · sesión, permisos y validación
                             ├─ Catálogo y ventas ─ Prisma ─ db:5432 ─ pgdata
                             ├─ Imágenes ─ media (originales y derivados)
                             └─ Verificación del pago de ensayo (CJ-073)
```

Los dos recorridos usan la misma aplicación. Esto permite mantener una sola regla de disponibilidad y confirmar pedido y reserva en una transacción. Separar módulos por catálogo, inventario, pedidos, pagos y medios permitirá probar cada uno sin duplicar servidores.

| Elección | Motivo y límite |
|---|---|
| Next.js | Permite servir fichas y panel desde el mismo proyecto. El servidor entrega al cliente solo los campos autorizados. Evitar cachés compartidas en pedidos, administración y disponibilidad. |
| TypeScript estricto | Distingue variantes, importes y estados durante el desarrollo. Validar también en ejecución los datos de formularios, archivos y proveedores. |
| Prisma | Centraliza consultas tipadas y migraciones revisables. Para bloqueos por fila, admitir SQL parametrizado dentro de la misma transacción. Probar contra PostgreSQL real. |
| PostgreSQL | Permite coordinar ventas simultáneas con restricciones y bloqueos. Requiere mantener el servicio y ensayar la restauración de sus datos. |

### Quién puede hacer qué

- **Comprador**. Lee piezas publicadas y prepara la consulta. En el ensayo, el mensaje queda en pantalla sin envío. La apertura real requiere CJ-039. Para leer un pedido, el servidor debe comprobar la vinculación con el comprador. Conocer la referencia sola es insuficiente. Hasta implementar esa vinculación, denegar la consulta privada.
- **Vendedor**. Con sesión vigente y permiso explícito puede confirmar disponibilidad, cancelar antes del pago y registrar preparación y entrega. **Administración** gestiona catálogo y publicación. Denegar cualquier acción sin permiso, incluso si se invoca directamente. Verificar rol, recurso y estado en el servidor en cada lectura y cambio. Proteger operaciones de escritura contra solicitudes desde otros sitios. CJ-064 definirá autenticación y sesiones.
- **Servidor**. Recalcula importes exactos en centavos de ARS y comprueba cantidades positivas, códigos y precios vigentes. Solo acepta confirmaciones verificadas del proveedor de ensayo para el pedido, importe y moneda esperados. Nunca guardar datos de tarjeta. Sin integración verificada, dejar el pago pendiente. En pruebas aisladas usar eventos ficticios identificados como tales.
- **Base y medios**. La cuenta de ejecución solo lee y modifica los datos necesarios. Usar otra cuenta para cambios de esquema. Guardar los secretos por entorno fuera de Git, imágenes, navegador y registros. El historial conserva operación, fecha, responsable y resultado, sin mensajes privados ni credenciales.

Referencia de diseño para los [controles de acceso de Next.js](https://nextjs.org/docs/app/guides/authentication).

## Cuentas opcionales y carrito · diseño pendiente de implementación

El invitado puede consultar y comprar sin registrarse. Conservar el carrito y favoritos en el dispositivo. Ofrecer iniciar sesión para sincronizarlos entre dispositivos. Antes de combinar selecciones, mostrar diferencias de cantidades y pedir confirmación. Revalidar variantes, disponibilidad y precios en el servidor. Al salir, limpiar del dispositivo el estado de la cuenta sin borrar el carrito remoto. Guardar una selección nunca reserva stock.

**Sin medidas en el perfil**. El carrito puede identificar una variante comercial por su código. Las medidas del cuerpo introducidas en la guía solo se usan en memoria para preparar una consulta voluntaria. Excluirlas de cuentas, favoritos, almacenamiento local, analítica, CRM y campañas. Distinguir las especificaciones de fabricación que el taller confirme para un pedido concreto.

Para clientes, prever Google y correo verificado con una solución mantenida. Si se usan contraseñas propias, aplicar Argon2id. Prever recuperación, límites de intentos, sesiones revocables, cierre global y segundo factor opcional. En producción, exigir HTTPS y cookies de sesión HttpOnly, Secure y SameSite adecuadas al flujo. Renovar la sesión al autenticar y comprobar la propiedad del carrito en cada operación. No vincular historiales solo por coincidencia de correo o teléfono.

Al final del recorrido funcional, habilitar el panel con una cuenta administrativa exclusiva de prueba, sin clave predeterminada, con permisos mínimos y segundo factor obligatorio. Separar el registro de clientes de la asignación de roles. El alta de cuenta no suscribe a campañas. Registrar la opción voluntaria de marketing y permitir su baja también a invitados.

## Entornos y puertos

| Entorno | Entrada prevista | Datos y aislamiento |
|---|---|---|
| Desarrollo · proyecto Compose `colon-dev` | `127.0.0.1:3000` → `app:3000` | Red propia y volúmenes persistentes del proyecto. Datos ficticios. |
| Pruebas · proyecto `colon-test` | `127.0.0.1:3100` → `app:3000` | Red, credenciales, base y volúmenes independientes. Conservarlos durante las pruebas de reinicio. Para ejecuciones paralelas asignar nombre y puerto únicos. |
| Producción futura | HTTPS en 443 mediante entrada gestionada | Infraestructura y secretos independientes. Sin datos de ejemplo ni montajes del Mac. Alojamiento por decidir en CJ-085. Publicación sujeta a CJ-087 y CJ-088. |

En cada proyecto, la aplicación puede alcanzar PostgreSQL por `db:5432` en una red privada. Omitir la publicación del puerto de la base. Dejar que Compose asigne los nombres de redes y volúmenes por proyecto, sin recursos externos compartidos. Antes de importar, migrar o limpiar, comprobar el entorno y el destino efectivo. Si hay dudas, detener la operación. Bloquear cargas de muestra fuera de desarrollo y pruebas.

Si el puerto está ocupado, cambiar solo el puerto local de la aplicación. Mantener la dirección de bucle local. Esta configuración permite ensayar desde el Mac. Para usar un teléfono físico se necesitará un acceso privado autorizado aparte. Consultar [redes de Compose](https://docs.docker.com/compose/how-tos/networking/) y [publicación de puertos](https://docs.docker.com/engine/network/port-publishing/).

### Estado local de CJ-052

[Compose](tienda/compose.yaml) arranca la ficha con su propia imagen y espera la disponibilidad de PostgreSQL 17. La red interna `datos` comunica ambos contenedores. Solo la aplicación tiene además acceso a la red predeterminada del proyecto. Las comprobaciones verifican la respuesta HTTP y la aceptación de conexiones de PostgreSQL por separado. La ficha todavía no consulta la base. Solo el contenedor de PostgreSQL recibe la contraseña inicial mediante un secreto de Compose. Antes de conectar el catálogo, crear permisos de ejecución separados del administrador de base. Las migraciones, la comprobación de esquema y los medios persistentes son posteriores.

## Cómo evitar una doble venta

1. El vendedor contrasta la planilla manual, las reservas y la pieza física. Si discrepan, pausa la operación. Aparta la pieza también en mostrador. El panel conserva un identificador único antes del primer intento.
2. Al confirmar, el servidor comprueba permisos y reconoce reintentos mediante una clave única persistente asociada al vendedor y a la operación. Una repetición idéntica recupera el resultado. Rechazar cambios de contenido con la misma clave. Ante una colisión concurrente, recuperar el resultado confirmado tras cerrar la transacción fallida.
3. En una transacción, bloquear las variantes en orden estable de código, procesar reservas vencidas y volver a calcular disponibilidad y total. Si falta una unidad o cambia el precio, rechazar el pedido completo y pedir revisión. Si todo coincide, guardar juntos pedido, líneas con precio acordado, reserva, identificador e historial. Evitar llamadas externas mientras haya bloqueos.
4. Usar el reloj de la base tras adquirir los bloqueos. Guardar instantes en UTC y mostrar hora de Córdoba. Vencimiento = confirmación del local + 24 horas corridas. Los encargos de alianzas usan el presupuesto aceptado y el mismo plazo de pago, sin reservar piezas terminadas.
5. Pago, cancelación y vencimiento deben serializarse sobre las mismas variantes y pedido, siempre en el mismo orden. Procesar cada evento del proveedor una vez. Solo una reserva activa puede consumirse o liberarse. El pago verificado antes del límite descuenta existencias y cierra la reserva. Cancelar o vencer solo libera. Si el pedido ya se canceló, incluso antes del límite, o si se alcanzó el vencimiento, la aprobación pasa a revisión sin tocar el stock ni otra reserva.
6. Revisar vencimientos al arrancar en operación normal, periódicamente y antes de decidir disponibilidad. El panel señala los cambios que el vendedor debe conciliar en la planilla. Si se pierde la respuesta, recuperar el resultado por identificador antes de modificar el apartado físico. La transacción digital no controla las ventas anotadas exclusivamente en papel.

Referencia sobre [bloqueos de PostgreSQL](https://www.postgresql.org/docs/current/explicit-locking.html).

## Persistencia, cambios y recuperación

- **Base**. El volumen `pgdata` guarda catálogo, variantes, movimientos, pedidos, reservas, eventos e historial. CJ-054 y CJ-055 definen el catálogo. Pedidos, reservas y pagos quedan para fases posteriores. La aplicación espera a que la base acepte conexiones y el esquema sea compatible. Si falla, suspender escrituras y mostrar una salida recuperable. Conservar la referencia para reintentar.
- **Fotos**. El volumen `media` queda fuera del directorio web. Guardar en la base referencias estables. Validar originales privados y generar versiones sin metadatos sensibles. Servir al público solo derivados de productos publicados. Conservar la versión anterior hasta confirmar el reemplazo. CJ-059 y CJ-065 cubrirán carga y acceso.
- **Migraciones**. El SQL inicial se generó con `prisma migrate diff --from-empty --to-schema schema.prisma --script` y se amplió con controles de PostgreSQL. Para futuras versiones, generar diferencias contra el esquema anterior en un entorno descartable, revisar el SQL y versionarlo en `tienda/prisma/migrations/`. Verificar en una base vacía y otra con datos de ensayo. Aplicar las migraciones aprobadas una vez por entorno mediante `prisma migrate deploy` antes de habilitar la nueva versión. Separar la carga de muestras. Ver [flujo de Prisma Migrate](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production).
- **Reinicio**. Recrear contenedores preservando los volúmenes. Si falta información, verificar primero proyecto, montajes y versión. Evitar inicializar encima de datos desconocidos. Los volúmenes por sí solos no cubren pérdida del disco.

### Si hay que restaurar

1. Pausar escrituras y procesos que cambien datos. Para cada copia coherente, registrar versión del código y migración, generar un volcado de PostgreSQL en formato personalizado con `pg_dump` y copiar los medios durante la misma pausa. Conservar manifiesto y sumas de comprobación, cifrados junto con la copia y fuera del equipo. Restringir el acceso.
2. Ante un fallo, preservar el estado afectado y revisar el último cambio. Si el esquema sigue siendo compatible, volver a la versión anterior. Si una migración quedó a medias, detener los despliegues y determinar qué se aplicó antes de corregir o restaurar.
3. Restaurar una copia verificada en un proyecto aislado con base vacía, roles preparados y volúmenes nuevos. Usar `pg_restore`, recuperar los medios correspondientes y arrancar la versión compatible en modo de restauración, sin tráfico de clientes, salidas externas ni procesos automáticos de vencimiento. Comparar códigos, cantidades, imágenes y pedidos con el manifiesto. Solo si todo coincide, procesar vencimientos y conciliar pagos y movimientos posteriores a la copia antes de reactivar los procesos y reabrir.
4. Si falla una comparación, conservar ambos conjuntos y mantener suspendidas las ventas. Registrar tiempo de recuperación y datos que falten. CJ-089 fijará responsables, frecuencia, retención y tolerancia a pérdidas antes de una salida comercial. Ver [copias lógicas de PostgreSQL](https://www.postgresql.org/docs/current/backup-dump.html).

## Prueba de escritorio reproducible

Usar los datos ficticios de [CJ-049](PLAN.md). Reiniciar cada caso con una unidad de AN-01-16 y dos de AN-01-18. Seguir el diagrama y anotar qué operación puede escribir.

| Caso | Resultado esperado |
|---|---|
| Abrir y cerrar la consulta, luego presupuestar dos alianzas | Sin envío ni reserva de piezas. Ambos talles conservan sus unidades. |
| Dos vendedores confirman la última unidad para distintos compradores | Un pedido pendiente, una reserva y cero disponibles en ese talle. El otro vendedor revisa la selección. El talle 18 conserva dos unidades. |
| Cortar la respuesta y repetir el mismo intento | Recuperar el pedido original con igual vencimiento. Cambiar la cantidad con la misma clave debe fallar. |
| Confirmar el 17/12 a las 16:30 y verificar el pago el 18/12 a las 16:30 | La reserva vence, el pago queda en revisión y la unidad vuelve a estar disponible una sola vez. Repetir con cancelación a las 17:00 del primer día y pago a las 17:05. El resultado de stock y revisión debe coincidir. |
| Intentar ver un pedido ajeno o acceder a una foto de borrador | El servidor deniega ambas lecturas sin exponer datos. |
| Recrear pruebas y luego restaurar con una imagen faltante | Desarrollo sigue intacto. La comparación impide reabrir hasta recuperar la imagen y validar el conjunto. Una reserva que venció durante la interrupción se compara en su estado original y se libera después de validar. |

La implementación y los ensayos reales se distribuyen según [TASK.MD](TASK.MD). CJ-051 inicia la aplicación, CJ-052 prueba Compose y persistencia, CJ-100 automatiza la venta. Esta decisión documental no acredita que esos servicios estén funcionando.
