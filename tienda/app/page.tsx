import Image from "next/image";
import Consulta from "./consulta";

export default function Ficha() {
  return <>
    <header>
      <span>Córdoba, Argentina</span>
      <Image src="/colon.png" alt="Colón Joyas" width={84} height={84} unoptimized />
      <span>Demo privada</span>
    </header>
    <main>
      <Image className="foto" src="/an-01.jpg" alt="Anillo de plata con dos curvas pulidas que se cruzan en el frente" width={1024} height={1024} preload unoptimized />
      <article>
        <p className="serie">Anillos · Plata</p>
        <h1>Anillo Marea</h1>
        <p className="precio">$50.000 <small>ARS</small></p>
        <p className="detalle">Dos curvas de plata se encuentran en una banda ancha. El acabado pulido refleja la luz con cada movimiento de la mano.</p>
        <Consulta />
      </article>
    </main>
  </>;
}
