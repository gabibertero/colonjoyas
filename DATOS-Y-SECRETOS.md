# Colón Joyas · Manejo de datos y secretos

**CJ-066 · Alcance:** política de ensayo local y requisitos previos al uso comercial. No autoriza conectar proveedores, activar cuentas reales, publicar, enviar mensajes, cobrar ni borrar datos existentes. El portfolio sigue aislado y usa material de muestra. Base: [arquitectura CJ-050](ARQUITECTURA.md).

## Inventario y conservación

Los plazos de ensayo son máximos operativos, no borrados automáticos. No se aceptan datos reales de clientes. Para producción, Administración debe aprobar por escrito los plazos por finalidad, el aviso de privacidad y los proveedores antes de habilitar cada tratamiento.

| Datos y finalidad | Ubicación y acceso | Conservación y eliminación |
| --- | --- | --- |
| Catálogo público: código, descripción, variante, precio aprobado y fotos derivadas | Portfolio ficticio separado y proyección pública de piezas publicadas. Borradores, originales y saldos quedan fuera. | Conservar mientras la pieza se publique. Al retirarla, quitar listado, acceso directo y derivados públicos; purgar cachés si existen. Archivar no borra el historial interno. |
| Borradores, originales e inventario de prueba: variantes, cantidades y movimientos | PostgreSQL privado y almacenamiento privado de originales previsto; acceso según rol. | Descartar muestras al cerrar el ensayo o tras 30 días de inactividad, lo que ocurra primero. Aprobar el plazo del historial comercial antes de usarlo. |
| Carrito y medidas | Marea guarda solo códigos y cantidades en el navegador. Las medidas de la guía quedan en memoria para una consulta voluntaria; no se guardan en perfiles, base ni analítica. | El carrito actual persiste hasta quitar los artículos o limpiar los datos del sitio; no tiene caducidad automática. Las medidas se descartan al cerrar la guía. |
| Consultas, pedidos, entregas y pagos futuros | En ensayo, solo referencias ficticias. En producción, pedir solo el contacto necesario; no pedir domicilio para retiro. Guardar referencia, importe, moneda y estado del pago, nunca datos de tarjeta. | Eliminar referencias ficticias al cerrar el ensayo o 30 días después de cerrar cada caso, lo que ocurra primero. Antes de operar, distinguir consultas sin venta, pedidos y comprobantes; acordar plazos y restringir lo retenido por obligación o disputa. |
| Cuentas, sesiones y roles futuros | Identificador, contacto verificado si corresponde, rol y estado mínimo. No vincular pedidos solo por contacto coincidente. | Usar cuentas ficticias. Revocar accesos al terminar o al retirar el rol y eliminar cuentas ficticias al cerrar el ensayo. Antes de producción, definir baja, caducidad de sesión y tratamiento del historial. |
| Registros y evidencia de pruebas | Acceso local restringido. Auditoría futura: fecha, entorno, actor autorizado, operación, referencia interna y resultado. | Eliminar evidencia transitoria al cerrar la prueba o a los 14 días desde su creación, lo que ocurra primero. Para un incidente, conservar evidencia mínima restringida, con motivo, responsable y fecha de revisión. |
| Copias locales de base y medios, si se generan | Cifradas, fuera de Git y del directorio web, con acceso limitado. | Expirar a los 30 días desde la copia o antes al cerrar el ensayo, salvo recuperación autorizada con fecha de revisión. CJ-089 fija plazos y ensaya la restauración comercial. |

**Eliminación controlada.** Administración autoriza. El referente técnico confirma el entorno y el objetivo, inventaría copias y derivados, retira el dato autorizado y comprueba que ya no está disponible por rutas activas. Si no se puede modificar una copia selectivamente, restringirla hasta su vencimiento. Antes de reabrir una restauración aislada, reaplicar las bajas, retiradas y revocaciones desde un registro mínimo separado. Verificar también la baja en proveedores habilitados. Registrar entorno, fecha, operación, responsable y resultado, sin copiar el dato eliminado.

## Servicios y proveedores

| Servicio | Estado y datos | Condición para habilitar o ampliar |
| --- | --- | --- |
| Aplicación, PostgreSQL y Docker Desktop | Ensayo local, datos ficticios y proyectos Compose separados. Git y el portfolio no son depósitos de datos privados. | Acordar infraestructura, accesos, copias y restauración en CJ-085/CJ-089 antes de la salida comercial. |
| WhatsApp | Consulta simulada: el mensaje queda en pantalla, sin envío. | CJ-039: aprobar número, responsable, texto y finalidad. Transferir solo lo necesario tras una acción explícita de quien consulta. |
| Identidad y correo | Sin proveedor elegido ni conectado. Google o correo verificado son opciones de diseño para clientes. | CJ-064 define el acceso administrativo de prueba. Antes del uso real, revisar datos compartidos, revocación y recuperación. |
| Pagos | Mercado Pago es candidato para CJ-073 en ensayo; no hay cobros reales. | Usar credenciales de prueba y verificar el resultado en servidor sin recibir datos de tarjeta. Validar conciliación y devoluciones antes de activar cobros reales. |
| Alojamiento, dominio, medios, copias y envíos | Pendientes de decisión. No se habilitan transferencias comerciales en este ensayo. | Documentar operador, finalidad, categorías compartidas, ubicación, acceso, plazos, baja/recuperación y contacto de incidentes antes de conectar cada proveedor. No activar analítica ni campañas por defecto. |

## Secretos por entorno

| Entorno | Manejo |
| --- | --- |
| Portfolio | Sin credenciales, base de tienda ni variables privadas. El HTML fuente y el portátil se tratan como públicos. |
| Desarrollo y pruebas | Credenciales ficticias distintas para colon-dev y colon-test. El [ejemplo versionado](tienda/.env.example) deja CJ_DB_PASSWORD vacío. Los archivos locales y los de lector y migrador quedan fuera de Git; mantener permisos restringidos. La base recibe el secreto de Compose por archivo. Separar el lector de aplicación del acceso administrativo y de migración. |
| Producción futura | Gestor de secretos de la infraestructura por decidir. Separar servicios y roles de ejecución, migración y copias; no copiar secretos de ensayo. Limitar accesos y acordar revocación y recuperación antes de habilitar servicios externos. |

Registrar nombre lógico, entorno, servicio y responsable de cada secreto, nunca el valor. No incluir valores en Git, imágenes, HTML, código de navegador, variables públicas, argumentos de prueba, registros, capturas o tickets. Excluir de la evidencia cadenas de conexión, cabeceras de autorización, cookies, cuerpos de solicitudes, contactos y mensajes. Usar ejemplos vacíos o inequívocamente ficticios. Referencias: [OWASP: registros](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) y [OWASP: gestión de secretos](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html).

## Incidentes

**Responsable primario: Administración del local.** Recibe el aviso, coordina y decide si se suspende o reabre la operación. **Responsable técnico: mantenedor de la tienda en el entorno afectado.** Contiene el problema, revoca o rota credenciales y verifica la recuperación. Confirmar titular, suplente y canal privado antes de usar datos reales o proveedores externos. No publicar teléfonos personales.

1. Identificar entorno, servicio, momento y alcance probable sin copiar secretos ni datos afectados.
2. Avisar a Administración, limitar el acceso y preservar evidencia mínima en privado. Ante exposición, revocar el secreto, emitir un reemplazo para ese entorno y comprobar que el anterior ya no funciona. Borrar el texto visible no reemplaza la revocación.
3. Retirar las copias expuestas bajo control y coordinar con el proveedor si aplica. Administración evalúa las comunicaciones necesarias; el responsable técnico verifica el restablecimiento y registra el cierre sin valores privados.

## Verificación y límites

Revisar los ejemplos, las exclusiones de Git y los contextos de compilación. Buscar patrones de credenciales en el texto de registros y artefactos locales; emitir solo recuentos por categoría. Confirmar que el error del catálogo no vuelca la excepción. Revisar capturas, comprimidos y binarios por separado antes de compartirlos: el análisis de texto no demuestra qué muestran. No abrir archivos de credenciales ni volcar configuración efectiva. Repetir el control en CJ-067 y en la revisión previa a publicar los artefactos de cada entrega.
