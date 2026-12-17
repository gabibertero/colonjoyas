#!/bin/sh
set -eu
# La clave llega por la entrada estándar del contenedor temporal.
read -r clave
export DATABASE_URL="postgresql://cj_migrador:$clave@db:5432/$1?schema=catalogo"
exec node_modules/.bin/prisma migrate "$2"
