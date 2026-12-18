"use client";

import GuiaMedidas from "./guia-medidas";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Pieza } from "../src/catalogo/lectura";
import { categorias, materiales } from "../src/catalogo/modelo";
import { buscarPiezas } from "../src/catalogo/busqueda";

function mostrarTalle(talle: string) {
  return talle.replace(".", ",");
}

function Ficha({ pieza, variantes }: { pieza: Pieza; variantes: Pieza[] }) {
  const ficha = useRef<HTMLDialogElement>(null);
  const consulta = useRef<HTMLDialogElement>(null);
  const [seleccion, elegir] = useState(pieza.codigo);
  const variante = variantes.find(v => v.codigo === seleccion) ?? pieza;
  const { nombre, material, codigo, disponibilidad, ruta, alt, talle } = variante;
  const medida = talle === null ? "" : mostrarTalle(talle);
  const aviso = disponibilidad === "por_encargo" ? "Por encargo" :
    disponibilidad === "agotada" ? "Agotado" : "Disponibilidad a confirmar";
  return <>
    <button className="pieza" data-pieza={pieza.codigo} aria-haspopup="dialog"
      onClick={() => { elegir(pieza.codigo); ficha.current?.showModal(); }}>
      <Image src={pieza.ruta} alt="" width={480} height={480} unoptimized />
      <span>{nombre}</span>{pieza.material}
    </button>
    <dialog ref={ficha} aria-label={nombre} className="ficha">
      <form method="dialog"><button className="cerrar">Cerrar ficha ×</button></form>
      <Image src={ruta} alt={alt} width={480} height={480} unoptimized />
      <p className="serie">{pieza.subtipo ?? pieza.categoria} · {material}</p>
      <h2>{nombre}</h2>
      <p>{pieza.descripcion}</p>
      {variantes.length > 1 ? (
        <label className="variante">Variante
          <select value={codigo} onChange={e => elegir(e.target.value)}>
            {variantes.map(v => (
              <option key={v.codigo} value={v.codigo}>
                {v.talle === null ? v.material : `${v.material} · talle ${mostrarTalle(v.talle)}`}
              </option>
            ))}
          </select>
        </label>
      ) : medida && <p>Talle {medida}</p>}
      <GuiaMedidas consultar={() => consulta.current?.showModal()} />
      <p className="estado">{aviso} · Consultar precio</p>
      <button aria-haspopup="dialog" onClick={() => consulta.current?.showModal()}>Consultar por WhatsApp</button>
      <p className="aviso">Vista previa sin envío ni reserva.</p>
      <p className="aviso" aria-live="polite">Ref. {codigo}</p>
      <dialog ref={consulta} aria-label="Vista previa">
        <h2>Vista previa</h2>
        <p>Hola, me interesa {nombre} de {material}{medida && `, talle ${medida}`} ({codigo}). ¿Me confirman el precio y la disponibilidad?</p>
        <p className="aviso">Esta demo no envía mensajes ni reserva la pieza.</p>
        <form method="dialog"><button>Volver a la ficha</button></form>
      </dialog>
    </dialog>
  </>;
}

export default function Catalogo({ piezas }: { piezas: Pieza[] }) {
  const [categoria, filtrar] = useState("");
  const [metal, elegir] = useState("");
  const [texto, buscar] = useState("");
  const [limite, mostrar] = useState(8);
  const porProducto = Map.groupBy(piezas, p => p.producto);
  const coincide = buscarPiezas(texto);
  const resultados = piezas.filter(p =>
    (!categoria || categoria === p.categoria) && (!metal || metal === p.material) && coincide(p)
  );
  return <>
    <div className="filtros" onChange={() => mostrar(8)}>
      <label>Categoría<select value={categoria} onChange={e => filtrar(e.target.value)}>
        <option value="">Todas las categorías</option>
        {categorias.map(c => <option key={c}>{c}</option>)}
      </select></label>
      <label>Material<select value={metal} onChange={e => elegir(e.target.value)}>
        <option value="">Todos los materiales</option>
        {materiales.map(m => <option key={m}>{m}</option>)}
      </select></label>
      <label>Buscar<input type="search" placeholder="Nombre o código" value={texto}
        onChange={e => buscar(e.target.value)} /></label>
      <button onClick={() => { filtrar(""); elegir(""); buscar(""); mostrar(8); }}>Limpiar filtros</button>
    </div>
    <p role="status">{resultados.length ? resultados.length === 1 ? "1 pieza" : resultados.length + " piezas"
      : "No encontramos piezas. Probá con otro nombre o limpiá los filtros."}</p>
    <div className="grilla">
      {resultados.slice(0, limite).map(p => (
        <Ficha pieza={p} variantes={porProducto.get(p.producto) ?? [p]} key={p.codigo} />
      ))}
    </div>
    {limite < resultados.length && <button className="mas" onClick={() => mostrar(limite + 8)}>Ver más joyas</button>}
  </>;
}
