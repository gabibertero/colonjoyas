"use client";

import { useEffect, useRef, useState } from "react";
import { claveCarrito, leerLineas, maxCantidad, type Cotizacion, type Linea } from "../src/catalogo/carrito";
import type { fichaMarea } from "../src/catalogo/marea";

const formato = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ars = (centavos: number) => `ARS ${formato.format(centavos / 100)}`;
const avisos = {
  vigente: "",
  "sin-disponibilidad": "No hay disponibilidad para esta cantidad.",
  "sin-precio": "Consultar precio.",
  "no-ofrecida": "Este talle no está disponible para el ensayo.",
};

export default function CarritoEnsayo({ seleccion, ficha }: { seleccion: string | null; ficha: typeof fichaMarea }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  const solicitud = useRef<AbortController | null>(null);
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [lista, setLista] = useState(false);
  const [sinGuardado, setSinGuardado] = useState(false);
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [cambiaron, setCambiaron] = useState<string[]>([]);
  const [estado, setEstado] = useState<"reposo" | "consultando" | "error" | "aceptado">("reposo");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(claveCarrito);
      if (guardado) setLineas(leerLineas(JSON.parse(guardado)) ?? []);
    } catch {
      setSinGuardado(true);
    }
    setLista(true);
    return () => solicitud.current?.abort();
  }, []);

  async function consultar(seleccionActual: Linea[], aceptar = false) {
    solicitud.current?.abort();
    if (!seleccionActual.length) {
      setCotizacion(null);
      setCambiaron([]);
      setEstado("reposo");
      return;
    }
    const control = new AbortController();
    solicitud.current = control;
    setEstado("consultando");
    try {
      const params = new URLSearchParams({ lineas: JSON.stringify(seleccionActual) });
      const respuesta = await fetch("/api/carrito?" + params, {
        cache: "no-store",
        signal: AbortSignal.any([control.signal, AbortSignal.timeout(6000)]),
      });
      if (!respuesta.ok) throw new Error("Cotización no disponible");
      const nueva: Cotizacion = await respuesta.json();
      if (control.signal.aborted) return;
      if (nueva.moneda !== "ARS" || nueva.lineas.length !== seleccionActual.length || nueva.lineas.some((l, i) =>
        l.codigo !== seleccionActual[i].codigo || l.cantidad !== seleccionActual[i].cantidad))
        throw new Error("Cotización incompatible");
      const diferencias = nueva.lineas.filter(l => {
        const anterior = cotizacion?.lineas.find(v => v.codigo === l.codigo);
        return anterior && anterior.precioCentavos !== l.precioCentavos;
      }).map(l => l.codigo);
      const vigente = nueva.lineas.every(l => l.estado === "vigente");
      const aceptada = aceptar && vigente && diferencias.length === 0;
      setCotizacion(nueva);
      setCambiaron(aceptada ? [] : [...new Set([...cambiaron, ...diferencias])]
        .filter(codigo => nueva.lineas.some(l => l.codigo === codigo)));
      setEstado(aceptada ? "aceptado" : "reposo");
    } catch {
      if (!control.signal.aborted) setEstado("error");
    }
  }

  function editar(codigo: string, cambio: number | null) {
    const actual = lineas.find(l => l.codigo === codigo)?.cantidad ?? 0;
    const cantidad = cambio === null ? 0 : actual + cambio;
    if (cantidad < 0 || cantidad > maxCantidad) return;
    const nuevas = actual === 0 ? [...lineas, { codigo, cantidad }]
      : cantidad ? lineas.map(l => l.codigo === codigo ? { codigo, cantidad } : l)
      : lineas.filter(l => l.codigo !== codigo);
    if (cambio === null) cerrar.current?.focus();
    setLineas(nuevas);
    try {
      if (nuevas.length) localStorage.setItem(claveCarrito, JSON.stringify(nuevas));
      else localStorage.removeItem(claveCarrito);
      setSinGuardado(false);
    } catch {
      setSinGuardado(true);
    }
    if (dialogo.current?.open) void consultar(nuevas);
    else {
      setEstado("reposo");
      const talle = ficha.variantes.find(v => v.codigo === codigo)?.talle;
      setMensaje(`Talle ${talle}: ${cantidad} en el carrito de ensayo.`);
    }
  }

  const alLimite = lineas.some(l => l.codigo === seleccion && l.cantidad >= maxCantidad);
  const cotizado = cotizacion && cotizacion.lineas.length === lineas.length &&
    cotizacion.lineas.every((l, i) => l.codigo === lineas[i].codigo && l.cantidad === lineas[i].cantidad);
  const puedeAceptar = estado === "reposo" && cotizado && cotizacion.lineas.every(l => l.estado === "vigente");

  return <section className="carrito-ensayo" aria-label="Selección de ensayo">
    <p>Elegí un talle para probar el carrito.</p>
    <button type="button" disabled={!lista || !seleccion || alLimite}
      onClick={() => seleccion && editar(seleccion, 1)}>Agregar al carrito de ensayo</button>
    <button type="button" className="abrir-guia" disabled={!lista} aria-haspopup="dialog"
      onClick={() => { dialogo.current?.showModal(); void consultar(lineas); }}>
      Ver carrito de ensayo
    </button>
    <p className="aviso" role="status">{mensaje}</p>
    <dialog ref={dialogo} className="carrito-dialogo" aria-labelledby="carrito-titulo"
      onClose={() => { solicitud.current?.abort(); setEstado("reposo"); }}>
      <form method="dialog"><button ref={cerrar} type="submit" className="cerrar">Cerrar carrito ×</button></form>
      <h2 id="carrito-titulo">Carrito de ensayo</h2>
      <p className="aviso">Selección ficticia. No genera pedidos, reservas ni pagos.</p>
      {sinGuardado && <p role="status">No se pudo guardar en este dispositivo. La selección podría perderse al recargar.</p>}
      {lineas.length === 0 ? <p>El carrito está vacío.</p> : <>
        <ul>{lineas.map(({ codigo, cantidad }) => {
          const talle = ficha.variantes.find(v => v.codigo === codigo)?.talle ?? codigo;
          const titulo = `${ficha.nombre} · talle ${talle}`;
          const linea = cotizacion?.lineas.find(l => l.codigo === codigo && l.cantidad === cantidad);
          return <li key={codigo}><div role="group" aria-label={titulo}>
            <strong>{titulo}</strong>
            <p>Cantidad: {cantidad}</p>
            {linea?.estado === "vigente" && linea.precioCentavos !== null &&
              <p>{ars(linea.precioCentavos)} por unidad</p>}
            {linea && linea.estado !== "vigente" && <p>{avisos[linea.estado]}</p>}
            {cambiaron.includes(codigo) && <p>Cambió el precio.</p>}
            <div className="carrito-cantidad">
              <button type="button" disabled={cantidad === 1} aria-label={`Restar una unidad del talle ${talle}`}
                onClick={() => editar(codigo, -1)}>−</button>
              <button type="button" disabled={cantidad === maxCantidad} aria-label={`Sumar una unidad al talle ${talle}`}
                onClick={() => editar(codigo, 1)}>+</button>
              <button type="button" aria-label={`Quitar talle ${talle}`}
                onClick={() => editar(codigo, null)}>Quitar</button>
            </div>
          </div></li>;
        })}</ul>
        <div role="status">
          {estado === "consultando" ? <p>Revalidando precio y disponibilidad…</p> :
            estado === "error" ? <p>No pudimos revalidar el carrito.</p> :
            cotizado && <p>{cotizacion.lineas.every(l => l.estado === "vigente")
              ? "Total estimado: " : "Subtotal de líneas disponibles: "}<strong>{ars(cotizacion.totalCentavos)}</strong></p>}
          {estado === "aceptado" && <p>Total de ensayo aceptado. No se creó ningún pedido ni reserva.</p>}
        </div>
        {estado === "error" && <button type="button" onClick={() => void consultar(lineas)}>Reintentar</button>}
        <button type="button" disabled={!puedeAceptar} onClick={() => void consultar(lineas, true)}>
          {cambiaron.length ? "Aceptar total actualizado" : "Aceptar total de ensayo"}
        </button>
      </>}
    </dialog>
  </section>;
}
