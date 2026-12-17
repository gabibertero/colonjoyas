# Colón Joyas · Primera entrega de la tienda

La presentación a la familia tiene que demostrar una venta completa en un entorno privado. Un cliente arma un pedido desde el celular. Quien atiende el local lo encuentra en el panel, verifica el importe y prepara la entrega. Al reiniciar la aplicación, el pedido y el stock conservan su estado.

La tienda está planificada. El HTML disponible hoy es la demo de portfolio. Las instrucciones de esa versión están en [README.md](README.md). El orden de trabajo y las pruebas por tarea están en [TASK.MD](TASK.MD).

## Hitos

1. **Definir la operación** · CJ-049. Documentar quién carga productos, qué identifica una variante, cuándo se reserva una unidad y qué pasa al cancelar. Usar inventario de ensayo independiente del papel del local. Registrar qué reglas comerciales quedan por confirmar.
2. **Preparar el entorno** · CJ-050 a CJ-056. Usar Docker Desktop y Docker Compose desde el primer arranque local. La propuesta incluye Next.js, TypeScript, PostgreSQL y Prisma. Probar que una instalación limpia levanta con datos ficticios y que el catálogo sigue disponible después de reiniciar. Registrar en README los comandos reales una vez que existan.
3. **Operar el catálogo** · CJ-057 a CJ-067. Acceso privado por rol, alta y edición de piezas con fotos, códigos estables, variantes, precios, publicación, archivo y registro de movimientos. Un cliente solo ve piezas publicadas.
4. **Completar una compra** · CJ-068 a CJ-073 y CJ-097 a CJ-099. Carrito, entrega, total confirmado por el servidor, pedido persistente, pago de prueba y gestión en el panel. Mantener WhatsApp como contacto complementario. La integración propuesta es Mercado Pago en modo de prueba. Si aún faltan credenciales de ensayo, registrar la integración pendiente.
5. **Probar la experiencia** · CJ-100 y CJ-101. Revisar el recorrido completo con datos de ensayo, teclado, tacto, movimiento normal y reducido. Aplicar las cuatro guías Gavi y repetir los casos que fallen con el verificador independiente.
6. **Presentar y ajustar** · CJ-047 y CJ-048. Usar el guion de abajo y convertir las observaciones en tareas individuales.
7. **Preparar una salida comercial separada** · Sustituir el contenido ficticio, confirmar operatoria, revisar HTTPS, indexación, copias, recuperación y los 20 controles de publicación. Requerir autorización antes de publicar, conectar datos del local o habilitar cobros.

## Guion para la familia

Prepará dos sesiones separadas, una para el comprador y otra para administración. Usá una cuenta de prueba y una pieza fácil de reconocer. No incluyas contraseñas ni datos personales en las capturas. Dejá que cada persona encuentre las acciones sin indicarle qué botón tocar.

| Pedile a la persona que… | Qué debería poder comprobar |
|---|---|
| Cargue un anillo con foto, precio y dos talles, uno con una sola unidad. | El borrador es privado. Al publicarlo, aparece en el catálogo de la otra sesión. |
| Busque ese anillo desde el teléfono y guarde la pieza. | Puede volver desde favoritos y elegir el talle correcto. |
| Añada la última unidad al carrito, vuelva al catálogo y recargue. | La variante y la cantidad se conservan. Se entiende qué se va a pagar. |
| Elija retiro o una entrega de prueba y confirme el pedido. | El total incluye los cargos aplicables y hay una referencia de pedido visible. |
| Complete el pago en el entorno de ensayo. | El resultado corresponde a la confirmación del proveedor de prueba. No se mueve dinero real. |
| Busque el pedido en administración y lo marque listo para entregar. | Coinciden código, variante, importe, estado y disponibilidad. El historial registra el cambio. |
| Intente comprar otra vez la última unidad desde otra sesión. | El sistema impide la sobreventa y ofrece corregir el carrito. |
| Cancele un segundo pedido de prueba pendiente de pago. | Se libera la reserva una sola vez. El primer pedido sigue intacto. |

Al final, reiniciar los servicios sin eliminar volúmenes y repetir la consulta de pedidos. Comprobar por separado rechazo de pago, doble confirmación, pérdida de red durante el envío y recuperación sin duplicados.

## Registro de observaciones

| Versión y dispositivo | Tarea intentada | Qué esperaba | Qué pasó | Prioridad y tarea |
|---|---|---|---|---|
| | | | | |

Antes del uso comercial, acordar quién administra precios, qué sistema refleja el stock real, cómo se concilian las ventas del mostrador, quién recibe pedidos y qué entregas, cambios y devoluciones se ofrecen. Registrar cada decisión pendiente sin presentar una suposición de ensayo como política del negocio.
