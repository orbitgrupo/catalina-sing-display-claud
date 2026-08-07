import { createFileRoute } from "@tanstack/react-router";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Home,
  Monitor,
  Image as ImageIcon,
  ListVideo,
  LayoutGrid,
  Type,
  Settings,
  Play,
  Save,
  RotateCcw,
  ExternalLink,
  Wifi,
  WifiOff,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Stethoscope,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
} from "lucide-react";
import { toast } from "sonner";


import { ScreenCanvas } from "@/components/ScreenCanvas";
import type { MediaStatus } from "@/lib/media-diagnostics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  defaultConfig,
  fetchConfig,
  layouts,
  makeId,
  publishConfig,
  type CustomField,
  type MediaItem,
  type MediaKind,
  type SignageConfig,
} from "@/lib/signage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CatalinaSing — Panel de cartelería digital" },
      {
        name: "description",
        content:
          "Diseña layouts, programa playlists y configura letras interactivas para tus pantallas de TV con CatalinaSing.",
      },
      { property: "og:title", content: "CatalinaSing — Panel de cartelería digital" },
      {
        property: "og:description",
        content:
          "Constructor de layouts, textos dinámicos y reproductor de TV en pantalla completa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPanel,
});

type SectionId =
  | "home"
  | "screens"
  | "media"
  | "playlists"
  | "layouts"
  | "letters"
  | "diagnostics"
  | "settings";

const navItems: { id: SectionId; icon: typeof Home; label: string }[] = [
  { id: "home", icon: Home, label: "Inicio" },
  { id: "screens", icon: Monitor, label: "Pantallas (TVs)" },
  { id: "media", icon: ImageIcon, label: "Anuncios (Media)" },
  { id: "playlists", icon: ListVideo, label: "Playlists" },
  { id: "layouts", icon: LayoutGrid, label: "Layouts (Plantillas)" },
  { id: "letters", icon: Type, label: "Letras Interactivas" },
  { id: "diagnostics", icon: Stethoscope, label: "Errores / Inspección" },
  { id: "settings", icon: Settings, label: "Configuración" },
];

const sectionMeta: Record<SectionId, { title: string; subtitle: string }> = {
  home: { title: "Inicio", subtitle: "Resumen de tu cartelería digital." },
  screens: { title: "Pantallas (TVs)", subtitle: "Dispositivos conectados al reproductor." },
  media: { title: "Anuncios (Media)", subtitle: "Opciones globales de reproducción." },
  playlists: { title: "Playlists", subtitle: "Varias URLs en reproducción automática, en orden." },
  layouts: {
    title: "Constructor de Layouts",
    subtitle: "Diseña la disposición de pantalla y las letras interactivas.",
  },
  letters: { title: "Letras Interactivas", subtitle: "Reloj, clima, título, ticker y textos propios." },
  diagnostics: {
    title: "Errores / Inspección",
    subtitle: "Por qué falla la descarga o el render del contenido de la URL.",
  },
  settings: { title: "Configuración", subtitle: "Servidor, sincronización y preferencias generales." },
};

function AdminPanel() {
  const [config, setConfig] = useState<SignageConfig>(defaultConfig);
  const [section, setSection] = useState<SectionId>("layouts");
  const [mediaStatus, setMediaStatus] = useState<MediaStatus | null>(null);
  const [mediaLog, setMediaLog] = useState<MediaStatus[]>([]);
  const [serverOnline, setServerOnline] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [playerUrl, setPlayerUrl] = useState("");

  const handleMediaStatus = useCallback((status: MediaStatus) => {
    setMediaStatus(status);
    setMediaLog((prev) => {
      const last = prev[0];
      if (last && last.state === status.state && last.url === status.url) return prev;
      return [status, ...prev].slice(0, 20);
    });
    if (status.state === "error") toast.error(status.message);
  }, []);



  useEffect(() => {
    if (typeof window !== "undefined") {
      setPlayerUrl(`${window.location.origin}/player`);
    }
    (async () => {
      const { config: initial, online } = await fetchConfig();
      setConfig(initial);
      setServerOnline(online);
      setLoaded(true);
    })();
  }, []);

  const set = <K extends keyof SignageConfig>(key: K, value: SignageConfig[K]) =>
    setConfig((c) => ({ ...c, [key]: value }));

  const publish = async () => {
    const ok = await publishConfig(config);
    setServerOnline(ok);
    if (ok) toast.success("Configuración guardada en el servidor y publicada en las pantallas.");
    else toast.error("No se pudo guardar en el servidor. Revisá la conexión con el servidor local.");
  };

  const preview = async () => {
    const ok = await publishConfig(config);
    setServerOnline(ok);
    const player = window.open(`/player?updated=${Date.now()}`, "catalinasing-player");
    if (player) {
      player.focus();
      if (ok) toast.success("Vista de TV actualizada con los cambios del panel.");
    } else {
      toast.error("El navegador bloqueó la ventana de previsualización.");
    }
  };

  const reset = async () => {
    setConfig(defaultConfig);
    const ok = await publishConfig(defaultConfig);
    setServerOnline(ok);
    toast.success(ok ? "Configuración restablecida en el servidor." : "Se restableció localmente, pero no se pudo guardar en el servidor.");
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Cargando configuración del servidor…
      </div>
    );
  }

  return (
    <MediaStatusContext.Provider value={handleMediaStatus}>
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary font-display text-lg font-bold text-primary-foreground">
            C
          </div>
          <div>
            <p className="font-display text-sm font-bold leading-tight">CatalinaSing</p>
            <p className="text-xs text-muted-foreground">Admin Panel</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                section === item.id
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2 border-t border-border px-6 py-4 text-xs text-muted-foreground">
          {serverOnline ? (
            <>
              <Wifi className="size-3.5 text-primary" /> Servidor conectado
            </>
          ) : (
            <>
              <WifiOff className="size-3.5 text-destructive" /> Sin conexión al servidor
            </>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h1 className="font-display text-xl font-bold">{sectionMeta[section].title}</h1>
            <p className="text-sm text-muted-foreground">{sectionMeta[section].subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {mediaStatus?.state === "error" && (
              <button
                type="button"
                onClick={() => setSection("diagnostics")}
                className="flex items-center gap-2 rounded-md border border-destructive/60 bg-destructive/10 px-3 py-1.5 text-xs text-destructive"
              >
                <AlertTriangle className="size-4" /> Error de contenido
              </button>
            )}
            <Button variant="outline" onClick={preview}>
              <Play className="size-4" /> Previsualizar en TV
            </Button>
            <Button onClick={publish}>
              <Save className="size-4" /> Guardar y Publicar
            </Button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
          <main className="flex-1 space-y-6 overflow-y-auto p-6">
            <nav className="flex flex-wrap gap-2 lg:hidden">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-xs transition-colors",
                    section === item.id
                      ? "border-primary text-foreground"
                      : "border-border text-muted-foreground",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {section === "home" && (
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { k: "Elementos en playlist", v: String(config.mediaPlaylist.length) },
                  { k: "Layout actual", v: layouts.find((l) => l.id === config.layout)?.name ?? "" },
                  { k: "Ticker", v: config.showTicker ? "Activo" : "Inactivo" },
                ].map((s) => (
                  <div key={s.k} className="rounded-xl border border-border bg-card p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{s.k}</p>
                    <p className="mt-2 font-display text-lg font-bold">{s.v}</p>
                  </div>
                ))}
              </div>
            )}

            {section === "screens" && (
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="flex items-center gap-2 font-medium">
                    <Wifi className="size-4 text-primary" /> {config.screenName}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Cualquier TV que abra la URL del reproductor recibe esta configuración automáticamente.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <Input readOnly value={playerUrl} className="font-mono text-xs" />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(playerUrl);
                        toast.success("URL copiada.");
                      }}
                    >
                      <Copy className="size-4" /> Copiar
                    </Button>
                    <Button variant="outline" size="sm" onClick={preview}>
                      <ExternalLink className="size-4" /> Abrir TV
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {section === "media" && <MediaEditor config={config} set={set} />}

            {section === "playlists" && <PlaylistEditor config={config} set={set} />}

            {section === "settings" && (
              <div className="space-y-4">
                <div className="space-y-4 rounded-lg border border-border bg-card p-5">
                  <h2 className="font-medium">Servidor y sincronización</h2>
                  <p className="text-sm text-muted-foreground">
                    La configuración se guarda en tu servidor local. Cada TV consulta esta URL y se
                    actualiza sola — no hace falta que esté abierto el panel.
                  </p>
                  <div className="flex items-center gap-2">
                    <Input readOnly value={playerUrl} className="font-mono text-xs" />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(playerUrl);
                        toast.success("URL copiada.");
                      }}
                    >
                      <Copy className="size-4" /> Copiar
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label>Nombre de esta pantalla</Label>
                    <Input value={config.screenName} onChange={(e) => set("screenName", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Frecuencia de sincronización · {config.syncIntervalSeconds}s</Label>
                    <Slider
                      min={3}
                      max={30}
                      step={1}
                      value={[config.syncIntervalSeconds]}
                      onValueChange={(v) => set("syncIntervalSeconds", v[0] ?? config.syncIntervalSeconds)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Cada cuántos segundos el reproductor vuelve a consultar el servidor por cambios.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {serverOnline ? (
                      <span className="flex items-center gap-1 text-primary">
                        <CheckCircle2 className="size-3.5" /> Conectado al servidor
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-destructive">
                        <AlertTriangle className="size-3.5" /> Sin conexión — los cambios se guardan sólo
                        en este navegador hasta reconectar
                      </span>
                    )}
                  </div>
                  <Button variant="outline" onClick={reset}>
                    <RotateCcw className="size-4" /> Restablecer configuración
                  </Button>
                </div>
              </div>
            )}

            {section === "diagnostics" && (
              <DiagnosticsPanel
                config={config}
                status={mediaStatus}
                log={mediaLog}
                onClear={() => setMediaLog([])}
              />
            )}

            {section === "layouts" && (
              <section className="space-y-6">
                <div>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Selección de layout
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {layouts.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => set("layout", l.id)}
                      className={cn(
                        "rounded-lg border bg-card p-3 text-left transition-colors",
                        config.layout === l.id
                          ? "border-primary ring-1 ring-primary"
                          : "border-border hover:border-muted-foreground/40",
                      )}
                    >
                      <div className="mb-2 flex aspect-video gap-1 rounded bg-zone p-1">
                        {l.id === "fullscreen" && (
                          <div className="flex-1 rounded-sm bg-primary/40" />
                        )}
                        {l.id === "split" && (
                          <>
                            <div className="flex-1 rounded-sm bg-accent/40" />
                            <div className="flex-1 rounded-sm bg-primary/40" />
                          </>
                        )}
                        {l.id === "main-sidebar" && (
                          <>
                            <div className="w-2/5 rounded-sm bg-accent/40" />
                            <div className="flex-1 rounded-sm bg-primary/40" />
                          </>
                        )}
                        {l.id === "grid4" && (
                          <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-1">
                            <div className="rounded-sm bg-primary/40" />
                            <div className="rounded-sm bg-accent/40" />
                            <div className="rounded-sm bg-accent/40" />
                            <div className="rounded-sm bg-primary/40" />
                          </div>
                        )}
                      </div>
                      <p className="text-sm font-medium">{l.name}</p>
                      <p className="text-xs text-muted-foreground">{l.hint}</p>
                    </button>
                  ))}
                </div>
                </div>
                <Preview config={config} />
              </section>
            )}

            {section === "letters" && <LettersEditor config={config} set={set} />}
          </main>

          {section === "layouts" && <aside className="w-full shrink-0 space-y-5 border-t border-border bg-card p-6 xl:w-96 xl:border-l xl:border-t-0">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Contenido del layout
            </h2>
            <div className="space-y-2">
              <Label>Cliente del anuncio</Label>
              <Input value={config.client} onChange={(e) => set("client", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Título</Label>
              <Input value={config.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Descripción</Label>
              <Textarea
                rows={3}
                value={config.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Fuente</Label>
                <Select
                  value={config.font}
                  onValueChange={(v) => set("font", v as SignageConfig["font"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="display">Space Grotesk</SelectItem>
                    <SelectItem value="sans">DM Sans</SelectItem>
                    <SelectItem value="mono">JetBrains Mono</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Color de texto</Label>
                <Input
                  type="color"
                  className="h-9 p-1"
                  value={config.textColor}
                  onChange={(e) => set("textColor", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tamaño del título · {config.titleSize}px</Label>
              <Slider
                min={24}
                max={96}
                step={2}
                value={[config.titleSize]}
                onValueChange={(v) => set("titleSize", v[0] ?? config.titleSize)}
              />
            </div>

            <div className="space-y-2">
              <Label>Animación de entrada</Label>
              <Select
                value={config.animation}
                onValueChange={(v) => set("animation", v as SignageConfig["animation"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scroll">Desplazamiento lento</SelectItem>
                  <SelectItem value="fade">Fundido</SelectItem>
                  <SelectItem value="typewriter">Máquina de escribir</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </aside>}
        </div>
      </div>
    </div>
    </MediaStatusContext.Provider>
  );
}

type ConfigSetter = <K extends keyof SignageConfig>(key: K, value: SignageConfig[K]) => void;

const MediaStatusContext = createContext<((status: MediaStatus) => void) | undefined>(undefined);

function Preview({ config }: { config: SignageConfig }) {
  const onMediaStatus = useContext(MediaStatusContext);
  return (
    <section>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Previsualización</h2>
      <div className="overflow-hidden rounded-lg border border-border bg-card p-3">
        <div className="aspect-video w-full overflow-hidden rounded-md text-[10px]">
          <ScreenCanvas config={config} scale={0.45} onMediaStatus={onMediaStatus} />
        </div>
      </div>
    </section>
  );
}

function DiagnosticsPanel({
  config,
  status,
  log,
  onClear,
}: {
  config: SignageConfig;
  status: MediaStatus | null;
  log: MediaStatus[];
  onClear: () => void;
}) {
  const [probe, setProbe] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);
  const targetUrl = config.mediaPlaylist[0]?.url.trim() ?? "";

  const testUrl = async () => {
    if (!targetUrl) {
      setProbe("No hay ninguna URL en la playlist; se usa la imagen predeterminada.");
      return;
    }
    setProbing(true);
    setProbe(null);
    try {
      const res = await fetch(targetUrl, { method: "GET", mode: "cors" });
      setProbe(
        `HTTP ${res.status} ${res.statusText || ""} · Content-Type: ${
          res.headers.get("content-type") ?? "desconocido"
        }${res.ok ? "" : " · El servidor rechazó la descarga."}`,
      );
    } catch (error) {
      setProbe(
        `No se pudo descargar el recurso: ${
          error instanceof Error ? error.message : String(error)
        }. Suele indicar bloqueo CORS, dominio inexistente, certificado inválido o bloqueo de hotlinking.`,
      );
    } finally {
      setProbing(false);
    }
  };

  const tone =
    status?.state === "error"
      ? "border-destructive/60 bg-destructive/10"
      : status?.state === "ok"
        ? "border-primary/50 bg-primary/10"
        : "border-border bg-card";

  return (
    <div className="space-y-6">
      <section className={cn("space-y-3 rounded-lg border p-5", tone)}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 font-medium">
              {status?.state === "error" ? (
                <AlertTriangle className="size-4 text-destructive" />
              ) : (
                <CheckCircle2 className="size-4 text-primary" />
              )}
              {status?.message ?? "Sin actividad de contenido todavía."}
            </p>
            <p className="mt-1 break-all text-sm text-muted-foreground">
              {status?.url || targetUrl || "Imagen predeterminada del sistema"}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={testUrl} disabled={probing}>
            <RefreshCw className={cn("size-4", probing && "animate-spin")} /> Probar 1ª URL
          </Button>
        </div>
        {status?.detail && <p className="text-sm text-muted-foreground">{status.detail}</p>}
        {probe && (
          <p className="rounded-md border border-border bg-background/60 p-3 font-mono text-xs text-muted-foreground">
            {probe}
          </p>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Registro de eventos
          </h2>
          <Button variant="ghost" size="sm" onClick={onClear}>
            Limpiar
          </Button>
        </div>
        <ul className="mt-3 space-y-2">
          {log.length === 0 && (
            <li className="text-sm text-muted-foreground">Todavía no hay eventos registrados.</li>
          )}
          {log.map((entry) => (
            <li
              key={entry.at}
              className="rounded-md border border-border bg-background/50 p-3 text-xs"
            >
              <span className="font-mono text-muted-foreground">
                {new Date(entry.at).toLocaleTimeString("es-ES")} · {entry.kind} ·{" "}
                {entry.state.toUpperCase()}
              </span>
              <p className="mt-1">{entry.message}</p>
              {entry.detail && <p className="mt-1 text-muted-foreground">{entry.detail}</p>}
            </li>
          ))}
        </ul>
      </section>

      <Preview config={config} />
    </div>
  );
}


function MediaEditor({ config, set }: { config: SignageConfig; set: ConfigSetter }) {
  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-lg border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">
          Las URLs de imagen o vídeo que se reproducen se administran desde{" "}
          <strong className="text-foreground">Playlists</strong>. Acá están las opciones globales
          que aplican a todo el contenido.
        </p>
        <Row label="Reproducir vídeos sin sonido" checked={config.mediaMuted} onChange={(v) => set("mediaMuted", v)} />
      </section>
      <Preview config={config} />
    </div>
  );
}

function PlaylistEditor({ config, set }: { config: SignageConfig; set: ConfigSetter }) {
  const playlist = config.mediaPlaylist;

  const addItem = () => {
    const item: MediaItem = { id: makeId(), url: "", type: "auto", durationSeconds: 8 };
    set("mediaPlaylist", [...playlist, item]);
  };
  const updateItem = (id: string, patch: Partial<MediaItem>) => {
    set(
      "mediaPlaylist",
      playlist.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    );
  };
  const removeItem = (id: string) => {
    set("mediaPlaylist", playlist.filter((it) => it.id !== id));
  };
  const move = (id: string, dir: -1 | 1) => {
    const idx = playlist.findIndex((it) => it.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= playlist.length) return;
    const copy = [...playlist];
    const tmp = copy[idx]!;
    copy[idx] = copy[target]!;
    copy[target] = tmp;
    set("mediaPlaylist", copy);
  };

  return (
    <div className="space-y-4">
      <section className="space-y-4 rounded-lg border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">Contenido en reproducción automática</p>
            <p className="text-sm text-muted-foreground">
              {playlist.length === 0
                ? "No hay elementos: se muestra la imagen predeterminada."
                : `${playlist.length} elemento(s) en bucle, en este orden.`}
            </p>
          </div>
          <Button size="sm" onClick={addItem}>
            <Plus className="size-4" /> Agregar URL
          </Button>
        </div>

        {playlist.map((item, i) => (
          <div key={item.id} className="space-y-3 rounded-md border border-border bg-background/40 p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Elemento {i + 1}</span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => move(item.id, -1)} disabled={i === 0}>
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => move(item.id, 1)}
                  disabled={i === playlist.length - 1}
                >
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}>
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
            <Input
              value={item.url}
              onChange={(e) => updateItem(item.id, { url: e.target.value })}
              placeholder="https://ejemplo.com/anuncio.mp4"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Tipo de medio</Label>
                <Select value={item.type} onValueChange={(v) => updateItem(item.id, { type: v as MediaKind })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Detectar automáticamente</SelectItem>
                    <SelectItem value="image">Imagen</SelectItem>
                    <SelectItem value="video">Vídeo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Duración en imágenes · {item.durationSeconds}s
                </Label>
                <Slider
                  min={3}
                  max={60}
                  step={1}
                  value={[item.durationSeconds]}
                  onValueChange={(v) => updateItem(item.id, { durationSeconds: v[0] ?? item.durationSeconds })}
                />
              </div>
            </div>
          </div>
        ))}
      </section>
      <Preview config={config} />
    </div>
  );
}

function LettersEditor({ config, set }: { config: SignageConfig; set: ConfigSetter }) {
  const addField = () => {
    const field: CustomField = { id: makeId(), label: "", value: "" };
    set("customFields", [...config.customFields, field]);
  };
  const updateField = (id: string, patch: Partial<CustomField>) => {
    set(
      "customFields",
      config.customFields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    );
  };
  const removeField = (id: string) => {
    set("customFields", config.customFields.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-lg border border-border bg-card p-5">
        <Row label="Mostrar temperatura local" checked={config.showWeather} onChange={(v) => set("showWeather", v)} />
        {config.showWeather && <Input aria-label="Ubicación del clima" value={config.location} onChange={(e) => set("location", e.target.value)} placeholder="Ubicación" />}
        <Row label="Mostrar reloj y fecha" checked={config.showClock} onChange={(v) => set("showClock", v)} />
        <Row label="Mostrar título del anuncio" checked={config.showAdTitle} onChange={(v) => set("showAdTitle", v)} />
        <Row label="Mostrar mensaje programado" checked={config.showTicker} onChange={(v) => set("showTicker", v)} />
        {config.showTicker && <Textarea aria-label="Mensaje programado" rows={3} value={config.tickerMessage} onChange={(e) => set("tickerMessage", e.target.value)} />}
      </section>

      <section className="space-y-3 rounded-lg border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium">Letras dinámicas</p>
            <p className="text-sm text-muted-foreground">
              Textos propios para la pantalla: promociones, horarios, teléfono, redes, etc.
            </p>
          </div>
          <Button size="sm" onClick={addField}>
            <Plus className="size-4" /> Agregar
          </Button>
        </div>
        {config.customFields.map((field) => (
          <div key={field.id} className="flex items-center gap-2">
            <Input
              placeholder="Etiqueta (ej: Horario)"
              value={field.label}
              onChange={(e) => updateField(field.id, { label: e.target.value })}
              className="w-1/3"
            />
            <Input
              placeholder="Texto (ej: Lun a Sáb 9 a 19h)"
              value={field.value}
              onChange={(e) => updateField(field.id, { value: e.target.value })}
              className="flex-1"
            />
            <Button variant="ghost" size="icon" onClick={() => removeField(field.id)}>
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        ))}
        {config.customFields.length === 0 && (
          <p className="text-sm text-muted-foreground">Todavía no agregaste letras dinámicas.</p>
        )}
      </section>

      <Preview config={config} />
    </div>
  );
}

function Row({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
