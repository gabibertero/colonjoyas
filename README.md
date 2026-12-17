# Colón Joyas

Joyería familiar con taller en Córdoba, Argentina. El proyecto tiene dos entregas separadas.

| Entrega | Estado | Uso |
|---|---|---|
| Tienda online | Primera ficha local | Catálogo de ensayo con stock manual. Venta actual exclusiva en el local físico. Primera presentación privada con pedidos persistentes, administración y pagos de prueba. |
| Portfolio | Disponible | Catálogo HTML independiente con piezas ficticias y consultas simuladas. |

## Tienda online

El [plan de entrega](PLAN.md) describe la prueba de venta y administración. El local comprueba el stock manualmente. El plazo de 24 horas para pagar forma parte del ensayo privado previsto. La consulta sola no reserva. La [lista de tareas](TASK.MD) contiene las dependencias, revisiones y controles de publicación. La [arquitectura de la tienda](ARQUITECTURA.md) explica cómo se separarán los entornos, quién podrá confirmar una reserva y cómo recuperar los datos. La ficha de ensayo funciona de forma independiente. Docker Compose ya arranca la ficha y PostgreSQL. La conexión del catálogo a la base y las cuentas siguen pendientes. Para empezar, seguí la [guía de Docker para Mac](#docker-desde-cero-para-la-tienda).

La tienda tendrá servidores, datos y configuración independientes del portfolio. Los datos de ensayo se mantendrán separados de producción. Nunca incluir secretos, pedidos ni información de clientes en los archivos públicos.

## Alternativa para probar solo la ficha · CJ-051

Desde la raíz del repositorio, con Docker Desktop activo, construir la imagen y abrir [la ficha local](http://127.0.0.1:3151) después de iniciar el contenedor. Para incorporar cambios de código, detenerlo y repetir ambos comandos.

```sh
docker build -t colon-joyas:cj051 tienda
docker run --rm -d -p 127.0.0.1:3151:3000 --name colon-cj051 colon-joyas:cj051
```

Elegí 16 o 18 y revisá la referencia en la consulta. Escape vuelve a la ficha. «No sé mi talle» permite consultar sin elegir variante. No se envía nada. La selección se descarta al recargar. La imagen del anillo es ilustrativa y generada con IA.

Para probar con Node, npm y Google Chrome instalados en el Mac, ejecutar desde la raíz. El primer ensayo usa el contenedor activo. El segundo levanta temporalmente la compilación local en el puerto 3100. Si ya arrancaste Compose, antes de ese segundo ensayo ejecutá `./entorno test stop` para liberar el puerto. Las capturas quedan en `tienda/test-results/` hasta la próxima ejecución.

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

La demo permite combinar nueve categorías con oro, plata o plata y oro, buscar por pieza o código, guardar favoritos durante la visita y ver el texto de una consulta por WhatsApp. Dijes incluye los dijes clásicos, las medallas y las cruces. Podés escribir «medallas» o «cruces» para ver solo ese grupo. Cada pieza ficticia lleva una referencia propia, por ejemplo CJD003. Ver las [33 equivalencias por categoría](CODIGOS.md). No se envían mensajes ni se procesan pagos o reservas.

## Editar la demo

- `index.html` contiene la estructura, los estilos y la interacción.
- [catalogo.js](catalogo.js) contiene las piezas, referencias y portadas. Mantenelo junto a `index.html` al editar. La copia portátil lo lleva incrustado.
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

Docker Desktop ejecuta dos programas en tu Mac. **app** muestra la página y **db** ejecuta PostgreSQL. Cada uno corre dentro de un contenedor creado a partir de una imagen. [Compose](tienda/compose.yaml) coordina los dos. Un volumen llamado `pgdata` mantiene los archivos de la base al reemplazar su contenedor.

Por ahora, la ficha usa un anillo ficticio definido en la aplicación. Todavía no lee productos de PostgreSQL. Las tareas CJ-054 a CJ-056 preparan el modelo y los datos. Para ver la ficha no necesitás abrir la base ni configurar usuarios.

### Primera vez en el Mac

1. Abrí Docker Desktop desde Aplicaciones y esperá a que el motor esté en marcha. Abrí Terminal con Spotlight.
2. Entrá a la carpeta de la tienda. Si moviste el proyecto, escribí `cd ` y arrastrá la carpeta `tienda` a Terminal. Presioná Enter. Todos los comandos de esta guía se ejecutan ahí.
3. Comprobá que aparecen Client y Server, la versión de Compose y el contexto local `desktop-linux`. Si el contexto es remoto, detenete y elegí el motor local antes de continuar.

```sh
cd "$HOME/Desktop/Colon Joyas/tienda"
docker version
docker compose version
docker context show
```

4. Arrancá la tienda. La primera vez Docker necesita internet para descargar las imágenes e instalar dependencias. Esperá a que termine el comando.

```sh
./entorno dev up -d --build --wait
./entorno dev ps
```

5. Buscá **healthy** en los dos servicios. Abrí [la tienda en este Mac](http://127.0.0.1:3000). Seleccioná el talle 16 y comprobá que la consulta mencione AN-01-16. No se envía ningún mensaje.

El archivo [entorno](tienda/entorno) elige el proyecto y genera una contraseña aleatoria para cada entorno al usarlo por primera vez. Conservá `.env.dev` y `.env.test` en tu Mac. No los compartas, edites sus claves ni los subas al repositorio. [.env.example](tienda/.env.example) muestra solo el formato. Si falta el archivo y ya existe el volumen, el comando se detiene para que recuperes el archivo original. Generar otra clave no cambia la que ya guardó PostgreSQL.

### Uso diario

En Docker Desktop abrí **Containers** y desplegá **colon-dev**. Verás **app** y **db**. Seleccioná un contenedor y abrí **Logs** para ver su actividad. Usá **Stop** en el grupo cuando termines y **Start** para volver a usarlo. Para reiniciar, detenelo y volvé a iniciarlo. Esperá hasta que ambos estén listos. Si ves `colon-cj051`, es la ficha anterior independiente del puerto 3151.

En Terminal podés hacer lo mismo con estos comandos. Ejecutá solo la fila que necesites.

| Acción | Comando |
|---|---|
| Ver el estado, incluso detenidos | `./entorno dev ps -a` |
| Leer las últimas líneas | `./entorno dev logs --tail 30 app db` |
| Seguir los registros y salir con Control + C | `./entorno dev logs -f` |
| Detener sin perder los datos | `./entorno dev stop` |
| Volver a iniciar los contenedores existentes | `./entorno dev start --wait` |
| Aplicar cambios del código o crear los contenedores si faltan | `./entorno dev up -d --build --wait` |

No uses la papelera de Volumes ni `down -v` para apagar la tienda. Podrías borrar los datos. El volumen conserva información local y también hacen falta copias de seguridad independientes.

### Si no abre

- Si falta Server en `docker version`, comprobá que Docker Desktop esté abierto y listo.
- Si aparece «port is already allocated», ejecutá `lsof -nP -iTCP:3000 -sTCP:LISTEN` y revisá Containers. Si otra aplicación usa ese puerto, cambiá solo `APP_PORT` en `.env.dev` a un puerto libre, por ejemplo 3001. Repetí `./entorno dev up -d --wait` y abrí `http://127.0.0.1:3001`. Para pruebas hacé lo mismo con 3100 y `.env.test`.
- Si un servicio indica **unhealthy**, mirá sus registros. La aplicación espera a que PostgreSQL acepte conexiones al crear el grupo. El puerto 5432 es interno. No necesitás publicarlo.

### Prueba de persistencia · CJ-052

Dejá desarrollo encendido. El siguiente grupo es independiente y sirve para ensayos con datos ficticios. Usa [otra dirección local](http://127.0.0.1:3100). El script comprueba los nombres de proyectos y volúmenes en Docker Desktop para Mac. Escribe una marca en una única fila de `cj052_prueba`, reemplaza el contenedor **db de pruebas**, verifica que recuperó la marca y que la tabla sigue ausente en desarrollo.

```sh
./entorno test up -d --build --wait
sh tests/persistencia.sh
./entorno test stop
./entorno test start --wait
./entorno test exec -T db psql -U postgres -d colon -Atc 'SELECT count(*) FROM cj052_prueba'
```

Esperá «Dato recuperado» y luego el número 1. Para verificar también la ficha, con Node, npm y Google Chrome instalados, ejecutá `npm ci` si faltan las dependencias y luego `TIENDA_URL=http://127.0.0.1:3100 npm test`. Al terminar, ejecutá `./entorno test stop`.

Más información en la documentación de Docker sobre [Containers](https://docs.docker.com/desktop/use-desktop/container/), [orden de arranque](https://docs.docker.com/compose/how-tos/startup-order/) y [volúmenes](https://docs.docker.com/engine/storage/volumes/).
