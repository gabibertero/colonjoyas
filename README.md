# Colón Joyas

Joyería familiar con taller en Córdoba, Argentina. El proyecto tiene dos entregas separadas.

| Entrega | Estado | Uso |
|---|---|---|
| Tienda online | Primera ficha local | Venta asistida por WhatsApp, stock manual y alianzas por encargo. Primera presentación privada con pedidos persistentes, administración y pagos de prueba. |
| Portfolio | Disponible | Catálogo HTML independiente con piezas ficticias y consultas simuladas. |

## Tienda online

El [plan de entrega](PLAN.md) describe la prueba de venta y administración. El local confirma la disponibilidad y desde esa confirmación hay 24 horas para pagar. La consulta sola no reserva. La [lista de tareas](TASK.MD) contiene las dependencias, revisiones y controles de publicación. La [arquitectura de la tienda](ARQUITECTURA.md) explica cómo se separarán los entornos, quién podrá confirmar una reserva y cómo recuperar los datos. La ficha de ensayo funciona de forma independiente. Compose, la base y las cuentas siguen pendientes.

La tienda tendrá servidores, datos y configuración independientes del portfolio. Los datos de ensayo se mantendrán separados de producción. Nunca incluir secretos, pedidos ni información de clientes en los archivos públicos.

## Probar la ficha de la tienda · CJ-051

Desde la raíz del repositorio, con Docker Desktop activo, construir la imagen y abrir [la ficha local](http://127.0.0.1:3151) después de iniciar el contenedor. Para incorporar cambios de código, detenerlo y repetir ambos comandos.

```sh
docker build -t colon-joyas:cj051 tienda
docker run --rm -d -p 127.0.0.1:3151:3000 --name colon-cj051 colon-joyas:cj051
```

Elegí 16 o 18 y revisá la referencia en la consulta. Escape vuelve a la ficha. «No sé mi talle» permite consultar sin elegir variante. No se envía nada. La selección se descarta al recargar. La imagen del anillo es ilustrativa y generada con IA.

Para probar con Node, npm y Google Chrome instalados en el Mac, ejecutar desde la raíz. El primer ensayo usa el contenedor activo. El segundo levanta temporalmente la compilación local en el puerto 3100. Las capturas quedan en `tienda/test-results/` hasta la próxima ejecución.

```sh
cd tienda
npm ci
TIENDA_URL=http://127.0.0.1:3151 npm test
npm run build
npm test
```

Para comprobar la compilación sin conexión dentro de la imagen y luego parar la ficha, ejecutar desde cualquier directorio.

```sh
docker run --rm --network none colon-joyas:cj051 npm run build
docker stop colon-cj051
```

## Abrir la demo de portfolio

Descargá [Colon-Joyas.html](./Colon-Joyas.html) y abrilo en un navegador. Incluye las imágenes y funciona sin conexión. También podés clonar el repositorio y abrir [index.html](./index.html) desde la carpeta del proyecto.

La demo permite combinar diez categorías con oro, plata o plata y oro, buscar por pieza o código, guardar favoritos durante la visita y ver el texto de una consulta por WhatsApp. Las 33 piezas son ficticias. No se envían mensajes ni se procesan pagos o reservas.

## Editar la demo

- `index.html` contiene la estructura, los estilos y la interacción.
- `marca/Logo.png` contiene el logo del local.
- `generated_images/` contiene la portada y cuatro láminas generadas con IA. Cada ficha muestra un recorte de su lámina mediante CSS.
- Después de modificar la versión editable, ejecutá `node empaquetar.mjs` para regenerar el HTML independiente. No requiere instalar dependencias.

Conservar el contenido ficticio en esta versión. El empaquetador genera exclusivamente la copia de portfolio.

## Maqueta de referencia

![Portada de Colón Joyas y cuatro piezas ilustrativas](generated_images/exec-251a6f7b-66ba-4acd-9599-1cc506fece63.png)

## Probar el portfolio

No requiere Docker ni conexión. Probá elegir Plata y después Cadenas, guardar la pieza y abrir la consulta desde Favoritos. Para comparar materiales, cambiá el selector Material. «Ver todas» restablece el catálogo.

Para repetir la prueba automática con Chrome y Playwright disponibles, ejecutá `node prueba.cjs` desde la raíz. Guarda capturas locales en `demo/`.

## Docker desde cero para la tienda

Docker Desktop ya está instalado en el Mac de desarrollo. Un **contenedor** es el entorno donde corre un servicio. La idea es tener uno para la aplicación y otro para PostgreSQL, que guarda productos y pedidos. **Compose** describe cómo arrancan y se conectan. Un **volumen** conserva los archivos de la base cuando se reemplaza su contenedor. También necesitaremos copias de seguridad independientes.

Hoy podés comprobar la instalación desde Terminal con estos comandos de lectura.

| Comando | Qué mirar |
|---|---|
| `docker version` | Si aparecen Client y Server, la terminal se está comunicando con el motor. Si solo aparece Client, revisar que Docker Desktop terminó de iniciar y que la terminal tiene acceso. |
| `docker compose version` | Muestra la versión del programa que coordinará los servicios. |
| `docker context show` | Indica a qué entorno apunta la terminal. En el Mac se verificó desktop-linux. |

En CJ-052 vamos a crear y probar la configuración del proyecto. La guía de esa tarea debe explicar desde qué carpeta trabajar, cómo ver los dos servicios en Docker Desktop, qué dirección abrir en el navegador, cómo leer los registros y cómo detener y volver a iniciar sin eliminar datos. Evitar borrar volúmenes para resolver fallos de arranque.

Lectura opcional de Docker para principiantes sobre [cómo coordinar varios contenedores con Compose](https://docs.docker.com/learn/content/run-a-multi-container-app-with-compose/) y [cómo conservar los datos](https://docs.docker.com/get-started/docker-concepts/running-containers/persisting-container-data/).
