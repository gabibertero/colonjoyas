# Colón Joyas · Primera entrega de la tienda

**Operación actual** · Las ventas se concretan únicamente en el local físico. El stock se lleva a mano. La página sirve para consultas. Las reservas, cobros y cantidades de los ejemplos siguientes pertenecen al ensayo privado.

La presentación a la familia tiene que demostrar una venta completa en un entorno privado. El cliente prepara una consulta por WhatsApp desde el celular. Quien atiende el local comprueba las existencias manualmente, registra la reserva en el panel y prepara la entrega tras verificar el pago. Al reiniciar la aplicación, el pedido y el stock conservan su estado.

El catálogo, la ficha Marea y su carrito están disponibles para ensayos locales. El recorrido completo de pedido y pago de prueba sigue pendiente. El HTML disponible hoy es la demo de portfolio. Las instrucciones del HTML están en la [guía técnica](docs/GUIA-TECNICA.md#abrir-la-demo-de-portfolio). El orden de trabajo y las pruebas por tarea están en [TASK.MD](TASK.MD).

## Hitos

1. **Definir la operación** · CJ-049. Documentar quién carga productos, qué identifica una variante, cuándo se reserva una unidad y qué pasa al cancelar. Usar inventario de ensayo independiente del papel del local. Registrar qué reglas comerciales quedan por confirmar.
2. **Preparar el entorno** · CJ-050 a CJ-056. Usar Docker Desktop y Docker Compose desde el primer arranque local. La propuesta incluye Next.js, TypeScript, PostgreSQL y Prisma. Probar que una instalación limpia levanta con datos ficticios y que el catálogo sigue disponible después de reiniciar. Registrar en README los comandos reales una vez que existan.
3. **Operar el catálogo** · CJ-057 a CJ-067. Acceso privado por rol, alta y edición de piezas con fotos, códigos estables, variantes, precios, publicación, archivo y registro de movimientos. Un cliente solo ve piezas publicadas.
4. **Completar una compra** · CJ-068 a CJ-073 y CJ-097 a CJ-099. Carrito, entrega, total confirmado por el servidor, pedido persistente, pago de prueba y gestión en el panel. WhatsApp se usa para consultas. En el ensayo se usa una vista previa sin envío. La integración propuesta es Mercado Pago en modo de prueba. Si aún faltan credenciales de ensayo, registrar la integración pendiente.
5. **Probar la experiencia** · CJ-100 y CJ-101. Revisar el recorrido completo con datos de ensayo, teclado, tacto, movimiento normal y reducido. Aplicar las cuatro guías Gavi y repetir los casos que fallen con el verificador independiente.
6. **Presentar y ajustar** · CJ-047 y CJ-048. Usar el guion de abajo y convertir las observaciones en tareas individuales.
7. **Preparar una salida comercial separada** · Sustituir el contenido ficticio, confirmar operatoria, revisar HTTPS, indexación, copias, recuperación y los 20 controles de publicación. Requerir autorización antes de publicar, conectar datos del local o habilitar cobros.

## CJ-049 · Venta asistida por WhatsApp

### Piezas disponibles

1. **Administración** carga un anillo ficticio de plata AN-01 a ARS 50.000 por unidad. Cada variante tiene un código estable asociado al modelo, material y talle. AN-01-16 tiene una unidad y AN-01-18 tiene dos. Solo se muestran piezas publicadas, con disponibilidad a confirmar. El inventario de ensayo queda separado del registro manual del local.
2. **Cliente** elige variante, cantidad y retiro gratuito de prueba. El carrito prepara «Consultar por WhatsApp» con esos datos y el importe estimado. Puede corregir la selección. Consultar o abrir el chat no aparta mercadería.
3. **Vendedor** coteja el registro manual, las reservas vigentes y la pieza física. Si hay diferencias, detiene la operación y concilia. Acuerda el total con el cliente, separa la pieza y registra la reserva también en el control manual para evitar venderla en mostrador. En el ensayo se usa una planilla ficticia. Antes del primer intento, el panel guarda un identificador de operación. Si se pierde la respuesta, el vendedor consulta el resultado con ese identificador antes de repetir o deshacer el apartado manual.
4. **Confirmación del local**. El panel revalida precio y disponibilidad y guarda juntos pedido y reserva. Si cambió el precio, se vuelve a acordar. El vendedor comunica por WhatsApp la referencia, el total y el vencimiento. Las **24 horas corridas para pagar** empiezan cuando el local registra la confirmación. Se muestra fecha y hora de Córdoba, Argentina. Recargar, reenviar o reintentar no extiende el plazo.
5. **Pago y entrega**. En el ensayo, el servidor verifica el resultado del proveedor de prueba. Una captura o el regreso al sitio son insuficientes. El vendedor puede pasar un pedido pagado a preparación, listo y finalmente entregado. Cada cambio deja fecha y responsable. El cliente solo puede consultar su propio pedido.

### Reglas y ejemplos de aceptación

Disponibles = existencias − reservas activas, por variante. En cada caso empezar de nuevo con AN-01-16 en **1 / 0 / 1** (existencias / reservadas / disponibles). AN-01-18 conserva **2 / 0 / 2**. Contrastar el panel y la planilla tras cada movimiento. Solo el vendedor autorizado registra cambios manuales.

| Caso | Resultado esperado |
|---|---|
| A y B consultan por la última unidad. El local confirma A el 17/12 a las 16:30. | Ambas consultas dejan 1 / 0 / 1. Solo una confirmación puede ganar, incluso en simultáneo. A queda pendiente de pago con 1 / 1 / 0 hasta el 18/12 a las 16:30. B puede elegir otra variante o esperar. |
| Se corta la red al confirmar A. Se repite la misma operación. | El mismo identificador recupera la referencia de un único pedido con el vencimiento original y 1 / 1 / 0. |
| Con reserva activa, el pago queda pendiente o se rechaza. Luego se aprueba dentro del plazo. | Puede reintentar mientras siga vigente. La aprobación consume la reserva y deja 0 / 0 / 0. Repetirla, entregar o reiniciar no vuelve a descontar. |
| El vendedor cancela antes del pago o se alcanza el instante de vencimiento sin aprobación verificada. | Pedido cancelado o vencido. Liberar una vez a 1 / 0 / 1 y actualizar la planilla. Al reiniciar, procesar vencimientos antes de asignar unidades. B necesita una nueva confirmación. |
| Llega una aprobación tras el cierre, incluso si B ya reservó. | Registrar el pago para revisión manual, sin reabrir el pedido ni tocar el stock de B. A partir del vencimiento exacto prevalece el vencimiento. Una devolución posterior al pago se concilia por separado. |

### Alianzas por encargo

La acción es «Solicitar presupuesto». Confirmar modelo, material, ancho y medida de cada dedo para ese encargo. No crear un historial de medidas del cliente. El taller confirma talles, precio y plazo antes de solicitar el pago. Por ejemplo, un par encargado no altera AN-01-16 ni AN-01-18. Para el ensayo, al confirmar el presupuesto aceptado, dar 24 horas para pagar sin reservar piezas terminadas. Si vence, revisar el presupuesto antes de seguir. Tras verificar el pago y los talles, pasar a fabricación, listo y entregado.

**Pendiente de la familia** · Confirmar cómo verificar transferencias, quién concilia el registro manual con el panel y cómo resolver pagos tardíos. Acordar señas, plazos y condiciones de los encargos. Los importes, el retiro gratuito y el pago completo del encargo son ejemplos de ensayo.

### Guía de medidas prevista · CJ-106 a CJ-108

Desde el menú y junto al selector de cada ficha, ofrecer instrucciones ilustradas con texto. Al volver, conservar pieza, selección y foco. Permitir consultar aun sin conocer el talle.

- **Anillos y alianzas**. Preferí un anillo circular que te quede cómodo en el mismo dedo y mano. Medí en milímetros la abertura por el centro, de borde interno a borde interno, sin incluir el metal. Si no tenés anillo, rodeá la base del dedo con una tira de papel de 5 mm de ancho sin apretar. Comprobá que pase el nudillo, marcá el cruce y medí la tira extendida hasta la marca. Ese valor es el contorno. Repetí la medición con la mano templada. Si los resultados difieren o la alianza es ancha, consultá al taller.
- **Cadenas y collares**. Abrí la cadena y extendela sin estirar. Medí el largo en centímetros de punta a punta con el cierre incluido. Anotá el extensor por separado. Para estimar la caída, probá un cordón del largo elegido. La ilustración de 35, 40, 45, 50, 55, 60 y 70 cm será orientativa. [Referencia de medición](https://www.miamada.com/guias/como-elegir-largo-collar/).
- **Pulseras**. Medí el contorno de la muñeca en centímetros con cinta flexible sin ajustar y elegí cómo te gusta llevarla, ceñida, normal u holgada. Para una esclava rígida cerrada, medí también la parte más ancha de la mano con el pulgar recogido o el diámetro interior de una esclava circular que te pase bien. Indicá qué mediste.

**Talles argentinos** · [Joyería Cristian](https://www.joyascris.com.ar/talles), [MG Joyas](https://mgjoyas.com.ar/medidor-de-anillos/) y [Dulce María](https://www.dulcemariajoyeria.com.ar/talles/) coinciden en este ejemplo redondeado. El talle 16 corresponde a 17,8 mm de diámetro interno o 56 mm de contorno. MG advierte que las tablas varían entre joyerías. Validar las equivalencias con el anillero de Colón Joyas antes de habilitar la calculadora. Mostrar método, valor y unidad en la consulta si el cliente lo elige. Descartar la medición al salir de la guía o consulta, sin guardarla en el perfil. Entre talles o fuera de tabla, pedir confirmación sin redondear automáticamente.

Ejemplo de consulta editable para una alianza · «Me interesa este modelo. Medí el contorno del dedo con papel y me dio 56 mm. ¿Me confirman el talle y el presupuesto?».

## CJ-061 · Precios de ensayo

- Cada código de variante tiene su propio precio. El ensayo usa pesos argentinos (ARS) y presenta importes con formato argentino, por ejemplo ARS 50.000,25. El servidor usa centavos enteros exactos. Rechazar importes negativos o con más de dos decimales en el alta. Multiplicar el importe unitario por la cantidad y sumar en centavos. Si un cálculo futuro produce fracciones de centavo, redondear una sola vez al centavo más cercano, con los medios centavos hacia arriba.
- El precio actual rige desde su publicación hasta que se lo reemplaza o retira. Un importe ausente muestra «Consultar precio» y permite consultar la variante por WhatsApp, sin incorporarla al subtotal ni confirmar un pedido con esa línea. Un cero explícito muestra ARS 0,00 y aporta cero al subtotal del ensayo. Las alianzas por encargo mantienen «Solicitar presupuesto».
- El importe del carrito es estimado. Al recargar y antes de confirmar, consultar el precio vigente en servidor por código de variante. Si cambia el valor, conservar variante y cantidad, mostrar el total actualizado y volver a acordarlo. Si se retira el precio o aparece una moneda distinta de ARS, bloquear la confirmación hasta resolverlo. Ante un fallo de consulta, conservar la selección, permitir reintentar y bloquear la confirmación hasta revalidar.
- En la misma operación que confirma el pedido, revalidar el precio vigente y guardar el importe y la moneda acordados. Las actualizaciones de catálogo posteriores no recalculan ese pedido. El plazo de pago sigue la regla de 24 horas de CJ-049.

| Caso de escritorio | Resultado esperado |
|---|---|
| AN-01-16 sin precio y AN-01-18 con precio explícito de cero. | La primera variante muestra «Consultar precio» y queda fuera del subtotal. La segunda muestra ARS 0,00 y aporta cero. |
| Dos AN-01-18 pasan de ARS 50.000,00 a ARS 50.000,25 mientras están en el carrito. | El total estimado pasa de ARS 100.000,00 a ARS 100.000,50. Se conserva la selección y se vuelve a acordar. Si ya había un pedido por ARS 100.000,00, conserva su importe. |
| La revalidación devuelve USD o falla. | Se conserva la selección y se bloquea la confirmación. Tras recuperar la conexión y corregir la moneda si corresponde, se revalida el precio vigente en ARS. |

**Pendiente del local** · Validar moneda, vigencia de presupuestos, criterio de redondeo y cuándo publicar importes o pedir consulta para la operación comercial.

## CJ-068 · Carrito de ensayo

- **Selección persistente del invitado.** Guardar en el dispositivo solo el código estable de cada variante y su cantidad entera positiva. Dos talles del mismo modelo son dos líneas; agregar el mismo código suma unidades a esa línea. Permitir corregir cantidades o quitar líneas. Al recargar en el mismo navegador, recuperar la selección y revalidarla en el servidor antes de habilitar la confirmación. No guardar medidas, datos personales ni precios como fuente de verdad. La sincronización entre dispositivos queda fuera de esta tarea.
- **Precio vigente.** Aplicar CJ-061 por variante. El servidor calcula el subtotal en centavos de ARS; el total mostrado en el carrito es estimado. Si cambia un importe, señalar la línea, mostrar el subtotal actualizado, conservar las cantidades y pedir una nueva aceptación explícita. Si falta precio, la moneda es inválida o la revalidación no responde, no continuar con la confirmación; conservar las líneas y permitir corregir o reintentar según el caso.
- **Talle agotado.** Si el servidor informa que no alcanza la disponibilidad de ensayo, mantener la línea y su cantidad visibles, marcar el problema y bloquear la confirmación de esa selección. No reducir unidades, cambiar de talle ni quitar la línea automáticamente. El comprador puede quitarla, reducir la cantidad si quedan unidades o elegir otra variante y revisar el nuevo total.
- **Consulta y confirmación son distintas.** La vista previa editable de WhatsApp puede usarse para consultar precio o disponibilidad, sin enviar ni reservar en el ensayo. El carrito no crea un pedido ni aparta stock. Solo el local, tras cotejar el stock manual, puede confirmar; en ese momento el servidor revalida precio y disponibilidad y se aplican las reglas de reserva por 24 horas de CJ-049. Las alianzas por encargo siguen el recorrido de presupuesto.

### Casos de escritorio de CJ-068

Cada caso comienza con una unidad AN-01-16 y dos AN-01-18 en el carrito, a ARS 50.000,00 por unidad, salvo el cambio indicado.

| Paso | Resultado esperado |
|---|---|
| Agregar AN-01-16 una vez y AN-01-18 dos veces; recargar con ambos talles disponibles. | Dos líneas con cantidades 1 y 2; subtotal revalidado de ARS 150.000,00, sin pedido ni reserva. |
| El precio de AN-01-18 pasa a ARS 50.000,25 antes de confirmar. | Mismas líneas y cantidades; subtotal de ARS 150.000,50. El acuerdo anterior no permite continuar: se debe revisar y aceptar el nuevo importe. |
| AN-01-16 se agota antes de confirmar. | Sigue a la vista con cantidad 1 y aviso de agotado. No se confirma ni se sustituye por AN-01-18. Al quitar la línea agotada y revalidar quedan dos AN-01-18, subtotal ARS 100.000,00. |
| Falla la revalidación y después se recupera la conexión. | La selección permanece y la confirmación queda bloqueada mientras no hay respuesta válida. Reintentar consulta nuevamente precio y disponibilidad, sin reservar. |

## Guion para la familia

Prepará tres sesiones separadas, dos para compradores y una para administración. Usá una cuenta de prueba y una pieza fácil de reconocer. No incluyas contraseñas ni datos personales en las capturas. Dejá que cada persona encuentre las acciones sin indicarle qué botón tocar.

| Pedile a la persona que… | Qué debería poder comprobar |
|---|---|
| Cargue un anillo con foto, precio y dos talles, uno con una sola unidad. | El borrador es privado. Al publicarlo, aparece en el catálogo de la otra sesión. |
| Busque ese anillo desde el teléfono y guarde la pieza. | Puede volver desde favoritos y elegir el talle correcto. |
| Añada la última unidad al carrito, vuelva al catálogo y recargue. | La variante y la cantidad se conservan. Se entiende qué se va a pagar. |
| Elija retiro y revise la consulta de WhatsApp sin enviarla. | El código y el total coinciden. La consulta no reserva. |
| Compruebe la planilla, confirme desde el panel y simule avisar al cliente. | Quedan registrados referencia, total, reserva y vencimiento a 24 horas. |
| Complete el pago en el entorno de ensayo. | El resultado corresponde a la confirmación del proveedor de prueba. No se mueve dinero real. |
| Busque el pedido en administración y lo marque listo y registre la entrega. | Coinciden código, variante, importe, estado y disponibilidad. El historial registra el cambio. |
| Intente comprar otra vez la última unidad desde otra sesión. | El sistema impide la sobreventa y ofrece corregir el carrito. |
| Cancele un segundo pedido pendiente de pago del otro talle. | Se libera la reserva una sola vez. El primer pedido sigue intacto. |

Probar también el presupuesto de un par de alianzas sin descontar piezas del catálogo. Al final, reiniciar los servicios sin eliminar volúmenes y repetir la consulta de pedidos. Comprobar por separado rechazo de pago, doble confirmación, pérdida de red durante el envío y recuperación sin duplicados.

## Registro de observaciones

| Versión y dispositivo | Tarea intentada | Qué esperaba | Qué pasó | Prioridad y tarea |
|---|---|---|---|---|
| | | | | |

Antes del uso comercial, acordar quién administra precios, qué sistema refleja el stock real, cómo se concilian las ventas del mostrador, quién recibe pedidos y qué entregas, cambios y devoluciones se ofrecen. Registrar cada decisión pendiente sin presentar una suposición de ensayo como política del negocio.
