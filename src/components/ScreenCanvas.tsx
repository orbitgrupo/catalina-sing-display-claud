import adImage from "@/assets/ad-serum.jpg";
import { fontClass, resolveMediaKind, type SignageConfig } from "@/lib/signage";
import { explainMediaFailure, initialStatus, type MediaStatus } from "@/lib/media-diagnostics";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

function useLiveInfo(config: SignageConfig) {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    tick();
    const id = setInterval(tick, 1000 * 20);
    return () => clearInterval(id);
  }, []);

  const parts: string[] = [];
  if (config.showWeather) parts.push(`${config.location.toUpperCase()} · 24°C`);
  if (config.showClock && now) parts.push(now);
  return parts.join("  |  ");
}

type StatusHandler = (status: MediaStatus) => void;

function MediaZone({
  className,
  config,
  onMediaStatus,
}: {
  className?: string;
  config: SignageConfig;
  onMediaStatus?: StatusHandler | undefined;
}) {
  const playlist = config.mediaPlaylist;
  const playlistKey = playlist.map((item) => item.id).join(",");
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const report = useRef<StatusHandler | undefined>(onMediaStatus);
  report.current = onMediaStatus;
  const advanceTimer = useRef<number | undefined>(undefined);

  // Si la playlist cambia (se agrega/quita/reordena un elemento), volvemos al principio.
  useEffect(() => {
    setIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistKey]);

  const safeIndex = playlist.length ? index % playlist.length : 0;
  const item = playlist[safeIndex];
  const url = item?.url.trim() ?? "";
  const kind = item ? resolveMediaKind(item) : "image";

  const clearAdvanceTimer = () => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
  };

  const advance = () => {
    if (playlist.length > 1) setIndex((i) => (i + 1) % playlist.length);
  };

  useEffect(() => {
    setFailed(false);
    report.current?.(initialStatus(url, kind));
    clearAdvanceTimer();
    return clearAdvanceTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, kind]);

  const handleOk = () => {
    report.current?.({
      state: "ok",
      kind,
      url,
      message: kind === "video" ? "Vídeo reproduciéndose correctamente." : "Imagen cargada correctamente.",
      at: Date.now(),
    });
    if (kind === "image" && item) {
      clearAdvanceTimer();
      advanceTimer.current = window.setTimeout(advance, Math.max(3, item.durationSeconds) * 1000);
    }
  };

  const handleError = (mediaError?: MediaError | null) => {
    setFailed(true);
    const { message, detail } = explainMediaFailure(url, kind, mediaError);
    report.current?.({ state: "error", kind, url, message, detail, at: Date.now() });
    // Si un elemento de la playlist falla, no se traba: pasa al siguiente a los pocos segundos.
    clearAdvanceTimer();
    advanceTimer.current = window.setTimeout(advance, 5000);
  };

  return (
    <div className={cn("relative overflow-hidden bg-zone", className)}>
      {url && kind === "video" && !failed ? (
        <video
          key={url}
          src={url}
          className="h-full w-full object-cover"
          autoPlay
          loop={playlist.length <= 1}
          playsInline
          muted={config.mediaMuted}
          onCanPlay={handleOk}
          onEnded={advance}
          onError={(e) => handleError(e.currentTarget.error)}
        />
      ) : (
        <img
          key={url || "fallback"}
          src={failed || !url ? adImage : url}
          alt="Contenido publicitario en reproducción"
          className="h-full w-full object-cover"
          onLoad={() => {
            if (!failed && url) handleOk();
          }}
          onError={() => handleError()}
        />
      )}
      <span className="absolute left-4 top-4 rounded-full bg-overlay px-3 py-1 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-accent">
        En vivo
      </span>
      {playlist.length > 1 && (
        <span className="absolute right-4 top-4 rounded-full bg-overlay px-3 py-1 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-accent">
          {safeIndex + 1}/{playlist.length}
        </span>
      )}
    </div>
  );
}


export function ScreenCanvas({
  config,
  scale = 1,
  onMediaStatus,
}: {
  config: SignageConfig;
  scale?: number;
  onMediaStatus?: StatusHandler | undefined;
}) {
  const live = useLiveInfo(config);
  const fields = config.customFields.filter((f) => f.label.trim() || f.value.trim());


  const textPane = (
    <div
      className={cn(
        "relative flex h-full flex-col justify-between bg-stage p-[4%] text-stage-foreground",
        fontClass[config.font],
        config.animation === "fade" && "animate-in fade-in duration-1000",
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.35] bg-grain" />
      <div className="relative">
        <p className="text-[0.75em] font-semibold uppercase tracking-[0.35em] text-accent">
          CatalinaSing {config.client ? `| ${config.client}` : ""}
        </p>
        {config.showAdTitle && (
          <h2
            className="mt-[0.6em] font-bold leading-[0.95] tracking-tight"
            style={{ fontSize: config.titleSize * scale, color: config.textColor }}
          >
            {config.title}
          </h2>
        )}
        <p
          className="mt-[1em] max-w-[36ch] leading-relaxed text-stage-muted"
          style={{ fontSize: Math.max(10, config.titleSize * 0.3 * scale) }}
        >
          {config.description}
        </p>
        {fields.length > 0 && (
          <div className="relative mt-[1em] max-w-[36ch] space-y-[0.4em]">
            {fields.map((f) => (
              <p key={f.id} className="text-[0.75em] leading-relaxed text-stage-muted">
                {f.label.trim() && (
                  <span className="font-semibold uppercase tracking-[0.12em] text-accent">
                    {f.label}:{" "}
                  </span>
                )}
                {f.value}
              </p>
            ))}
          </div>
        )}
      </div>
      {live && (
        <div className="relative mt-[1em] inline-flex w-fit items-center gap-3 rounded-md border border-stage-line px-[1em] py-[0.6em] text-[0.8em] font-medium tracking-[0.18em] text-accent">
          {live}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-zone">
      <div className="flex min-h-0 flex-1">
        {config.layout === "fullscreen" && (
          <MediaZone className="flex-1" config={config} onMediaStatus={onMediaStatus} />
        )}
        {config.layout === "split" && (
          <>
            <div className="w-1/2">{textPane}</div>
            <MediaZone className="w-1/2" config={config} onMediaStatus={onMediaStatus} />
          </>
        )}
        {config.layout === "main-sidebar" && (
          <>
            <div className="w-2/5">{textPane}</div>
            <MediaZone className="w-3/5" config={config} onMediaStatus={onMediaStatus} />
          </>
        )}
        {config.layout === "grid4" && (
          <div className="grid flex-1 grid-cols-2 grid-rows-2">
            <MediaZone config={config} onMediaStatus={onMediaStatus} />
            <div>{textPane}</div>
            <div>{textPane}</div>
            <MediaZone config={config} />
          </div>
        )}
      </div>

      {config.showTicker && (
        <div className="relative flex h-[7%] min-h-8 items-center overflow-hidden border-t border-stage-line bg-ticker">
          <div className="animate-ticker whitespace-nowrap text-[0.8em] font-medium uppercase tracking-[0.25em] text-ticker-foreground">
            {config.tickerMessage} &nbsp;&nbsp;•&nbsp;&nbsp; {config.tickerMessage}
          </div>
        </div>
      )}
    </div>
  );
}
