BEGIN;
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles r WHERE rolname = current_user AND rolname = 'cj_migrador'
    AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)
    AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member=r.oid))
  THEN RAISE EXCEPTION 'Rol de muestra no permitido'; END IF;
END;
$$;
SET LOCAL search_path = pg_temp, catalogo;
SET LOCAL lock_timeout = '5s';
-- Serializar cargas y cambios del catálogo mientras se compara la muestra.
LOCK TABLE "Referencia", "Producto", "Variante", "Imagen" IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE entrada (contenido text) ON COMMIT DROP;
COPY entrada FROM STDIN;
-- DATOS
\.

CREATE TEMP TABLE modelos ON COMMIT DROP AS
SELECT p.* FROM entrada, jsonb_to_recordset(convert_from(decode(contenido,'base64'),'UTF8')::jsonb)
  AS p(codigo text, nombre text, descripcion text, categoria text, subtipo text, unidad "Unidad", variantes jsonb);
CREATE TEMP TABLE piezas ON COMMIT DROP AS
SELECT v.codigo, m.codigo AS producto, v.material,
  CASE WHEN m.categoria = 'Alianzas' THEN 'por_encargo' ELSE 'desconocida' END::"Disponibilidad" AS disponibilidad,
  '/muestra/' || v.codigo || '.jpg' AS ruta, m.nombre || ' · ' || v.material AS alt
FROM modelos m, jsonb_to_recordset(m.variantes) AS v(codigo text, material text);

-- Si ya hay referencias, solo admitir una repetición exacta. Nunca sobrescribir ediciones.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM "Referencia" WHERE codigo IN (SELECT codigo FROM modelos UNION ALL SELECT codigo FROM piezas)
  ) THEN
    INSERT INTO "Referencia" SELECT codigo, 'producto' FROM modelos;
    INSERT INTO "Referencia" SELECT codigo, 'variante' FROM piezas;
    INSERT INTO "Producto" (codigo,nombre,descripcion,categoria,subtipo,unidad,estado)
      SELECT codigo,nombre,descripcion,categoria,subtipo,unidad,'publicado' FROM modelos;
    INSERT INTO "Variante" (codigo,producto,material,disponibilidad)
      SELECT codigo,producto,material,disponibilidad FROM piezas;
    INSERT INTO "Imagen" (variante,orden,ruta,alt)
      SELECT codigo,0,ruta,alt FROM piezas;
  END IF;

  IF (SELECT count(*) FROM modelos) <> 15 OR (SELECT count(*) FROM piezas) <> 33
    OR (SELECT count(*) FROM "Variante" WHERE producto IN (SELECT codigo FROM modelos)) <> 33
    OR (SELECT count(*) FROM "Imagen" WHERE variante IN (SELECT codigo FROM piezas)
        OR producto IN (SELECT codigo FROM modelos)) <> 33
    OR EXISTS (
      SELECT codigo,nombre,descripcion,categoria,subtipo,unidad FROM modelos
      EXCEPT SELECT codigo,nombre,descripcion,categoria,subtipo,unidad FROM "Producto" WHERE estado='publicado'
    ) OR EXISTS (
      SELECT codigo,producto,material,disponibilidad,ruta,alt FROM piezas
      EXCEPT SELECT v.codigo,v.producto,v.material,v.disponibilidad,i.ruta,i.alt
        FROM "Variante" v JOIN "Imagen" i ON i.variante=v.codigo
        WHERE v.talle IS NULL AND v."precioCentavos" IS NULL AND i.orden=0
    ) THEN
    RAISE EXCEPTION 'La muestra no coincide con el catálogo. Revisá los códigos antes de continuar.';
  END IF;
END;
$$;
COMMIT;
SELECT 'Muestra verificada: 15 diseños, 33 variantes y 33 fotos.';
