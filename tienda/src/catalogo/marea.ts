import { fichasPublicas, type Producto } from "./modelo";

export const marea: Producto = {
  codigo: "AN-01",
  nombre: "Anillo Marea",
  categoria: "Anillos",
  unidad: "pieza",
  estado: "publicado",
  imagenes: [{
    ruta: "/an-01.jpg",
    alt: "Anillo de plata con dos curvas pulidas que se cruzan en el frente",
  }],
  variantes: [
    { codigo: "AN-01-16", material: "Plata", talle: 16, precioCentavos: 5000000, disponibilidad: "desconocida", imagenes: [] },
    { codigo: "AN-01-18", material: "Plata", talle: 18, precioCentavos: 5000000, disponibilidad: "desconocida", imagenes: [] },
  ],
};

// La ficha de ensayo ofrece un único material y una foto común para ambos talles.
export const [fichaMarea] = fichasPublicas([marea]);
