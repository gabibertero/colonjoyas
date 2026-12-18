"use client";

import { useId, useRef, useState } from "react";

const metodos = [
  {
    titulo: "Diámetro de un anillo o alianza",
    dibujo: "M48 32a20 20 0 1 0 40 0a20 20 0 1 0-40 0 M54 32h28m-23-4-5 4 5 4m18-8 5 4-5 4",
    alt: "Flecha que cruza el centro del anillo entre sus dos bordes interiores.",
    texto: "Elegí un anillo circular que te quede cómodo en el mismo dedo y mano. Medí en milímetros por el centro, de borde interno a borde interno.",
  },
  {
    titulo: "Contorno del dedo",
    dibujo: "M54 53V15q0-10 10-10t10 10v38M46 38h36v8H46zm58 0h43v8h-43zm30 0v8",
    alt: "Tira alrededor del dedo y, al lado, la misma tira extendida con la marca del cruce.",
    texto: "Rodeá la base del dedo con una tira de papel de 5 mm de ancho sin apretar. Comprobá que pase el nudillo, marcá el cruce y medí en mm desde el extremo hasta la marca. Repetí con la mano templada. Si las medidas difieren o la alianza es ancha, consultá al taller.",
  },
  {
    titulo: "Cadenas y collares",
    dibujo: "M24 18q44 63 88 0M24 18q44 74 88 0M24 18q44 85 88 0M24 18q44 96 88 0M24 18q44 107 88 0M24 18q44 118 88 0M24 18q44 129 88 0",
    alt: "Siete curvas muestran cómo aumenta la caída de un collar a medida que aumenta el largo.",
    texto: "Abrí la cadena y extendela sin estirar. Medí en centímetros de punta a punta con el cierre incluido. Anotá el extensor por separado. Probá con un cordón para ver cómo cae.",
    pie: "De menor a mayor caída, 35, 40, 45, 50, 55, 60 y 70 cm. La caída es orientativa.",
  },
  {
    titulo: "Pulseras y esclavas rígidas",
    dibujo: "M21 12h45v44H21zm-7 17h59v10H14zm79 10V23q0-7 6-7t6 7V11q0-6 6-6t6 6v15l9-6q6-2 7 4l-12 18v12H99V43zm-6-6h51v8H87z",
    alt: "Cinta alrededor de la muñeca y cinta alrededor de la parte más ancha de la mano con el pulgar recogido.",
    texto: "Medí en cm el contorno de la muñeca sin ajustar y elegí si la preferís ceñida, normal u holgada. Para una esclava rígida cerrada, medí también en cm la parte más ancha de la mano con el pulgar recogido, o el diámetro interior de una esclava circular que te pase bien. Indicá qué mediste.",
  },
];

export default function GuiaMedidas({ consultar }: { consultar?: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const avisoId = useId();
  const [metodo, cambiarMetodo] = useState("Diámetro interior");
  const [medida, cambiarMedida] = useState("");
  const entrada = medida.trim();
  const valor = Number(entrada.replace(",", "."));
  const valida = /^\d+(?:[.,]\d+)?$/.test(entrada) && Number.isFinite(valor) && valor > 0;
  const error = entrada !== "" && !valida;

  function limpiarMedida() {
    cambiarMetodo("Diámetro interior");
    cambiarMedida("");
  }

  return <>
    <button type="button" className="abrir-guia" aria-haspopup="dialog"
      onClick={event => {
        event.currentTarget.focus();
        const guia = dialogo.current;
        if (guia) {
          limpiarMedida();
          guia.showModal();
          guia.scrollTop = 0;
        }
      }}>
      Guía de medidas
    </button>
    <dialog ref={dialogo} className="guia-medidas" aria-label="Guía de medidas" onClose={limpiarMedida}>
      <form method="dialog"><button autoFocus>Cerrar guía</button></form>
      <h2>Guía de medidas</h2>
      {metodos.map(({ titulo, dibujo, alt, texto, pie }) => (
        <section key={titulo}>
          <h3>{titulo}</h3>
          <figure>
            <svg role="img" aria-label={alt} viewBox={pie ? "0 0 156 88" : "0 0 156 60"}
              fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
              <path d={dibujo} />
            </svg>
            {pie && <figcaption>{pie}</figcaption>}
          </figure>
          <p>{texto}</p>
        </section>
      ))}
      <section className="medir-anillo">
        <h3>Medida para anillos y alianzas</h3>
        <p>El taller todavía debe validar la tabla de talles. Consultá para confirmar tu talle.</p>
        <label>Método
          <select value={metodo} onChange={event => {
            cambiarMetodo(event.target.value);
            cambiarMedida("");
          }}>
            <option>Diámetro interior</option>
            <option>Contorno del dedo</option>
          </select>
        </label>
        <label>Medida en mm
          <input type="text" inputMode="decimal" autoComplete="off" value={medida}
            aria-invalid={error || undefined} aria-describedby={avisoId}
            onChange={event => cambiarMedida(event.target.value)} />
        </label>
        <p id={avisoId} role="status">
          {error ? "Ingresá un número mayor que cero, con coma o punto para los decimales." :
            valida ? `${metodo} · ${entrada.replace(".", ",")} mm` : "Podés usar coma o punto decimal."}
        </p>
        {consultar ? <button type="button" aria-haspopup="dialog" onClick={() => {
          dialogo.current?.close();
          consultar();
        }}>Consultar talle</button> : <p>Para consultar, abrí la ficha de una pieza.</p>}
      </section>
    </dialog>
  </>;
}
