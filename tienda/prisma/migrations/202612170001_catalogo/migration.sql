BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = catalogo;

-- CreateEnum
CREATE TYPE "Estado" AS ENUM ('borrador', 'publicado', 'archivado');

-- CreateEnum
CREATE TYPE "Unidad" AS ENUM ('pieza', 'par', 'conjunto');

-- CreateEnum
CREATE TYPE "Disponibilidad" AS ENUM ('desconocida', 'disponible', 'agotada', 'por_encargo');

-- CreateEnum
CREATE TYPE "Clase" AS ENUM ('producto', 'variante');

-- CreateTable
CREATE TABLE "Referencia" (
    "codigo" TEXT NOT NULL,
    "clase" "Clase" NOT NULL,

    CONSTRAINT "Referencia_pkey" PRIMARY KEY ("codigo")
);

-- CreateTable
CREATE TABLE "Categoria" (
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("nombre")
);

-- CreateTable
CREATE TABLE "Subcategoria" (
    "categoria" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Subcategoria_pkey" PRIMARY KEY ("categoria","nombre")
);

-- CreateTable
CREATE TABLE "Material" (
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Material_pkey" PRIMARY KEY ("nombre")
);

-- CreateTable
CREATE TABLE "Producto" (
    "codigo" TEXT NOT NULL,
    "clase" "Clase" NOT NULL DEFAULT 'producto',
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "subtipo" TEXT,
    "unidad" "Unidad" NOT NULL,
    "estado" "Estado" NOT NULL DEFAULT 'borrador',

    CONSTRAINT "Producto_pkey" PRIMARY KEY ("codigo")
);

-- CreateTable
CREATE TABLE "Variante" (
    "codigo" TEXT NOT NULL,
    "clase" "Clase" NOT NULL DEFAULT 'variante',
    "producto" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "talle" DECIMAL,
    "precioCentavos" BIGINT,
    "disponibilidad" "Disponibilidad" NOT NULL DEFAULT 'desconocida',

    CONSTRAINT "Variante_pkey" PRIMARY KEY ("codigo")
);

-- CreateTable
CREATE TABLE "Imagen" (
    "id" SERIAL NOT NULL,
    "producto" TEXT,
    "variante" TEXT,
    "orden" INTEGER NOT NULL,
    "ruta" TEXT NOT NULL,
    "alt" TEXT NOT NULL,

    CONSTRAINT "Imagen_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Referencia_codigo_clase_key" ON "Referencia"("codigo", "clase");

-- CreateIndex
CREATE INDEX "Producto_categoria_subtipo_idx" ON "Producto"("categoria", "subtipo");

-- CreateIndex
CREATE UNIQUE INDEX "Producto_codigo_clase_key" ON "Producto"("codigo", "clase");

-- CreateIndex
CREATE UNIQUE INDEX "Variante_codigo_clase_key" ON "Variante"("codigo", "clase");

-- CreateIndex
CREATE UNIQUE INDEX "Variante_producto_material_talle_key" ON "Variante"("producto", "material", "talle") NULLS NOT DISTINCT;

-- CreateIndex
CREATE UNIQUE INDEX "Imagen_producto_orden_key" ON "Imagen"("producto", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "Imagen_variante_orden_key" ON "Imagen"("variante", "orden");

-- AddForeignKey
ALTER TABLE "Subcategoria" ADD CONSTRAINT "Subcategoria_categoria_fkey" FOREIGN KEY ("categoria") REFERENCES "Categoria"("nombre") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_codigo_clase_fkey" FOREIGN KEY ("codigo", "clase") REFERENCES "Referencia"("codigo", "clase") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_categoria_fkey" FOREIGN KEY ("categoria") REFERENCES "Categoria"("nombre") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_categoria_subtipo_fkey" FOREIGN KEY ("categoria", "subtipo") REFERENCES "Subcategoria"("categoria", "nombre") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Variante" ADD CONSTRAINT "Variante_codigo_clase_fkey" FOREIGN KEY ("codigo", "clase") REFERENCES "Referencia"("codigo", "clase") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Variante" ADD CONSTRAINT "Variante_producto_fkey" FOREIGN KEY ("producto") REFERENCES "Producto"("codigo") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Variante" ADD CONSTRAINT "Variante_material_fkey" FOREIGN KEY ("material") REFERENCES "Material"("nombre") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Imagen" ADD CONSTRAINT "Imagen_producto_fkey" FOREIGN KEY ("producto") REFERENCES "Producto"("codigo") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Imagen" ADD CONSTRAINT "Imagen_variante_fkey" FOREIGN KEY ("variante") REFERENCES "Variante"("codigo") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Las claves y los límites también se aplican a escrituras fuera de Prisma.
ALTER TABLE "Referencia" ADD CHECK (codigo ~ '^[A-Z0-9]+(-[A-Z0-9]+)*$');
ALTER TABLE "Categoria" ADD CHECK (nombre IN ('Anillos','Alianzas','Cadenas','Pulseras','Aros','Dijes','Collares','Tobilleras','Conjuntos'));
ALTER TABLE "Subcategoria" ADD CHECK (categoria = 'Dijes' AND nombre IN ('Medallas','Cruces'));
ALTER TABLE "Material" ADD CHECK (nombre IN ('Oro','Plata','Plata y oro'));
ALTER TABLE "Producto"
  ADD CHECK (clase = 'producto'),
  ADD CHECK (nombre ~ '[^[:space:]]' AND descripcion ~ '[^[:space:]]');
ALTER TABLE "Variante"
  ADD CHECK (clase = 'variante'),
  ADD CHECK (talle > 0 AND talle < 'Infinity'::numeric),
  ADD CHECK ("precioCentavos" BETWEEN 0 AND 9007199254740991);
ALTER TABLE "Imagen"
  ADD CHECK (num_nonnulls(producto, variante) = 1),
  ADD CHECK (orden >= 0 AND alt ~ '[^[:space:]]'),
  ADD CHECK (ruta ~* '^/([a-z0-9_-]+/)*[a-z0-9_-]+\.(jpg|jpeg|webp|png|avif)$');

-- Verificar al cierre permite crear producto, variantes y fotos en cualquier orden válido.
CREATE FUNCTION comprobar_publicacion() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, catalogo AS $$
DECLARE
  afectados text[];
  id_producto text;
  estado_actual text;
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'Producto' THEN afectados := ARRAY[NEW.codigo];
    WHEN 'Variante' THEN afectados := ARRAY[OLD.producto, NEW.producto];
    WHEN 'Imagen' THEN
      afectados := ARRAY[OLD.producto, NEW.producto] ||
        ARRAY(SELECT producto FROM "Variante" WHERE codigo IN (OLD.variante, NEW.variante));
  END CASE;
  FOR id_producto IN SELECT DISTINCT unnest(afectados) ORDER BY 1 LOOP
    -- El borrador también puede estar publicándose desde otra sesión.
    SELECT estado INTO estado_actual FROM "Producto" WHERE codigo = id_producto FOR UPDATE;
    IF estado_actual = 'publicado' AND (
      NOT EXISTS (SELECT FROM "Variante" WHERE producto = id_producto)
      OR EXISTS (
        SELECT FROM "Variante" v WHERE v.producto = id_producto
          AND NOT EXISTS (SELECT FROM "Imagen" i WHERE i.producto = id_producto OR i.variante = v.codigo)
      )
    ) THEN
      RAISE EXCEPTION 'Producto publicado sin variante o imagen: %', id_producto USING ERRCODE = '23514';
    END IF;
  END LOOP;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER validar_producto AFTER INSERT OR UPDATE ON "Producto"
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION comprobar_publicacion();
CREATE CONSTRAINT TRIGGER validar_variantes AFTER INSERT OR UPDATE OR DELETE ON "Variante"
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION comprobar_publicacion();
CREATE CONSTRAINT TRIGGER validar_fotos AFTER UPDATE OR DELETE ON "Imagen"
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION comprobar_publicacion();
COMMIT;
