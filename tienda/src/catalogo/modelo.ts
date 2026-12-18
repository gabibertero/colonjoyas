export const materiales = ["Oro", "Plata", "Plata y oro"] as const;
export const categorias = ["Anillos", "Alianzas", "Cadenas", "Pulseras", "Aros", "Dijes",
  "Collares", "Tobilleras", "Conjuntos"] as const;
const estados = ["borrador", "publicado", "archivado"] as const;
const disponibilidad = ["desconocida", "disponible", "agotada", "por_encargo"] as const;

type Imagen = { ruta: string; alt: string };
export type Variante = {
  codigo: string;
  material: typeof materiales[number];
  talle: number | null;
  precioCentavos: number | null;
  disponibilidad: typeof disponibilidad[number];
  imagenes: readonly Imagen[];
};
export type Producto = {
  codigo: string;
  nombre: string;
  categoria: typeof categorias[number];
  subtipo?: "Medallas" | "Cruces";
  unidad: "pieza" | "par" | "conjunto";
  estado: typeof estados[number];
  imagenes: readonly Imagen[];
  variantes: readonly Variante[];
};

function texto(valor: unknown): valor is string {
  return typeof valor === "string" && valor.trim().length > 0;
}

function validarImagenes(imagenes: readonly Imagen[]) {
  if (!Array.isArray(imagenes) || imagenes.some(i =>
    !texto(i.alt) || !texto(i.ruta) || !/^\/[\w/-]+\.(jpg|jpeg|webp|png|avif)$/i.test(i.ruta)
    || i.ruta.includes("//"))) throw new Error("Imagen local o texto alternativo inválido");
}

// Valida el conjunto completo antes de construir las fichas públicas.
export function validarCatalogo(productos: readonly Producto[]) {
  const codigos = new Set<string>();
  function registrar(codigo: string) {
    if (!texto(codigo) || !/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(codigo))
      throw new Error("Código inválido");
    if (codigos.has(codigo)) throw new Error("Código duplicado: " + codigo);
    codigos.add(codigo);
  }

  for (const p of productos) {
    registrar(p.codigo);
    if (!texto(p.nombre) || !categorias.includes(p.categoria) || !estados.includes(p.estado)
      || !["pieza", "par", "conjunto"].includes(p.unidad))
      throw new Error("Producto inválido: " + p.codigo);
    if (p.subtipo !== undefined && (p.categoria !== "Dijes" || !["Medallas", "Cruces"].includes(p.subtipo)))
      throw new Error("Subtipo de dije inválido: " + p.codigo);
    validarImagenes(p.imagenes);
    if (!Array.isArray(p.variantes) || (p.estado === "publicado" && !p.variantes.length))
      throw new Error("Faltan variantes: " + p.codigo);
    const combinaciones = new Set<string>();
    for (const v of p.variantes) {
      registrar(v.codigo);
      if (!materiales.includes(v.material) || !disponibilidad.includes(v.disponibilidad))
        throw new Error("Variante inválida: " + v.codigo);
      if (v.precioCentavos !== null && (!Number.isSafeInteger(v.precioCentavos) || v.precioCentavos < 0))
        throw new Error("Precio inválido: " + v.codigo);
      if (v.talle !== null && (!Number.isFinite(v.talle) || v.talle <= 0))
        throw new Error("Talle inválido: " + v.codigo);
      const combinacion = JSON.stringify([v.material, v.talle]);
      if (combinaciones.has(combinacion)) throw new Error("Variante repetida: " + v.codigo);
      combinaciones.add(combinacion);
      validarImagenes(v.imagenes);
      if (p.estado === "publicado" && !v.imagenes.length && !p.imagenes.length)
        throw new Error("Falta imagen: " + v.codigo);
    }
  }
}

export function fichasPublicas(productos: readonly Producto[]) {
  validarCatalogo(productos);
  return productos.filter(p => p.estado === "publicado").map(p => ({
    codigo: p.codigo, nombre: p.nombre, categoria: p.categoria, subtipo: p.subtipo, unidad: p.unidad,
    variantes: p.variantes.map(v => ({
      codigo: v.codigo, material: v.material, talle: v.talle, precioCentavos: v.precioCentavos,
      imagenes: (v.imagenes.length ? v.imagenes : p.imagenes).map(({ ruta, alt }) => ({ ruta, alt })),
      aviso: v.disponibilidad === "por_encargo" ? "Por encargo" :
        v.disponibilidad === "agotada" ? "Agotado" : "Disponibilidad a confirmar",
    })),
  }));
}
