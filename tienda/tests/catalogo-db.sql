SET search_path = catalogo;
BEGIN;
INSERT INTO "Referencia" VALUES ('MODELO','producto'), ('ENS001','variante'), ('ENS002','variante');
INSERT INTO "Producto" (codigo,nombre,descripcion,categoria,subtipo,unidad,estado)
  VALUES ('MODELO','Dije de prueba','Datos ficticios','Dijes','Cruces','pieza','publicado');
INSERT INTO "Variante" (codigo,producto,material,"precioCentavos")
  VALUES ('ENS001','MODELO','Plata',NULL);
INSERT INTO "Imagen" (producto,orden,ruta,alt) VALUES ('MODELO',0,'/prueba.jpg','Frente');
COMMIT;

-- Cada operación inválida se revierte en su propio subbloque.
CREATE FUNCTION pg_temp.rechazar(sentencia text, esperado text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE sentencia;
    SET CONSTRAINTS ALL IMMEDIATE;
  EXCEPTION WHEN OTHERS THEN
    IF SQLSTATE = esperado THEN RETURN; END IF;
    RAISE;
  END;
  RAISE EXCEPTION 'La operación debía fallar con %: %', esperado, sentencia;
END;
$$;

SELECT pg_temp.rechazar($q$INSERT INTO "Referencia" VALUES ('ENS001','producto')$q$, '23505');
SELECT pg_temp.rechazar($q$INSERT INTO "Variante" (codigo,producto,material) VALUES ('ENS002','MODELO','Plata')$q$, '23505');
SELECT pg_temp.rechazar($q$INSERT INTO "Variante" (codigo,producto,material) VALUES ('ENS002','AUSENTE','Plata')$q$, '23503');
SELECT pg_temp.rechazar($q$UPDATE "Variante" SET material='Otro'$q$, '23503');
SELECT pg_temp.rechazar($q$UPDATE "Producto" SET categoria='Aros'$q$, '23503');
SELECT pg_temp.rechazar($q$UPDATE "Variante" SET "precioCentavos"=-1$q$, '23514');
SELECT pg_temp.rechazar($q$UPDATE "Variante" SET talle=0$q$, '23514');
SELECT pg_temp.rechazar($q$UPDATE "Variante" SET clase='producto'$q$, '23514');
SELECT pg_temp.rechazar($q$UPDATE "Imagen" SET variante='ENS001'$q$, '23514');
SELECT pg_temp.rechazar($q$UPDATE "Imagen" SET ruta='../interna.jpg'$q$, '23514');
SELECT pg_temp.rechazar($q$INSERT INTO "Imagen" (producto,orden,ruta,alt) VALUES ('MODELO',0,'/otra.jpg','Perfil')$q$, '23505');
SELECT pg_temp.rechazar($q$DELETE FROM "Variante"$q$, '23514');
SELECT pg_temp.rechazar($q$DELETE FROM "Imagen"$q$, '23514');

BEGIN;
UPDATE "Imagen" SET producto=NULL, variante='ENS001';
UPDATE "Variante" SET "precioCentavos"=0, disponibilidad='por_encargo';
COMMIT;
SELECT pg_temp.rechazar($q$INSERT INTO "Variante" (codigo,producto,material) VALUES ('ENS002','MODELO','Oro')$q$, '23514');
