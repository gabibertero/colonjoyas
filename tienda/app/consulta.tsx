"use client";

import CarritoEnsayo from "./carrito-ensayo";
import GuiaMedidas from "./guia-medidas";
import { useEffect, useRef, useState } from "react";
import type { fichaMarea } from "../src/catalogo/marea";

export default function Consulta({ ficha, children }: { ficha: typeof fichaMarea; children: React.ReactNode }) {
  const [lista, habilitar] = useState(false);
  useEffect(() => habilitar(true), []);
  const [seleccion, elegir] = useState<string | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const variante = ficha.variantes.find(v => v.codigo === seleccion);
  const codigo = variante?.codigo ?? ficha.codigo;
  const talle = variante?.talle;
  const opciones = [...ficha.variantes, null];
  const primero = ficha.variantes[0].precioCentavos;
  const comun = ficha.variantes.every(v => v.precioCentavos === primero) ? primero : null;
  const precio = variante ? variante.precioCentavos : comun;

  return <>
    <p className="precio">{precio === null ? "Consultar precio" :
      <>{`$${(precio / 100).toLocaleString("es-AR")}`} <small>ARS</small></>}</p>
    {children}
    <fieldset disabled={!lista}>
      <legend>Talle</legend>
      <div className="opciones">
        {opciones.map(valor =>
          <label key={valor?.codigo ?? "consulta"}>
            <input type="radio" name="talle" checked={(valor?.codigo ?? null) === seleccion}
              onChange={() => elegir(valor?.codigo ?? null)} />
            <span>{valor?.talle ?? "No sé mi talle"}</span>
          </label>
        )}
      </div>
    </fieldset>
    <GuiaMedidas consultar={() => dialogo.current?.showModal()} />
    <div className="estado">
      <span>{variante?.aviso ?? "Disponibilidad a confirmar"}</span>
      <span aria-live="polite">Ref. {codigo}</span>
    </div>
    <button disabled={!lista} aria-haspopup="dialog" onClick={() => dialogo.current?.showModal()}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M4.3 17A9.3 9.3 0 1 1 8 20.5L2.5 22Z"/>
        <path d="M7.5 8.5c0 4 4 8 8 8l1.5-2.3-3-1.4-1 1a8 8 0 0 1-3-3l1-1L9.6 7Z" strokeLinejoin="round"/>
      </svg>
      Consultar por WhatsApp
    </button>
    <p className="aviso">Pieza ficticia. Solo verás una vista previa, sin envío ni reserva.</p>
    <CarritoEnsayo seleccion={seleccion} ficha={ficha} />
    <dialog ref={dialogo} aria-labelledby="titulo" aria-describedby="mensaje aviso">
      <h2 id="titulo">Vista previa</h2>
      <p id="mensaje">Hola, me interesa el anillo Marea de plata ({codigo}). {talle
        ? "¿Tienen disponible el talle " + talle + "?"
        : "¿Me ayudan a elegir el talle y confirmar la disponibilidad?"}</p>
      <p id="aviso">Esta demo no envía mensajes ni reserva la pieza.</p>
      <form method="dialog"><button>Volver a la ficha</button></form>
    </dialog>
  </>;
}
