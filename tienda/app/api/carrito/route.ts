import { leerLineas, type Cotizacion } from "../../../src/catalogo/carrito";
import { fichaMarea } from "../../../src/catalogo/marea";

const unidadesDeEnsayo = new Map([["AN-01-16", 2], ["AN-01-18", 3]]);
const headers = { "Cache-Control": "no-store" };

export function GET(request: Request) {
  const datos = new URL(request.url).searchParams.get("lineas");
  let seleccion;
  try {
    seleccion = datos && datos.length <= 512 ? leerLineas(JSON.parse(datos)) : null;
  } catch {
    seleccion = null;
  }
  if (!seleccion) return Response.json({ error: "Selección inválida." }, { status: 400, headers });

  const lineas: Cotizacion["lineas"] = seleccion.map(linea => {
    const variante = fichaMarea.variantes.find(v => v.codigo === linea.codigo);
    const precioCentavos = variante?.precioCentavos ?? null;
    const unidades = unidadesDeEnsayo.get(linea.codigo);
    const estado = unidades === undefined || !variante ? "no-ofrecida"
      : precioCentavos === null ? "sin-precio"
      : linea.cantidad > unidades ? "sin-disponibilidad" : "vigente";
    return {
      ...linea, precioCentavos, estado,
      subtotalCentavos: estado === "vigente" && precioCentavos !== null ? precioCentavos * linea.cantidad : 0,
    };
  });
  const cotizacion: Cotizacion = {
    moneda: "ARS", lineas,
    totalCentavos: lineas.reduce((suma, linea) => suma + linea.subtotalCentavos, 0),
  };
  return Response.json(cotizacion, { headers });
}
