# Colón Joyas

Joyería familiar con taller en Córdoba, Argentina. El proyecto tiene dos entregas separadas.

| Entrega | Estado | Uso |
|---|---|---|
| Tienda online | Catálogo local conectado | Catálogo de ensayo con stock manual. Venta actual exclusiva en el local físico. Primera presentación privada con pedidos persistentes, administración y pagos de prueba. |
| Portfolio | Disponible | Catálogo HTML independiente con piezas ficticias y consultas simuladas. |

## Tienda online

El [plan de entrega](PLAN.md) describe la prueba de venta y administración. El local comprueba el stock manualmente. El plazo de 24 horas para pagar forma parte del ensayo privado previsto. La consulta sola no reserva. La [lista de tareas](TASK.MD) contiene las dependencias, revisiones y controles de publicación. La [arquitectura de la tienda](ARQUITECTURA.md) explica cómo se separarán los entornos, quién podrá confirmar una reserva y cómo recuperar los datos. La ficha de ensayo funciona de forma independiente. El [catálogo de prueba](#catálogo-conectado--cj-053) lee PostgreSQL. Las cuentas de clientes siguen pendientes. Para empezar, seguí la [guía de Docker para Mac](#docker-desde-cero-para-la-tienda).

La tienda tendrá servidores, datos y configuración independientes del portfolio. Los datos de ensayo se mantendrán separados de producción. Nunca incluir secretos, pedidos ni información de clientes en los archivos públicos.

## Alternativa para probar solo la ficha · CJ-051

Desde la raíz del repositorio, con Docker Desktop activo, construir la imagen y abrir [la ficha local](http://127.0.0.1:3151/marea) después de iniciar el contenedor. Para incorporar cambios de código, detenerlo y repetir ambos comandos.

```sh
docker build -t colon-joyas:cj051 tienda
docker run --rm -d -p 127.0.0.1:3151:3000 --name colon-cj051 colon-joyas:cj051
```

Elegí 16 o 18 y revisá la referencia en la consulta. Escape vuelve a la ficha. «No sé mi talle» permite consultar sin elegir variante. No se envía nada. El talle elegido en la ficha se descarta al recargar; las líneas que agregaste al carrito se conservan. La imagen del anillo es ilustrativa y generada con IA.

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

## Carrito de ensayo en Marea · CJ-069

En `/marea`, elegí un talle y pulsá «Agregar al carrito de ensayo». Agregar el mismo talle suma una unidad; los talles 16 y 18 se mantienen por separado. Abrí «Ver carrito de ensayo» para ajustar cantidades, quitar una línea o aceptar el total estimado. Al abrir y aceptar, el servidor vuelve a cotizar. Si cambia un precio, revisá y aceptá el nuevo total. Si falta disponibilidad o falla la consulta, corregí la línea o reintentá sin perder la selección.

El navegador solo guarda códigos de variante y cantidades. Los precios en ARS y las unidades de Marea son datos ficticios servidos por la aplicación, independientes de PostgreSQL. Aceptar el total no crea pedidos, reservas, pagos ni envíos. El catálogo de joyas conserva su consulta por WhatsApp.

Con la ficha ya iniciada en el puerto 3151, desde `tienda/`:

```sh
TIENDA_URL=http://127.0.0.1:3151 npm test -- tests/carrito.spec.ts tests/ficha.spec.ts
```

## Mostrador de ensayo · CJ-057

Abrí [prototipos/mostrador.html](prototipos/mostrador.html) desde el explorador de archivos. No hace falta arrancar Docker ni la tienda. El selector simula roles; la foto de ensayo solo cambia en memoria y se restablece al recargar.

Para validar con quien atiende, dejá el rol **Administración** y pedile sin mostrarle los pasos: «Encontrá el código AN-01-16 y cambiá la foto a Recorte de detalle». Observá si localiza el talle 16, guarda el cambio y reconoce la confirmación. Anotá el resultado y dónde tuvo dudas, sin registrar datos personales.

Para repetir las pruebas automáticas desde la raíz, con Node, las dependencias de desarrollo de `tienda/` ya instaladas y Chrome disponible: `node prototipos/mostrador.test.cjs`. Si Chrome está en otra ruta, indicá el ejecutable con `CHROME_PATH`.

## Acceso por rol de ensayo · CJ-064

Aislado de la tienda comercial y del portfolio. Vendedor solo lee una pieza ficticia; Administración puede editarla y publicarla **dentro del ensayo**. No modifica el catálogo público, PostgreSQL ni el stock. Reiniciar la aplicación descarta la pieza y todas sus sesiones. No usar este modo HTTP en otro equipo, en una red compartida ni en producción.

En una terminal desde la raíz, con Docker Desktop local activo, Node y las dependencias de la tienda ya instaladas (`cd tienda && npm ci`):

```sh
docker --context desktop-linux pull quay.io/keycloak/keycloak@sha256:d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222 # Keycloak 26.8.3
DIR=$(TMPDIR=/tmp node tienda/identidad-ensayo/preparar.mjs)
chmod 644 "$DIR/import/colon-ensayo-realm.json" # Docker lee este archivo dentro de un directorio privado.
docker --context desktop-linux run --pull never --rm -d --name colon-cj064-idp -p 127.0.0.1:18064:8080 \
  --mount "type=bind,src=$DIR/import/colon-ensayo-realm.json,dst=/opt/keycloak/data/import/colon-ensayo-realm.json,readonly" \
  quay.io/keycloak/keycloak@sha256:d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222 \
  start-dev --import-realm --hostname http://localhost:18064
```

`docker run` inicia Keycloak en segundo plano (`-d`), expuesto solo a tu Mac. `--rm` retira el contenedor cuando lo detenés. El generador crea credenciales nuevas en un directorio privado temporal; no las pegues en un chat, un log o un commit. No configura correo, cuentas de clientes ni un proveedor remoto.

Cuando Keycloak responda en `http://localhost:18064/realms/colon-ensayo/.well-known/openid-configuration`, iniciá la tienda en esa misma terminal:

```sh
cd tienda
(set -a; . "$DIR/app.env"; set +a; NEXT_TELEMETRY_DISABLED=1 npm run dev -- --port 3044)
```

Abrí [Acceso de ensayo](http://127.0.0.1:3044/acceso-ensayo). Consultá en privado `cuentas.json` dentro de `DIR` para las contraseñas de `administracion` y `vendedor`. Cargá la clave correspondiente de `segundo-factor.json` en un autenticador TOTP (6 dígitos, SHA-1, 30 segundos). En el primer ingreso usá ese segundo factor y guardá los códigos de recuperación de un solo uso; para recuperar el acceso iniciá con tu contraseña y elegí un código de recuperación como segundo factor. Si también se pierde la contraseña, no hay restablecimiento por correo: en el ensayo se recrea el entorno con cuentas nuevas. Cerrar sesión invalida inmediatamente la sesión local y solicita el cierre en Keycloak. Fuera de este arranque explícito, la ruta responde 404.

Para repetir el caso automático, iniciá un realm y una aplicación nuevos con los pasos anteriores (sin enrolar las cuentas manualmente) y anteponé `CJ064_TEST_SHORT_SESSION=1` a `npm run dev` para probar el vencimiento en 35 segundos. Desde otra terminal, en `tienda/`, reemplazá la ruta por el directorio temporal generado:

```sh
DIR=/tmp/colon-cj064-XXXXXX
TIENDA_URL=http://127.0.0.1:3044 CJ064_TEST_ACCOUNTS="$DIR/cuentas.json" \
  npm test -- tests/acceso-ensayo.spec.ts --output "$DIR/resultados"
```

Para parar, presioná Ctrl+C donde corre Next y ejecutá `docker --context desktop-linux stop colon-cj064-idp`. El contenedor se descarta; la imagen queda disponible. Retirá el directorio temporal de ese ensayo y sus códigos de recuperación cuando ya no los necesites. No conectes este entorno a información real.

### Protección de fotos de ensayo · CJ-065

En el mismo entorno local de CJ-064, activá `CJ065_LOCAL=1` al arrancar la aplicación y al ejecutar sus pruebas. No hay formulario de carga: ese trabajo queda para CJ-059. El ensayo admite una sola foto nueva del borrador y la conserva en memoria; al reiniciar Next, se descarta. No usa PostgreSQL ni la carpeta pública, y no modifica el catálogo comercial.

- Administración puede enviar un JPEG o PNG a `POST /acceso-ensayo/foto` con el archivo como cuerpo y su tipo de imagen en `Content-Type`. Un cliente manual también debe enviar `Origin: http://127.0.0.1:3044` y usar su sesión de ensayo. El servidor comprueba los bytes, limita la entrada a 5 MiB y 4096 px por lado, y descarta imágenes que no puede decodificar.
- El original se puede descargar solo como Administración en `GET /acceso-ensayo/foto/original`. `GET /acceso-ensayo/foto` solo muestra la copia WebP sin metadatos de origen después de publicar la pieza ficticia dentro del ensayo. Reemplazo, orden y persistencia quedan fuera de esta tarea.

Sobre una tienda y un realm de ensayo recién iniciados, repetí las pruebas de CJ-064 con la bandera adicional y sumá las pruebas del procesamiento:

```sh
TIENDA_URL=http://127.0.0.1:3044 CJ065_LOCAL=1 CJ064_TEST_ACCOUNTS="$DIR/cuentas.json" \
  npm test -- tests/acceso-ensayo.spec.ts tests/fotos-ensayo.spec.ts --output "$DIR/resultados"
```

## Abrir la demo de portfolio

Descargá [Colon-Joyas.html](./Colon-Joyas.html) y abrilo en un navegador. Incluye las imágenes y funciona sin conexión. También podés clonar el repositorio y abrir [index.html](./index.html) desde la carpeta del proyecto.

La demo permite combinar nueve categorías con oro, plata o plata y oro, buscar por pieza o código, guardar favoritos durante la visita y ver el texto de una consulta por WhatsApp. Dijes incluye los dijes clásicos, las medallas y las cruces. Podés escribir «medallas» o «cruces» para ver solo ese grupo. Las tarjetas muestran nombre y material. Al abrir la ficha aparece una referencia discreta al pie. Podés buscar por código y la consulta incluye la referencia actual. Ver las [33 equivalencias por categoría](CODIGOS.md). No se envían mensajes ni se procesan pagos o reservas.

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

Por ahora, la ficha usa un anillo ficticio definido en la aplicación. Todavía no lee productos de PostgreSQL. CJ-055 prepara las tablas y CJ-056 carga las piezas en la base de pruebas. Para ver la ficha no necesitás abrir la base ni configurar usuarios.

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

5. Buscá **healthy** en los dos servicios. Abrí [la tienda en este Mac](http://127.0.0.1:3000/marea). Seleccioná el talle 16 y comprobá que la consulta mencione AN-01-16. No se envía ningún mensaje.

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

## Crear las tablas de prueba · CJ-055

Las migraciones preparan la estructura y cargan solo nueve categorías, los dos subtipos de Dijes y tres materiales. No se cargan existencias automáticamente. La ficha Marea continúa usando su ejemplo local.

Desde `tienda/`, con Docker Desktop en el contexto local `desktop-linux`, ejecutá estos comandos de a uno. El primero inicia solo la base de pruebas. El segundo construye una herramienta temporal independiente de la web. Repetí la construcción cada vez que cambien los archivos de migración.

```sh
./entorno test up -d --wait db
./entorno test build migrar
./migrar test deploy
./migrar test status
```

Esperá `Database schema is up to date!`. Repetir `deploy` conserva las tablas y aplica únicamente las migraciones pendientes. El comando prepara el esquema `catalogo` y la cuenta restringida `cj_migrador`. Conservá también `.env.migrador.test` fuera de Git. Si falta y la cuenta ya existe, recuperá la clave original. La aplicación no necesita esta contraseña. La herramienta también admite `dev` para una futura aplicación deliberada en desarrollo, con su propio archivo y su propia imagen.

Para comprobar la creación, el rechazo de datos inválidos, la publicación simultánea y la recuperación, con la base de pruebas activa ejecutá el siguiente comando desde `tienda/`.

```sh
sh tests/migraciones.sh
```

El ensayo usa tres bases nuevas con prefijo aleatorio `cj055_`. Compara una base vacía y una copia con una tabla previa. Luego importa una pieza ficticia, repite las migraciones y restaura el esquema en otra base. Al finalizar correctamente, limpia solo sus bases y archivos temporales. Si falla, registra el prefijo y conserva la evidencia en el contenedor de pruebas. Para detener el grupo usá `./entorno test stop`.

### Recuperación local

1. Ante un error, suspendé escrituras. Revisá `./migrar test status` y `./entorno test logs --tail 30 db`. Confirmá proyecto, volumen y última migración. No borres volúmenes ni ejecutes un reinicio de esquema.
2. Antes de cualquier cambio, guardá un volcado de la base y conservá también la última copia válida. El siguiente ejemplo usa una carpeta privada temporal del Mac. Para conservar la copia, guardala cifrada fuera del equipo junto con la versión del código. La prueba supone que el rol local ya existe.
3. Restaurá la copia en una base nueva. Este ejemplo usa solo datos ficticios de `colon-test`, sin reemplazar la original.

```sh
(
  set -eu
  umask 077
  carpeta=$(mktemp -d)
  destino="cj055_$(openssl rand -hex 6)_restaurada"
  echo "$carpeta $destino"
  ./entorno test exec -T db pg_dump -U postgres -Fc colon > "$carpeta/colon.dump"
  ./entorno test exec -T db createdb -U postgres "$destino"
  ./entorno test exec -T db pg_restore -U postgres -e -d "$destino" < "$carpeta/colon.dump"
  ./migrar test status "$destino"
  ./entorno test exec -T db psql -U postgres -d "$destino" -c 'SELECT count(*) FROM catalogo."Categoria"'
)
```

4. Compará categorías, referencias, imágenes y datos previos con la copia esperada. Una copia anterior a CJ-055 todavía no tiene esquema de catálogo. En ese caso ensayá `./migrar test deploy "$destino"` en la copia antes de consultar el estado, usando el nombre impreso en el paso anterior. Si falla la comparación, mantené la original intacta. La restauración no cambia automáticamente la base activa.
5. Las migraciones iniciales no tienen reversión destructiva automática. Si el problema ya se aplicó, prepará una nueva migración correctiva y probala en la copia. Si quedó una migración interrumpida, verificá los objetos y el historial antes de resolverla. Nunca marques como completada una operación que no se verificó.

## Inventario por variante · CJ-063

La migración agrega un saldo de ensayo por código de variante y su historial de movimientos. **Sin fila significa que la variante todavía no fue cargada; no significa que esté agotada.** Las unidades disponibles son las existencias menos las unidades retenidas. No se altera la disponibilidad manual del catálogo, ni se conecta el carrito o el lector público al inventario.

En una base **desechable** con variantes ficticias, la función SQL interna `catalogo.mover_inventario_ensayo(codigo, tipo, cantidad)` admite `entrada`, `salida`, `retencion` y `liberacion`, siempre con cantidades enteras positivas. Registra el movimiento en la misma transacción que el saldo. No se usa desde la web ni se otorgan permisos al lector. Una retención es solo una operación de prueba: no genera pedido, no aparta una pieza física y no tiene vencimiento. No editar saldos directamente. Si se corta la conexión cuando no se sabe si se confirmó un movimiento, consultar el saldo y el historial antes de repetirlo; esta función no deduplica reintentos.

Antes de considerar el uso comercial, el mostrador debe comparar por código y talle: el conteo físico y los apartados anotados en papel frente a existencias y retenidas en el registro de prueba. Separar variantes sin alta de las registradas en cero. Si hay una diferencia, volver a contar y revisar entradas, salidas y apartados desde el último corte; documentar y aprobar cualquier ajuste antes de anotarlo. El papel sigue siendo la fuente de verdad: no importar stock real ni copiar datos de clientes al ensayo.

Para repetir la prueba, desde `tienda/` ejecutá `sh tests/inventario.sh`. Usa la imagen local `postgres:17-alpine`; no descarga imágenes ni modifica Compose. Crea un contenedor sin red ni puertos, aplica la migración sobre un catálogo ficticio y comprueba que las dos transacciones compiten por la última unidad. Verifica el saldo y el historial tras reiniciar ese contenedor y lo elimina junto con su volumen temporal al salir.

## Importar las joyas de ensayo · CJ-056

La base de pruebas contiene 15 diseños y 33 variantes. Por ejemplo, el Dije Gota es un diseño con tres referencias según el metal. Las tres variantes de Alianzas Unión se cotizan por encargo. Las otras 30 quedan con disponibilidad a confirmar por el local. Todas tienen precio a consultar y carecen de cantidades de stock.

Desde `tienda/`, con Node 24 o posterior y Docker Desktop, prepará el entorno de pruebas. En una instalación nueva completá primero CJ-055. Si ya lo hiciste, basta con iniciar la base de pruebas y ejecutar la carga.

```sh
./entorno test up -d --wait db
./cargar-muestra test
./cargar-muestra test
```

Ambas ejecuciones deben indicar «Muestra verificada». La segunda comprueba que los datos coincidan y conserva los identificadores originales. Si hay una colisión o alguien modificó una pieza, el proceso se detiene y conserva los cambios existentes. Revisá las [equivalencias](CODIGOS.md) y el [archivo de muestra](tienda/muestra/piezas.json) antes de reintentar. No borres tablas ni volúmenes para resolver una diferencia.

Para ver los resultados desde Terminal, ejecutá lo siguiente.

```sh
./entorno test exec -T db psql -U cj_migrador -d colon -c 'SELECT p.categoria, count(DISTINCT p.codigo) AS disenos, count(v.codigo) AS variantes FROM catalogo."Producto" p JOIN catalogo."Variante" v ON v.producto=p.codigo GROUP BY p.categoria ORDER BY 1'
```

Dijes agrupa nueve variantes, incluidas las medallas y cruces. Las demás categorías tienen tres cada una. Para probar errores en una base temporal independiente, ejecutá `node tests/muestra.mjs` después de construir la imagen de migración de CJ-055. Se esperan dos rechazos de PostgreSQL, uno por material inexistente y otro por intentar repetir la carga sobre un registro modificado. El ensayo correcto termina con «OK» y elimina únicamente su propia base temporal.

Al ejecutar `./entorno test up -d --build --wait app` se montan los archivos de fotos locales en modo de solo lectura. Podés comprobar [la foto de CJD003](http://127.0.0.1:3100/muestra/CJD003.jpg). Para ver el listado, seguí los pasos de CJ-053. Al terminar usá `./entorno test stop`.

La carga se autoriza solo para los proyectos locales de desarrollo y pruebas. El comando equivalente en desarrollo, una vez migrado ese entorno, es `./cargar-muestra dev`. No se ejecuta automáticamente al arrancar ni al migrar.

## Catálogo conectado · CJ-053

Desde la raíz, con Docker Desktop iniciado, prepará la base de ensayo y la tienda. El primer comando de Compose inicia PostgreSQL. El segundo construye la herramienta con las tres migraciones. El tercero aplica lo pendiente, configura el lector y verifica su conexión. La carga verifica o agrega las 33 piezas ficticias. El último comando construye e inicia la web.

```sh
cd tienda
./entorno test up -d --wait db
./entorno test build migrar
./migrar test deploy
./cargar-muestra test
./entorno test up -d --build --wait app
```

Abrí [el catálogo](http://127.0.0.1:3100/). Elegí Dijes y Plata. Buscá CJD008 y abrí la ficha. La referencia aparece al pie y en la vista previa de WhatsApp. Cerrá dos veces con Escape para volver al resultado. [Marea](http://127.0.0.1:3100/marea) sigue disponible por separado.

Desde CJ-025, aplicá las migraciones antes de actualizar la aplicación. En la ficha, el selector muestra las variantes publicadas del mismo diseño y los talles registrados. Elegir otra variante actualiza foto, material, disponibilidad y referencia para la consulta. Al volver a abrir la ficha se selecciona la variante de la tarjeta de origen.

Conservá también `.env.lector.test` y, si usás desarrollo, `.env.lector.dev` fuera de Git. Solo la clave del lector se monta en la aplicación. Si falta, `entorno` genera otra que no coincide con un rol existente. Recuperá el archivo original, repetí `./migrar test deploy` y recreá la web con `./entorno test up -d --force-recreate --wait app`. Ante un error de carga, comprobá que la base esté activa y migrada, y pulsá Reintentar. El estado healthy de app comprueba que responde la web, incluso antes de cargar la muestra.

Para probar desde `tienda/` con Node y Chrome, ejecutá lo siguiente. El SQL asigna un talle y oculta una pieza dentro de una transacción que se revierte. La prueba externa compara el catálogo con el portfolio. La compilación usa solo la imagen local y funciona sin red.

```sh
npm ci
./entorno test exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d colon < tests/lectura.sql
PROBAR_CATALOGO=1 TIENDA_URL=http://127.0.0.1:3100 npm test
(cd .. && node equivalencia.cjs)
docker run --rm --network none colon-test-app npm run build
./entorno test stop
```

Para volver a iniciar sin perder datos usá `./entorno test up -d --wait`. Las fotos de muestra son archivos públicos accesibles por URL incluso si se retira una pieza. Reservá esa carpeta para imágenes ficticias públicas.
