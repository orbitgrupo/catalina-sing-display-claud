import { getServerConfigFn, saveServerConfigFn } from "@/lib/server-config";

export type LayoutId = "fullscreen" | "split" | "main-sidebar" | "grid4";

export type MediaKind = "auto" | "image" | "video";

export type MediaItem = {
  id: string;
  url: string;
  type: MediaKind;
  /** Segundos en pantalla antes de pasar al siguiente. Se ignora en vídeos: avanzan al terminar. */
  durationSeconds: number;
};

export type CustomField = {
  id: string;
  label: string;
  value: string;
};

export type SignageConfig = {
  layout: LayoutId;
  mediaPlaylist: MediaItem[];
  mediaMuted: boolean;
  client: string;
  title: string;
  description: string;
  font: "display" | "sans" | "mono";
  textColor: string;
  titleSize: number;
  animation: "scroll" | "fade" | "typewriter";
  showWeather: boolean;
  location: string;
  showClock: boolean;
  showAdTitle: boolean;
  showTicker: boolean;
  tickerMessage: string;
  customFields: CustomField[];
  screenName: string;
  syncIntervalSeconds: number;
};

export const defaultConfig: SignageConfig = {
  layout: "main-sidebar",
  mediaPlaylist: [],
  mediaMuted: true,
  client: "Clínica Estética Miami",
  title: "The Science of Pure Radiance",
  description:
    "Formulado en la intersección de la biología molecular y la dermatología estética. Transparencia en cada gota, precisión en cada resultado.",
  font: "display",
  textColor: "#f4f6fb",
  titleSize: 56,
  animation: "fade",
  showWeather: true,
  location: "Miami",
  showClock: true,
  showAdTitle: true,
  showTicker: true,
  tickerMessage:
    "MENSAJE EN VIVO: Promoción especial válida hasta las 5:00 PM de hoy. Pregunte en recepción.",
  customFields: [],
  screenName: "Pantalla principal",
  syncIntervalSeconds: 5,
};

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2, 10);
}

/** Acepta configuraciones viejas (mediaUrl/mediaType sueltos, sin customFields) y las adapta. */
function migrateConfig(raw: unknown): SignageConfig {
  const legacy = (raw ?? {}) as Partial<SignageConfig> & { mediaUrl?: string; mediaType?: MediaKind };
  const merged: SignageConfig = { ...defaultConfig, ...legacy };

  if (!Array.isArray(merged.mediaPlaylist) || merged.mediaPlaylist.length === 0) {
    merged.mediaPlaylist = legacy.mediaUrl
      ? [{ id: makeId(), url: legacy.mediaUrl, type: legacy.mediaType ?? "auto", durationSeconds: 8 }]
      : [];
  }
  if (!Array.isArray(merged.customFields)) merged.customFields = [];

  return merged;
}

const CACHE_KEY = "catalinasing.config.cache";

function cacheConfig(config: SignageConfig) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(config));
  } catch {
    // almacenamiento no disponible (modo privado, cuota llena, etc.) — se ignora
  }
}

function readCache(): SignageConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? migrateConfig(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/** Trae la configuración del servidor local. Si no hay conexión, usa la última copia en caché. */
export async function fetchConfig(): Promise<{ config: SignageConfig; online: boolean }> {
  try {
    const config = migrateConfig(await getServerConfigFn());
    cacheConfig(config);
    return { config, online: true };
  } catch {
    return { config: readCache() ?? defaultConfig, online: false };
  }
}

/** Publica la configuración en el servidor local para que todas las pantallas la reciban. */
export async function publishConfig(config: SignageConfig): Promise<boolean> {
  cacheConfig(config);
  try {
    await saveServerConfigFn({ data: config });
    return true;
  } catch {
    return false;
  }
}

/** Consulta el servidor cada `intervalMs` y avisa cuando cambia el contenido o el estado de conexión. */
export function pollConfig(
  onUpdate: (config: SignageConfig, online: boolean) => void,
  intervalMs = 5000,
) {
  let stopped = false;
  let lastSerialized = "";
  let lastOnline: boolean | null = null;

  const tick = async () => {
    if (stopped) return;
    const { config, online } = await fetchConfig();
    const serialized = JSON.stringify(config);
    if (serialized !== lastSerialized || online !== lastOnline) {
      lastSerialized = serialized;
      lastOnline = online;
      onUpdate(config, online);
    }
  };

  tick();
  const id = window.setInterval(tick, Math.max(2000, intervalMs));
  return () => {
    stopped = true;
    window.clearInterval(id);
  };
}

export const layouts: { id: LayoutId; name: string; hint: string }[] = [
  { id: "fullscreen", name: "Pantalla Completa", hint: "Una zona de vídeo/imagen" },
  { id: "split", name: "Lado a Lado (50/50)", hint: "Dos zonas verticales" },
  { id: "main-sidebar", name: "Zona Principal + Sidebar", hint: "Contenido + texto" },
  { id: "grid4", name: "Grid de 4 Zonas", hint: "Cuatro cuadrantes" },
];

export const fontClass: Record<SignageConfig["font"], string> = {
  display: "font-display",
  sans: "font-sans",
  mono: "font-mono",
};

export function resolveMediaKind(item: { url: string; type: MediaKind }): "image" | "video" {
  if (item.type !== "auto") return item.type;
  const url = item.url.split("?")[0]?.toLowerCase() ?? "";
  return /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(url) ? "video" : "image";
}
