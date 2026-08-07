import { createServerFn } from "@tanstack/react-start";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { defaultConfig, type SignageConfig } from "@/lib/signage";

// Se guarda en un archivo del propio servidor (no en localStorage ni en un
// servicio externo), así cualquier pantalla en la red local recibe la misma
// configuración sin depender del navegador que la publicó.
const DATA_PATH =
  process.env["CATALINASING_DATA_PATH"] ?? join(process.cwd(), "data", "catalinasing-config.json");

export const getServerConfigFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const raw = await readFile(DATA_PATH, "utf-8");
    return { ...defaultConfig, ...JSON.parse(raw) } as SignageConfig;
  } catch {
    return defaultConfig;
  }
});

export const saveServerConfigFn = createServerFn({ method: "POST" })
  .validator((data: SignageConfig) => data)
  .handler(async ({ data }) => {
    await mkdir(dirname(DATA_PATH), { recursive: true });
    await writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
    return data;
  });
