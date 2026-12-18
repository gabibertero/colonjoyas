import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import alias from "./alias.json";

const anteriores: Record<string, string> = alias;
const entorno = globalThis as typeof globalThis & { lector?: PrismaClient };

export async function leerPiezas() {
  if (!entorno.lector) {
    const adapter = new PrismaPg({
      host: "db", database: "colon", user: "cj_lector",
      password: readFileSync("/run/secrets/lector", "utf8").trim(),
      connectionTimeoutMillis: 3000, max: 4,
    }, { schema: "catalogo" });
    entorno.lector = new PrismaClient({ adapter });
  }
  const piezas = await entorno.lector.piezaPublica.findMany({ orderBy: { codigo: "asc" } });
  return piezas.map(p => ({ ...p, anterior: anteriores[p.codigo] ?? "" }));
}

export type Pieza = Awaited<ReturnType<typeof leerPiezas>>[number];
