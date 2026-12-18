UPDATE catalogo."Variante" SET disponibilidad='disponible' WHERE codigo='ENS001';
BEGIN;
INSERT INTO catalogo."Variante" (codigo,producto,material) VALUES ('ENS002','MODELO','Oro');
INSERT INTO catalogo."Imagen" (variante,orden,ruta,alt) VALUES ('ENS002',0,'/otro-ensayo.jpg','Ensayo');
COMMIT;

DO $$
BEGIN
  IF (SELECT disponibles FROM catalogo.mover_inventario_ensayo('ENS001','entrada',1)) IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION 'La entrada no dejó una unidad disponible';
  END IF;
  BEGIN
    PERFORM catalogo.mover_inventario_ensayo('ENS001','salida',2);
    RAISE EXCEPTION 'Aceptó una salida superior a las existencias';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    PERFORM catalogo.mover_inventario_ensayo('ENS002','liberacion',1);
    RAISE EXCEPTION 'Aceptó liberar una unidad sin retención';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF (SELECT count(*) FROM catalogo."MovimientoInventarioEnsayo") <> 1 THEN
    RAISE EXCEPTION 'Un movimiento rechazado dejó registro';
  END IF;
  IF (SELECT count(*) FROM catalogo."InventarioEnsayo") <> 1 THEN
    RAISE EXCEPTION 'La migración no debe inicializar stock para otras variantes';
  END IF;
  IF has_table_privilege('cj_lector','catalogo."InventarioEnsayo"','SELECT') OR
     has_table_privilege('cj_lector','catalogo."MovimientoInventarioEnsayo"','SELECT') OR
     has_function_privilege('cj_lector','catalogo.mover_inventario_ensayo(text,catalogo."TipoMovimientoInventarioEnsayo",integer)','EXECUTE') THEN
    RAISE EXCEPTION 'El lector tiene acceso privado a inventario';
  END IF;
END $$;

-- A failure in the movement log must also roll back the balance update.
ALTER TABLE catalogo."MovimientoInventarioEnsayo"
  ADD CONSTRAINT "FalloSinteticoDeEnsayo" CHECK (cantidad <> 9);
DO $$
DECLARE
  restriccion text;
BEGIN
  BEGIN
    PERFORM catalogo.mover_inventario_ensayo('ENS001','entrada',9);
    RAISE EXCEPTION 'Se esperaba el fallo del registro';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS restriccion = CONSTRAINT_NAME;
    IF restriccion <> 'FalloSinteticoDeEnsayo' THEN RAISE; END IF;
  END;
  IF (SELECT existencia FROM catalogo."InventarioEnsayo" WHERE variante='ENS001') IS DISTINCT FROM 1
     OR (SELECT count(*) FROM catalogo."MovimientoInventarioEnsayo") <> 1 THEN
    RAISE EXCEPTION 'El fallo del registro dejó un cambio parcial';
  END IF;
END $$;
ALTER TABLE catalogo."MovimientoInventarioEnsayo" DROP CONSTRAINT "FalloSinteticoDeEnsayo";

SET ROLE cj_lector;
DO $$
BEGIN
  IF (SELECT disponibilidad FROM catalogo."PiezaPublica" WHERE codigo='ENS001') IS DISTINCT FROM 'disponible' THEN
    RAISE EXCEPTION 'La disponibilidad manual cambió para el lector';
  END IF;
END $$;
RESET ROLE;
