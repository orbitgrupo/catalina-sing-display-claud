import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ScreenCanvas } from "@/components/ScreenCanvas";
import type { MediaStatus } from "@/lib/media-diagnostics";

import {
  defaultConfig,
  fetchConfig,
  pollConfig,
  type SignageConfig,
} from "@/lib/signage";

export const Route = createFileRoute("/player")({
  head: () => ({
    meta: [
      { title: "Reproductor de TV — CatalinaSing" },
      {
        name: "description",
        content:
          "Reproductor de cartelería digital a pantalla completa con layouts, letras interactivas y ticker en vivo.",
      },
      { property: "og:title", content: "Reproductor de TV — CatalinaSing" },
      {
        property: "og:description",
        content: "Salida en pantalla completa 16:9 para Android TV, Fire Stick o Smart TV.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Player,
});

function Player() {
  const [config, setConfig] = useState<SignageConfig>(defaultConfig);
  const [status, setStatus] = useState<MediaStatus | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      const { config: initial, online: initialOnline } = await fetchConfig();
      if (cancelled) return;
      setConfig(initial);
      setOnline(initialOnline);
      stop = pollConfig((cfg, isOnline) => {
        setConfig(cfg);
        setOnline(isOnline);
      }, (initial.syncIntervalSeconds || 5) * 1000);
    })();

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-zone text-[1.2vw]">
      <h1 className="sr-only">Reproductor CatalinaSing</h1>
      <ScreenCanvas config={config} onMediaStatus={setStatus} />
      {!online && (
        <div className="absolute right-4 top-4 z-50 rounded-full bg-overlay px-3 py-1 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-destructive">
          Sin conexión con el servidor · mostrando caché
        </div>
      )}
      {status?.state === "error" && (
        <div
          role="alert"
          className="absolute bottom-[9%] left-1/2 z-50 w-[70%] -translate-x-1/2 rounded-lg border border-destructive/60 bg-destructive/90 px-4 py-3 text-[0.75em] text-destructive-foreground shadow-lg"
        >
          <p className="font-semibold uppercase tracking-[0.2em]">Error de contenido</p>
          <p className="mt-1">{status.message}</p>
          <p className="mt-1 break-all opacity-80">{status.url}</p>
          {status.detail && <p className="mt-1 opacity-80">{status.detail}</p>}
          <p className="mt-1 opacity-80">Mostrando contenido de respaldo.</p>
        </div>
      )}
    </main>
  );
}
