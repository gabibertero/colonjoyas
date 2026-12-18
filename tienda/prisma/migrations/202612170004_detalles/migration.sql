CREATE OR REPLACE VIEW catalogo."PiezaPublica" AS
SELECT v.codigo, p.nombre, p.descripcion, p.categoria, p.subtipo, v.material,
       v.disponibilidad::text AS disponibilidad, i.ruta, i.alt,
       v.producto, v.talle::text AS talle
FROM catalogo."Producto" p
JOIN catalogo."Variante" v ON v.producto = p.codigo
JOIN LATERAL (
  SELECT ruta, alt FROM catalogo."Imagen"
  WHERE variante = v.codigo OR producto = p.codigo
  ORDER BY variante NULLS LAST, orden LIMIT 1
) i ON true
WHERE p.estado = 'publicado';
