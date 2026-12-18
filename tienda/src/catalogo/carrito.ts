export const claveCarrito = "colon-carrito-ensayo-v1";
export const maxCantidad = 99;
export type Linea = { codigo: string; cantidad: number };
export type Cotizacion = {
  moneda: "ARS";
  totalCentavos: number;
  lineas: (Linea & {
    precioCentavos: number | null;
    subtotalCentavos: number;
    estado: "vigente" | "sin-disponibilidad" | "sin-precio" | "no-ofrecida";
  })[];
};

export function leerLineas(valor: unknown): Linea[] | null {
  if (!Array.isArray(valor) || valor.length > 2) return null;
  const codigos = new Set<string>();
  const lineas: Linea[] = [];
  for (const linea of valor) {
    if (!linea || typeof linea.codigo !== "string" || !/^[A-Z0-9-]{1,32}$/.test(linea.codigo) ||
      codigos.has(linea.codigo) || !Number.isInteger(linea.cantidad) ||
      linea.cantidad < 1 || linea.cantidad > maxCantidad) return null;
    codigos.add(linea.codigo);
    lineas.push({ codigo: linea.codigo, cantidad: linea.cantidad });
  }
  return lineas;
}
