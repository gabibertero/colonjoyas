-- Verificación reversible sobre la muestra de colon-test.
BEGIN;
UPDATE catalogo."Variante" SET talle = 17.5 WHERE codigo = 'CJD003';
UPDATE catalogo."Producto" SET estado = 'borrador' WHERE codigo = 'DEM-ANILLO-SOLITARIO';
SET LOCAL ROLE cj_lector;
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM catalogo."PiezaPublica"
      WHERE codigo = 'CJD003' AND producto = 'DEM-DIJE-GOTA' AND talle = '17.5')
    OR NOT EXISTS (SELECT FROM catalogo."PiezaPublica" WHERE codigo = 'CJD002' AND talle IS NULL)
    OR EXISTS (SELECT FROM catalogo."PiezaPublica" WHERE codigo = 'CJAN001')
    OR has_table_privilege(current_user, 'catalogo."Producto"', 'SELECT')
    OR has_table_privilege(current_user, 'catalogo."Variante"', 'SELECT')
    OR has_table_privilege(current_user, 'catalogo."PiezaPublica"', 'INSERT,UPDATE,DELETE')
  THEN RAISE EXCEPTION 'Revisar permisos y visibilidad de las piezas'; END IF;
END $$;
ROLLBACK;
