import { test, expect } from "@playwright/test";
import { fichasPublicas, materiales, validarCatalogo, type Producto, type Variante } from "../src/catalogo/modelo";
import { marea } from "../src/catalogo/marea";

const base = marea.variantes[0];
const pieza: Producto = {
  ...marea, codigo: "DJ-01", nombre: "Dije", categoria: "Dijes",
  variantes: [{ ...base, codigo: "DJ-01-P", talle: null, disponibilidad: "disponible" }],
};

function proyectar(cambios: Partial<Variante>) {
  return fichasPublicas([{ ...pieza, variantes: [{ ...pieza.variantes[0], ...cambios }] }])[0].variantes[0];
}

test("el par por encargo se cotiza como unidad sin talles personales", () => {
  const [par] = fichasPublicas([{
    ...pieza, codigo: "AL-01", nombre: "Unión", categoria: "Alianzas", unidad: "par",
    variantes: [{ ...base, codigo: "AL-01-O", material: "Oro", disponibilidad: "por_encargo",
      precioCentavos: null, talle: null }],
  }]);
  expect(par.unidad).toBe("par");
  expect(par.variantes).toHaveLength(1);
  expect(par.variantes[0]).toMatchObject({ aviso: "Por encargo", talle: null, precioCentavos: null });
});

test("la pieza única requiere confirmación del local incluso si figuraba disponible", () => {
  for (const disponibilidad of ["desconocida", "disponible"] as const) {
    const v = proyectar({ disponibilidad });
    expect(v.aviso).toBe("Disponibilidad a confirmar");
    expect(v).not.toHaveProperty("disponibilidad");
  }
  expect(proyectar({ disponibilidad: "agotada" }).aviso).toBe("Agotado");
  expect(proyectar({ precioCentavos: null }).precioCentavos).toBeNull();
  expect(proyectar({ precioCentavos: 0 }).precioCentavos).toBe(0);
});

test("tres materiales, fotos propias ordenadas y respaldo del producto", () => {
  const fotos = [{ ruta: "/frente.jpg", alt: "Frente" }, { ruta: "/lado.jpg", alt: "Perfil" }];
  const [dije] = fichasPublicas([{ ...pieza, variantes: materiales.map((material, i) => ({
    ...pieza.variantes[0], material, codigo: ["D-O", "D-P", "D-M"][i], imagenes: i ? [] : fotos,
  })) }]);
  expect(dije.variantes.map(v => v.material)).toEqual(materiales);
  expect(dije.variantes[0].imagenes).toEqual(fotos);
  expect(dije.variantes[1].imagenes).toEqual(pieza.imagenes);
});

test("las fotos de producto y variante exponen solo la ruta y el texto alternativo", () => {
  const foto = { ruta: "/anillo.jpg", alt: "Anillo", notaInterna: "Ejemplo privado" };
  for (const imagenes of [[], [foto]]) {
    const [ficha] = fichasPublicas([{ ...pieza, imagenes: [foto],
      variantes: [{ ...pieza.variantes[0], imagenes }] }]);
    expect(ficha.variantes[0].imagenes).toEqual([{ ruta: foto.ruta, alt: foto.alt }]);
  }
});

test("reordenar conserva códigos y los estados privados quedan fuera", () => {
  const fichas = fichasPublicas([pieza, { ...marea, variantes: [...marea.variantes].reverse() }]);
  expect(fichas[1].variantes.map(v => [v.talle, v.codigo])).toEqual([[18, "AN-01-18"], [16, "AN-01-16"]]);
  for (const estado of ["borrador", "archivado"] as const)
    expect(fichasPublicas([{ ...marea, estado }])).toEqual([]);
});

test("rechaza códigos repetidos o inválidos, importes y talles imposibles", () => {
  expect(() => validarCatalogo([pieza, pieza])).toThrow(/duplicado/);
  expect(() => validarCatalogo([marea, { ...pieza, variantes: [base] }])).toThrow(/duplicado/);
  expect(() => validarCatalogo([{ ...marea, variantes: [base, { ...base, codigo: "OTRO" }] }])).toThrow(/repetida/);
  expect(() => proyectar({ codigo: pieza.codigo })).toThrow(/duplicado/);
  expect(() => proyectar({ codigo: " " })).toThrow(/Código/);
  for (const precioCentavos of [-1, 1.7, Infinity, Number.MAX_SAFE_INTEGER + 1])
    expect(() => proyectar({ precioCentavos })).toThrow(/Precio/);
  for (const talle of [0, -1, NaN]) expect(() => proyectar({ talle })).toThrow(/Talle/);
  expect(() => validarCatalogo([{ ...pieza, variantes: [] }])).toThrow(/variantes/);
  expect(() => proyectar({ imagenes: [{ ruta: "/oro.jpg", alt: "" }] })).toThrow(/Imagen/);
});

test("medallas y cruces solo se clasifican dentro de Dijes", () => {
  for (const subtipo of ["Medallas", "Cruces"] as const) {
    expect(fichasPublicas([{ ...pieza, subtipo }])[0]).toMatchObject({ categoria: "Dijes", subtipo });
    expect(() => validarCatalogo([{ ...marea, subtipo }])).toThrow(/Subtipo/);
  }
  expect(() => validarCatalogo([{ ...pieza, categoria: "Medallas y cruces" } as unknown as Producto]))
    .toThrow(/Producto/);
});
