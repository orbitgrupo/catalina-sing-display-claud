export type MediaState = "idle" | "loading" | "ok" | "error";

export type MediaStatus = {
  state: MediaState;
  kind: "image" | "video";
  url: string;
  message: string;
  detail?: string;
  at: number;
};

export function initialStatus(url: string, kind: "image" | "video"): MediaStatus {
  const trimmed = url.trim();
  return {
    state: trimmed ? "loading" : "idle",
    kind,
    url: trimmed,
    message: trimmed ? "Cargando contenido desde la URL…" : "Sin URL: usando la imagen predeterminada.",
    at: Date.now(),
  };
}

/** Traduce un fallo de <img>/<video> a una causa probable y legible. */
export function explainMediaFailure(
  url: string,
  kind: "image" | "video",
  mediaError?: MediaError | null,
): { message: string; detail: string } {
  const detail: string[] = [];

  if (mediaError) {
    const map: Record<number, string> = {
      1: "MEDIA_ERR_ABORTED: la descarga fue cancelada.",
      2: "MEDIA_ERR_NETWORK: se perdió la conexión durante la descarga.",
      3: "MEDIA_ERR_DECODE: el archivo está dañado o usa un códec no soportado.",
      4: "MEDIA_ERR_SRC_NOT_SUPPORTED: la URL no existe, está bloqueada o el formato no es reproducible.",
    };
    detail.push(map[mediaError.code] ?? `Código de error ${mediaError.code}.`);
    if (mediaError.message) detail.push(mediaError.message);
  }

  if (!/^https?:\/\//i.test(url)) {
    detail.push("La URL no empieza por http:// o https://.");
  } else if (url.startsWith("http://") && typeof window !== "undefined" && window.location.protocol === "https:") {
    detail.push("Contenido mixto: una página HTTPS no puede cargar recursos HTTP.");
  }

  if (/drive\.google\.com|dropbox\.com\/s\/|onedrive/i.test(url)) {
    detail.push(
      "Los enlaces de Drive/Dropbox suelen devolver una página web, no el archivo. Usa el enlace directo de descarga.",
    );
  }
  if (kind === "video" && /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(url.split("?")[0] ?? "")) {
    detail.push("La URL parece una imagen pero está forzada como vídeo.");
  }
  if (kind === "image" && /\.(mp4|webm|ogv|mov|m4v)$/i.test(url.split("?")[0] ?? "")) {
    detail.push("La URL parece un vídeo pero está forzada como imagen.");
  }

  detail.push(
    "Causas habituales: recurso inexistente (404), acceso restringido (403), bloqueo CORS/hotlinking del servidor de origen o formato no soportado por el navegador.",
  );

  return {
    message:
      kind === "video"
        ? "No se pudo reproducir el vídeo de la URL."
        : "No se pudo cargar la imagen de la URL.",
    detail: detail.join(" "),
  };
}
