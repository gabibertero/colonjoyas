import type { Pieza } from "./lectura";

const normalizar = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();

const tipos = new Map<string, string>();
for (const [singular, plural] of [
  ["anillo", "Anillos"], ["alianza", "Alianzas"], ["cadena", "Cadenas"],
  ["pulsera", "Pulseras"], ["aro", "Aros"], ["dije", "Dijes"],
  ["collar", "Collares"], ["tobillera", "Tobilleras"], ["conjunto", "Conjuntos"],
  ["cruz", "Cruces"], ["medalla", "Medallas"],
]) {
  tipos.set(singular, plural);
  tipos.set(normalizar(plural), plural);
}

export function buscarPiezas(texto: string) {
  const palabras = normalizar(texto).replace(/\s+/g, " ")
    .match(/\bplata y oro\b|\S+/g)?.filter(p => p !== "de") ?? [];

  return (pieza: Pieza) => palabras.every(palabra => {
    const tipo = tipos.get(palabra);
    if (tipo) return pieza.categoria === tipo || pieza.subtipo === tipo;
    if (["oro", "plata", "plata y oro"].includes(palabra)) return normalizar(pieza.material) === palabra;
    return normalizar([pieza.nombre, pieza.categoria, pieza.subtipo, pieza.material,
      pieza.codigo, pieza.anterior].join(" ")).includes(palabra);
  });
}
