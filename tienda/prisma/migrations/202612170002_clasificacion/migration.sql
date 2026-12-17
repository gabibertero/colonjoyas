BEGIN;
SET LOCAL search_path = catalogo;
INSERT INTO "Categoria" VALUES ('Anillos'),('Alianzas'),('Cadenas'),('Pulseras'),('Aros'),('Dijes'),('Collares'),('Tobilleras'),('Conjuntos');
INSERT INTO "Subcategoria" (categoria,nombre) VALUES ('Dijes','Medallas'),('Dijes','Cruces');
INSERT INTO "Material" VALUES ('Oro'),('Plata'),('Plata y oro');
COMMIT;
