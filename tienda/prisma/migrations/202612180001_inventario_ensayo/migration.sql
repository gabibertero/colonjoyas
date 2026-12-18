BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TYPE catalogo."TipoMovimientoInventarioEnsayo" AS ENUM ('entrada', 'salida', 'retencion', 'liberacion');

CREATE TABLE catalogo."InventarioEnsayo" (
    variante text PRIMARY KEY REFERENCES catalogo."Variante"(codigo) ON DELETE RESTRICT ON UPDATE RESTRICT,
    existencia integer NOT NULL DEFAULT 0,
    reservadas integer NOT NULL DEFAULT 0,
    CONSTRAINT "InventarioEnsayo_saldo_valido" CHECK (reservadas >= 0 AND existencia >= reservadas)
);

CREATE TABLE catalogo."MovimientoInventarioEnsayo" (
    id bigserial PRIMARY KEY,
    variante text NOT NULL REFERENCES catalogo."InventarioEnsayo"(variante) ON DELETE RESTRICT ON UPDATE RESTRICT,
    tipo catalogo."TipoMovimientoInventarioEnsayo" NOT NULL,
    cantidad integer NOT NULL CHECK (cantidad > 0),
    "registradoEn" timestamptz(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "MovimientoInventarioEnsayo_variante_id_idx"
    ON catalogo."MovimientoInventarioEnsayo"(variante, id);

CREATE FUNCTION catalogo.mover_inventario_ensayo(
    codigo_variante text, clase catalogo."TipoMovimientoInventarioEnsayo", unidades integer
) RETURNS TABLE (existencia integer, reservadas integer, disponibles integer)
LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog
AS $$
BEGIN
    IF codigo_variante IS NULL OR clase IS NULL OR unidades IS NULL OR unidades <= 0 THEN
        RAISE EXCEPTION 'Indicar variante, tipo y cantidad positiva' USING ERRCODE = '22023';
    END IF;

    INSERT INTO catalogo."InventarioEnsayo" (variante)
    VALUES (codigo_variante) ON CONFLICT (variante) DO NOTHING;

    -- El UPDATE serializa las escrituras de una misma variante y calcula desde el saldo vigente.
    UPDATE catalogo."InventarioEnsayo" AS i
    SET existencia = i.existencia + CASE clase WHEN 'entrada' THEN unidades WHEN 'salida' THEN -unidades ELSE 0 END,
        reservadas = i.reservadas + CASE clase WHEN 'retencion' THEN unidades WHEN 'liberacion' THEN -unidades ELSE 0 END
    WHERE i.variante = codigo_variante
    RETURNING i.existencia, i.reservadas INTO STRICT existencia, reservadas;

    INSERT INTO catalogo."MovimientoInventarioEnsayo" (variante, tipo, cantidad)
    VALUES (codigo_variante, clase, unidades);

    disponibles := existencia - reservadas;
    RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION catalogo.mover_inventario_ensayo(text, catalogo."TipoMovimientoInventarioEnsayo", integer) FROM PUBLIC;
REVOKE ALL ON TABLE catalogo."InventarioEnsayo", catalogo."MovimientoInventarioEnsayo" FROM PUBLIC;
COMMIT;
