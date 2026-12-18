# Colón Joyas · Tienda virtual

Tienda virtual para una joyería familiar con taller en Córdoba, Argentina. El catálogo permite explorar piezas por material, categoría y talle, y preparar una consulta con la referencia exacta para que el local pueda identificarla y confirmar disponibilidad.

**Estado: prototipo funcional para pruebas locales con datos ficticios.** La venta sigue siendo presencial y el stock se confirma manualmente. La aplicación no envía mensajes, crea pedidos o reservas ni cobra.

## Qué podés probar

| Recorrido | Qué incluye |
| --- | --- |
| **Catálogo conectado** (`/`) | 15 diseños y 33 variantes de muestra en PostgreSQL. Filtros por categoría y material, búsqueda por nombre o código, selector de variantes y vista previa de una consulta para WhatsApp. |
| **Ficha Marea** (`/marea`) | Un anillo ficticio con dos talles y un carrito de ensayo. Podés cambiar cantidades y revisar un total ficticio que el servidor recalcula, sin generar un pedido. |
| **Guía de medidas** | Instrucciones para medir distintas joyas. La medición de anillos es temporal y no recomienda un talle: la tabla todavía espera validación del taller. |

El [panel opcional de ensayo](docs/GUIA-TECNICA.md#acceso-por-rol-de-ensayo--cj-064) permite probar permisos por rol con una pieza en memoria. No administra el catálogo público ni el stock. Los pedidos persistentes, las reservas, el stock integrado y los pagos de prueba siguen en la [hoja de ruta](TASK.MD).

## Arranque rápido: Marea, sin base de datos

Con Node.js 24 LTS o 26 y npm, desde la raíz del repositorio:

```sh
cd tienda
npm ci
npm run dev
```

Abrí [Marea en localhost](http://127.0.0.1:3000/marea). Elegí un talle, agregalo al carrito de ensayo y revisá el total. Para detener la aplicación, usá `Ctrl+C`. Para probar el catálogo en `/`, seguí el [arranque con Docker y datos de muestra](docs/GUIA-TECNICA.md#catálogo-conectado--cj-053).

## Stack y documentación

- **Aplicación:** Next.js (App Router), React y TypeScript; el código está en [`tienda/`](tienda/).
- **Datos y entorno:** PostgreSQL 17, Prisma y Docker Compose. **Pruebas de interfaz:** Playwright.
- [Guía técnica](docs/GUIA-TECNICA.md) · Docker desde cero, migraciones, carga de la muestra, ensayos y pruebas.
- [Arquitectura](ARQUITECTURA.md) · Componentes, entornos y decisiones de datos. [Hoja de ruta](TASK.MD) · Implementado y pendiente.

**Portfolio independiente:** [demo HTML portable](Colon-Joyas.html), navegable sin conexión y con piezas ficticias. No es la aplicación Next.js ni se conecta a su base de datos.
