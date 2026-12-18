import GuiaMedidas from "./guia-medidas";
import Image from "next/image";
import { leerPiezas } from "../src/catalogo/lectura";
import Catalogo from "./catalogo";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const piezas = await leerPiezas().catch(() => {
    console.error("No se pudo leer el catálogo de ensayo.");
    return null;
  });
  return <>
    <header>
      <span>Córdoba, Argentina</span>
      <Image src="/colon.png" alt="Colón Joyas" width={84} height={84} unoptimized />
      <span>Demo privada</span>
    </header>
    <nav className="menu-catalogo" aria-label="Menú del catálogo"><GuiaMedidas /></nav>
    <main className="catalogo">
      <p className="serie">Colón Joyas · Córdoba</p>
      <h1>Catálogo de joyas</h1>
      {piezas === null
        ? <p role="alert">No pudimos cargar las joyas. <a href="/">Reintentar</a></p>
        : piezas.length ? <Catalogo piezas={piezas} /> : <p>Aún no hay piezas publicadas.</p>}
      <a className="marea" href="/marea">Probar talles con el anillo Marea</a>
    </main>
  </>;
}
