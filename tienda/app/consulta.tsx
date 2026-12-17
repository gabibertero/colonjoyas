"use client";

import { useEffect, useRef, useState } from "react";

export default function Consulta() {
  const [lista, habilitar] = useState(false);
  useEffect(() => habilitar(true), []);
  const [talle, elegir] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const codigo = talle ? "AN-01-" + talle : "AN-01";

  return <>
    <fieldset disabled={!lista}>
      <legend>Talle</legend>
      <div className="opciones">
        {[16, 18, null].map(valor =>
          <label key={valor ?? "consulta"}>
            <input type="radio" name="talle" checked={talle === valor}
              onChange={() => elegir(valor)} />
            <span>{valor ?? "No sé mi talle"}</span>
          </label>
        )}
      </div>
    </fieldset>
    <div className="estado">
      <span>Disponibilidad a confirmar</span>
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
