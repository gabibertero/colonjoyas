import Image from "next/image";
import { fichaMarea } from "../../src/catalogo/marea";
import { notFound } from "next/navigation";
import Consulta from "../consulta";

export default function Ficha() {
  if (!fichaMarea) notFound();
  const [primera] = fichaMarea.variantes;
  const [foto] = primera.imagenes;
  return <>
    <header>
      <span>Córdoba, Argentina</span>
      <Image src="/colon.png" alt="Colón Joyas" width={84} height={84} unoptimized />
      <span>Demo privada</span>
    </header>
    <main>
      <Image className="foto" src={foto.ruta} alt={foto.alt} width={1024} height={1024} preload unoptimized />
      <article>
        <p className="serie">{`${fichaMarea.categoria} · ${primera.material}`}</p>
        <h1>{fichaMarea.nombre}</h1>
        <Consulta ficha={fichaMarea}>
          <p className="detalle">Dos curvas de plata se encuentran en una banda ancha. El acabado pulido refleja la luz con cada movimiento de la mano.</p>
        </Consulta>
      </article>
    </main>
  </>;
}
export const metadata = { title: "Anillo Marea · Colón Joyas" };
