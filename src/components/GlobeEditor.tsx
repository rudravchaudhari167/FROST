import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  CloudFog,
  CloudSnow,
  Download,
  FlipHorizontal2,
  Maximize2,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Undo2,
  Waves,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  DECORATION_CATEGORIES,
  GLOBE_DECORATIONS,
  GlobeDecorationGlyph,
  GlobeDecorationPreview,
  type DecorationCategory,
} from "./GlobeDecorationsArt";
import { frostAudio } from "../lib/audio";
import { svgElementToPngDataUrl, triggerDownload } from "../lib/exportCanvas";
import { navigate } from "../lib/router";
import {
  encodeCompressedPayload,
  saveGlobe,
  unlockSticker,
  uid,
  type GlobeItem,
  type SnowGlobeConfig,
} from "../lib/storage";

type RightTab = "globe" | "yours" | "sound" | "quests";

const GLASS_SHAPES: { id: SnowGlobeConfig["shape"]; label: string }[] = [
  { id: "round", label: "Round" },
  { id: "oval", label: "Oval" },
  { id: "heart", label: "Heart" },
  { id: "vintage", label: "Vintage" },
];

const BASE_STYLES: { id: SnowGlobeConfig["base"]; label: string; top: string; bot: string; trim: string }[] = [
  { id: "walnut", label: "Wooden", top: "#6f442a", bot: "#301a0e", trim: "#d7b98b" },
  { id: "velvet", label: "Red", top: "#9e1c1c", bot: "#4d0b0b", trim: "#e8c48d" },
  { id: "marble", label: "Cream", top: "#f5f1eb", bot: "#c9bfb2", trim: "#b91c1c" },
  { id: "brass", label: "Antique", top: "#c7b296", bot: "#755f44", trim: "#fff4d9" },
  { id: "ice", label: "Starlight", top: "#1e3a5f", bot: "#09172b", trim: "#e8b86d" },
];

const SKY_SWATCHES: { id: SnowGlobeConfig["sky"]; label: string; top: string; mid: string; bot: string }[] = [
  { id: "daytime", label: "Day", top: "#b9dcf2", mid: "#dceef9", bot: "#f4f9fd" },
  { id: "sunset", label: "Crimson", top: "#993d33", mid: "#bf6550", bot: "#e3b3a2" },
  { id: "midnight", label: "Midnight", top: "#0c221b", mid: "#16382b", bot: "#244d3c" },
  { id: "aurora", label: "Aurora", top: "#0a2029", mid: "#15464f", bot: "#2c6d71" },
  { id: "rose", label: "Rose", top: "#f0d6e0", mid: "#f7e7ee", bot: "#fcf7f9" },
];

const BACKDROPS: { id: SnowGlobeConfig["terrain"]; label: string }[] = [
  { id: "hills", label: "Hills" },
  { id: "mountains", label: "Mountains" },
  { id: "forest", label: "Forest" },
  { id: "lake", label: "Lake" },
  { id: "flat", label: "Flat" },
];

const PARTICLE_SWATCHES: { id: SnowGlobeConfig["particle"]; label: string; color: string; count: number }[] = [
  { id: "snow", label: "Snow", color: "#ffffff", count: 44 },
  { id: "glitter", label: "Frost", color: "#bae6fd", count: 52 },
  { id: "gold", label: "Gold", color: "#fde047", count: 42 },
  { id: "stars", label: "Stars", color: "#fef3c7", count: 36 },
  { id: "confetti", label: "Festive", color: "#fb7185", count: 40 },
];

const WEATHER_OPTIONS: {
  id: SnowGlobeConfig["weather"];
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "gentle", label: "Soft", Icon: CloudSnow },
  { id: "blizzard", label: "Blizzard", Icon: Wind },
  { id: "golden", label: "Golden", Icon: Sun },
  { id: "starfall", label: "Starfall", Icon: Star },
  { id: "aurora", label: "Aurora", Icon: Waves },
  { id: "mist", label: "Frosty", Icon: CloudFog },
  { id: "fireflies", label: "Fireflies", Icon: Sparkles },
];

const LIGHT_ORBS: {
  id: SnowGlobeConfig["lighting"];
  label: string;
  bg: string;
  tint: string;
}[] = [
  {
    id: "warm",
    label: "Warm",
    bg: "radial-gradient(circle at 36% 32%, #fff8ec 0%, #fbd2a4 52%, #eaa46d 100%)",
    tint: "rgba(255, 198, 138, 0.14)",
  },
  {
    id: "cool",
    label: "Ice blue",
    bg: "radial-gradient(circle at 36% 32%, #f4f9ff 0%, #bad7ff 52%, #7fb2ff 100%)",
    tint: "rgba(125, 185, 255, 0.14)",
  },
  {
    id: "golden",
    label: "Golden",
    bg: "radial-gradient(circle at 36% 32%, #fffef2 0%, #fae9a6 52%, #e6cb74 100%)",
    tint: "rgba(253, 224, 71, 0.12)",
  },
  {
    id: "aurora",
    label: "Rose glow",
    bg: "radial-gradient(circle at 36% 32%, #fff4fa 0%, #dfa5cb 52%, #a86495 100%)",
    tint: "rgba(216, 132, 192, 0.14)",
  },
];

const TUNES: { id: SnowGlobeConfig["tune"]; label: string }[] = [
  { id: "jingle", label: "Jingle Bells" },
  { id: "silent", label: "Silent Night" },
  { id: "wish", label: "Winter Wish" },
  { id: "frost", label: "Frost Chime" },
];

const FAV_STORAGE_KEY = "frost:globe:favs:v1";

function loadFavs(): string[] {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function GlobeEditor({ initial }: { initial: SnowGlobeConfig }) {
  const [config, setConfig] = useState<SnowGlobeConfig>(initial);
  const [past, setPast] = useState<SnowGlobeConfig[]>([]);
  const [future, setFuture] = useState<SnowGlobeConfig[]>([]);
  const [category, setCategory] = useState<DecorationCategory>("buildings");
  const [rightTab, setRightTab] = useState<RightTab>("globe");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [favs, setFavs] = useState<string[]>(() => loadFavs());
  const [zoom, setZoom] = useState(1);
  const [shaking, setShaking] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>("Saved");
  const [hasShaken, setHasShaken] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const stopCarolRef = useRef<(() => void) | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    id: string;
    offsetX: number;
    offsetY: number;
    recorded: boolean;
  } | null>(null);

  useEffect(() => {
    document.title = `${config.title || "Snow Globe"} · The Glass Workshop`;
  }, [config.title]);

  useEffect(() => {
    return () => {
      stopCarolRef.current?.();
      stopCarolRef.current = null;
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const pushHistory = (prev: SnowGlobeConfig = config) => {
    setPast((p) => [...p.slice(-24), prev]);
    setFuture([]);
    setSavedNotice(null);
  };

  const updateConfig = (patch: Partial<SnowGlobeConfig>) => {
    pushHistory();
    setConfig((prev) => ({ ...prev, ...patch, updatedAt: new Date().toISOString() }));
    frostAudio.playTone("pop");
  };

  const handleSave = (toastLabel = "Saved") => {
    const saved: SnowGlobeConfig = {
      ...config,
      updatedAt: new Date().toISOString(),
    };
    saveGlobe(saved);
    unlockSticker("made:globe");
    setConfig(saved);
    setSavedNotice(toastLabel);
    frostAudio.playTone("chime");
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setFuture((f) => [config, ...f.slice(0, 24)]);
    setPast((p) => p.slice(0, -1));
    setConfig(prev);
    setSelectedId(null);
    frostAudio.playTone("pop");
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setPast((p) => [...p.slice(-24), config]);
    setFuture((f) => f.slice(1));
    setConfig(next);
    setSelectedId(null);
    frostAudio.playTone("pop");
  };

  const handleShake = () => {
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    setShaking(false);
    setShakeKey((k) => k + 1);
    requestAnimationFrame(() => setShaking(true));
    setHasShaken(true);
    frostAudio.playTone("shake");
    shakeTimerRef.current = window.setTimeout(() => setShaking(false), 2200);
  };

  const playSelectedCarol = (tune: SnowGlobeConfig["tune"]) => {
    stopCarolRef.current?.();
    stopCarolRef.current = frostAudio.playCarol(tune);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopCarolRef.current?.();
      stopCarolRef.current = null;
      setIsPlaying(false);
    } else {
      playSelectedCarol(config.tune);
    }
  };

  const toggleFav = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    frostAudio.playTone("pop");
  };

  const addDecoration = (kind: string) => {
    pushHistory();
    const item: GlobeItem = {
      id: uid("gi"),
      kind,
      x: Number(((Math.random() - 0.5) * 0.72).toFixed(2)),
      y: kind === "north-star" || kind === "crescent" || kind === "shooting-star" ? -0.35 : Number((Math.random() * 0.2).toFixed(2)),
      scale: GLOBE_DECORATIONS.find((d) => d.id === kind)?.defaultScale || 1,
      flip: false,
    };
    setConfig((prev) => ({
      ...prev,
      items: [...prev.items, item],
      updatedAt: new Date().toISOString(),
    }));
    setSelectedId(item.id);
    frostAudio.playTone("pop");
  };

  const updateSelectedItem = (patch: Partial<GlobeItem>) => {
    if (!selectedId) return;
    pushHistory();
    setConfig((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === selectedId ? { ...it, ...patch } : it)),
    }));
  };

  const removeSelectedItem = () => {
    if (!selectedId) return;
    pushHistory();
    setConfig((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== selectedId),
    }));
    setSelectedId(null);
    frostAudio.playTone("pop");
  };

  const handleDownload = async () => {
    if (!svgRef.current) return;
    const prevSel = selectedId;
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 35));
    try {
      const png = await svgElementToPngDataUrl(svgRef.current, 1000, 1080, 2);
      const slug = (config.title || "frost-globe").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      triggerDownload(png, `${slug}.png`);
      frostAudio.playTone("sparkle");
      setSavedNotice("Downloaded");
    } finally {
      setSelectedId(prevSel);
    }
  };

  const handleAddFramedPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 480;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        const compressed = c.toDataURL("image/jpeg", 0.8);
        pushHistory();
        setConfig((prev) => ({
          ...prev,
          framedPhotoUrl: compressed,
          updatedAt: new Date().toISOString(),
        }));
        frostAudio.playTone("sparkle");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleCopyShare = async () => {
    const saved = { ...config, updatedAt: new Date().toISOString() };
    saveGlobe(saved);
    const { createdAt: _c, updatedAt: _u, ...compactGlobe } = saved;
    const encoded = await encodeCompressedPayload(compactGlobe);
    const url = `${window.location.origin}/globe?d=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setSavedNotice("Link copied");
      frostAudio.playTone("chime");
    } catch {
      setSavedNotice("Saved");
    }
  };

  // Drag decorations inside globe dome (normalized x in [-0.85, 0.85], y in [-0.6, 0.36])
  const toNorm = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * 440;
    const sy = ((clientY - rect.top) / rect.height) * 470;
    return {
      x: (sx - 220) / 145,
      y: (sy - 275) / 150,
    };
  };

  const onItemDown = (e: React.PointerEvent, it: GlobeItem) => {
    e.stopPropagation();
    const p = toNorm(e.clientX, e.clientY);
    dragRef.current = {
      id: it.id,
      offsetX: p.x - it.x,
      offsetY: p.y - it.y,
      recorded: false,
    };
    setSelectedId(it.id);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const onSvgMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (!drag.recorded) {
      pushHistory();
      drag.recorded = true;
    }
    const p = toNorm(e.clientX, e.clientY);
    let nx = Math.max(-0.82, Math.min(0.82, p.x - drag.offsetX));
    let ny = Math.max(-0.7, Math.min(0.32, p.y - drag.offsetY));
    if (config.alignmentGuides ?? true) {
      if (Math.abs(nx) < 0.05) nx = 0;
      const matchY = config.items.find((it) => it.id !== drag.id && Math.abs(it.y - ny) < 0.045);
      if (matchY) ny = matchY.y;
    }
    setConfig((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === drag.id ? { ...it, x: nx, y: ny } : it)),
    }));
  };

  const activeBase = BASE_STYLES.find((b) => b.id === config.base) || BASE_STYLES[1];
  const activeSky = SKY_SWATCHES.find((s) => s.id === config.sky) || SKY_SWATCHES[1];
  const activeParticle = PARTICLE_SWATCHES.find((p) => p.id === config.particle) || PARTICLE_SWATCHES[0];
  const activeLight = LIGHT_ORBS.find((l) => l.id === config.lighting) || LIGHT_ORBS[0];
  const snowfallAmount = config.snowfallAmount ?? 55;
  const particleSpeed = config.particleSpeed ?? 100;
  const brightness = config.brightness ?? 100;
  const alignmentGuides = config.alignmentGuides ?? true;
  const showNames = config.showNames ?? false;

  const particles = useMemo(() => {
    const mult = shaking ? 1.8 : 1;
    const baseCount = Math.round((activeParticle.count * (snowfallAmount / 55)));
    const count = Math.max(0, Math.round(baseCount * (config.weather === "blizzard" ? 1.45 : 1)));
    const speedFactor = Math.max(0.25, particleSpeed / 100);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 56 + ((i * 67) % 328),
      y: 36 + ((i * 53) % 280),
      r: (config.weather === "fireflies" ? 2.4 : 1.6) + (i % 4) * 0.9,
      dur: ((shaking ? 2.2 : config.weather === "blizzard" ? 3.2 : 5.5) + (i % 6) * 1.1) / speedFactor,
      drift: (i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 6) * mult * (config.weather === "blizzard" ? 1.6 : 1),
      color:
        config.weather === "golden"
          ? "#fde047"
          : config.weather === "fireflies"
          ? "#fef08a"
          : config.weather === "starfall"
          ? "#fff8dc"
          : config.weather === "aurora"
          ? i % 2 === 0
            ? "#5eead4"
            : "#bae6fd"
          : config.particle === "confetti"
          ? ["#fb7185", "#fde047", "#38bdf8", "#4ade80"][pMod(i, 4)]
          : activeParticle.color,
    }));
  }, [activeParticle.color, activeParticle.count, config.particle, config.weather, particleSpeed, shaking, snowfallAmount]);

  function pMod(n: number, m: number) {
    return ((n % m) + m) % m;
  }

  const visibleDecorations =
    category === "favourites"
      ? GLOBE_DECORATIONS.filter((d) => favs.includes(d.id))
      : GLOBE_DECORATIONS.filter((d) => d.category === category);

  const selectedItem = config.items.find((i) => i.id === selectedId);

  const renderDomeGeometry = (props?: React.SVGProps<SVGElement>) => {
    if (config.shape === "oval") {
      return <ellipse key="oval" cx="220" cy="188" rx="132" ry="164" {...(props as React.SVGProps<SVGEllipseElement>)} />;
    }
    if (config.shape === "vintage") {
      return <path key="vintage" d="M44 334 V178 A176 146 0 0 1 396 178 V334 Z" {...(props as React.SVGProps<SVGPathElement>)} />;
    }
    if (config.shape === "heart") {
      return (
        <path
          key="heart"
          d="M220 342 C58 242 30 120 116 74 C168 48 206 78 220 110 C234 78 272 48 324 74 C410 120 382 242 220 342 Z"
          {...(props as React.SVGProps<SVGPathElement>)}
        />
      );
    }
    return <circle key="round" cx="220" cy="194" r="168" {...(props as React.SVGProps<SVGCircleElement>)} />;
  };

  const isDarkSky = config.sky === "midnight" || config.sky === "aurora" || config.sky === "sunset";

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#081529] text-snow lg:h-[100dvh] lg:overflow-hidden">
      {/* Top Studio Bar (compact 2-row wrap on mobile so every control stays accessible) */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-y-1.5 border-b border-aurora/20 bg-[#0b1f38] px-3 py-2 shadow-lg sm:h-14 sm:flex-nowrap sm:px-4 sm:py-0">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial sm:gap-3">
          <button
            type="button"
            onClick={() => navigate("/globe", { curtain: true, label: "the glass workshop" })}
            aria-label="Back to workshop"
            className="grid h-8 w-8 shrink-0 place-items-center rounded text-snow/85 transition-colors hover:bg-white/10 hover:text-brass"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={config.title}
            onChange={(e) => {
              setConfig((p) => ({ ...p, title: e.target.value }));
              setSavedNotice(null);
            }}
            aria-label="Globe title"
            className="font-display min-w-0 flex-1 bg-transparent text-lg text-snow placeholder:text-snow/40 focus:outline-none sm:w-64 sm:flex-initial sm:text-xl"
          />
          {savedNotice && (
            <span className="caps hidden shrink-0 items-center gap-1 text-[0.52rem] text-aurora/80 sm:inline-flex">
              {savedNotice} <Check className="h-3 w-3" />
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            handleSave("Saved");
            navigate("/globe", { curtain: true, label: "the glass workshop" });
          }}
          className="caps shrink-0 rounded bg-snow px-3.5 py-1.5 text-[0.56rem] font-semibold text-glacier transition-colors hover:bg-brass sm:hidden"
        >
          Finish
        </button>

        <div className="no-scrollbar flex w-full items-center justify-between gap-1 overflow-x-auto border-t border-aurora/10 pt-1.5 sm:w-auto sm:justify-end sm:gap-2 sm:border-t-0 sm:pt-0">
          <button type="button" onClick={() => handleSave()} title="Save" className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10">
            <Save className="h-4 w-4" />
          </button>
          <button type="button" onClick={handleUndo} disabled={past.length === 0} title="Undo" className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10 disabled:opacity-35">
            <Undo2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={handleRedo} disabled={future.length === 0} title="Redo" className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10 disabled:opacity-35">
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => updateConfig({ sky: config.sky === "midnight" ? "daytime" : "midnight" })}
            title="Toggle day / night sky"
            className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10"
          >
            {isDarkSky ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button type="button" onClick={togglePlay} title="Toggle music box" className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10">
            {isPlaying ? <Pause className="h-4 w-4 text-brass" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => updateConfig({ items: [] })}
            title="Clear decorations"
            className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setRightTab((t) => (t === "yours" ? "globe" : "yours"))}
            title="Details & share"
            className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => void handleDownload()} title="Download PNG" className="grid h-8 w-8 shrink-0 place-items-center rounded hover:bg-white/10">
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              handleSave("Saved");
              navigate("/globe", { curtain: true, label: "the glass workshop" });
            }}
            className="caps ml-1 hidden shrink-0 rounded bg-snow px-4 py-1.5 text-[0.58rem] font-semibold text-glacier transition-colors hover:bg-brass sm:inline-block"
          >
            Finish
          </button>
        </div>
      </header>

      {/* Main 3-Column Workshop */}
      <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[175px_1fr_290px]">
        {/* Left Decorations Sidebar */}
        <aside className="flex flex-col border-b border-aurora/15 bg-[#0a1a30] p-2 lg:min-h-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <p className="caps px-3 pb-2 pt-2 text-[0.52rem] text-aurora/75">Decorations</p>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
            {DECORATION_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`whitespace-nowrap rounded px-3.5 py-2.5 text-left font-display text-base transition-colors ${
                  category === c.id
                    ? "bg-[#eef4fa] font-medium text-[#0a1d36] shadow"
                    : "text-snow/80 hover:bg-white/10"
                }`}
              >
                {c.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto hidden border-t border-aurora/15 px-3 pt-3 text-xs text-frost/60 lg:block">
            {selectedItem ? (
              <span className="text-brass">
                {GLOBE_DECORATIONS.find((d) => d.id === selectedItem.kind)?.label || "Selected"}
              </span>
            ) : (
              "▸ Select one"
            )}
          </div>
        </aside>

        {/* Center Planked Workshop Stage + Bottom Tray */}
        <main className="flex min-w-0 flex-col lg:min-h-0 lg:overflow-hidden">
          <div
            className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden p-3 sm:p-4"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 65% 65% at 50% 48%, rgba(56,189,248,0.14), transparent 72%), repeating-linear-gradient(180deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 1px, transparent 44px), linear-gradient(180deg, #10243d 0%, #0b1b30 60%, #081526 100%)",
            }}
          >
            {/* Top-left Zoom Controls */}
            <div className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full border border-aurora/25 bg-[#061324]/75 px-2 py-1 text-snow/85 backdrop-blur">
              <button type="button" onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))} className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10" aria-label="Zoom out">
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => setZoom(1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10" aria-label="Reset zoom">
                <Maximize2 className="h-3 w-3" />
              </button>
              <button type="button" onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))} className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10" aria-label="Zoom in">
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Top-right Shake Button */}
            <button
              type="button"
              onClick={handleShake}
              className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-snow px-4 py-1.5 font-display text-sm font-semibold text-glacier shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0369a1]" />
              Shake
            </button>

            {/* Center Illustrated Interactive Snow Globe */}
            <div
              className="flex min-h-0 flex-1 items-center justify-center transition-transform duration-300"
              style={{ transform: `scale(${zoom})` }}
            >
              <svg
                key={`globe-svg-${shakeKey}`}
                ref={svgRef}
                viewBox="0 0 440 470"
                className={`block h-full max-h-[min(44dvh,380px)] w-auto max-w-full touch-none select-none drop-shadow-[0_28px_42px_rgba(0,0,0,0.58)] lg:max-h-[min(460px,calc(100dvh-225px))] ${
                  shaking ? "animate-frost-globe-shake" : ""
                }`}
                onPointerMove={onSvgMove}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerLeave={() => {
                  dragRef.current = null;
                }}
                onClick={() => setSelectedId(null)}
                aria-label="Interactive snow globe canvas"
              >
                <defs>
                  <clipPath id="edDomeClip" key={`clip-${config.shape}`}>
                    {renderDomeGeometry()}
                  </clipPath>
                  <linearGradient id="edSkyGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={activeSky.top} />
                    <stop offset="56%" stopColor={activeSky.mid} />
                    <stop offset="100%" stopColor={activeSky.bot} />
                  </linearGradient>
                  <linearGradient id="edBaseGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={activeBase.top} />
                    <stop offset="100%" stopColor={activeBase.bot} />
                  </linearGradient>
                </defs>

                {/* Base shadow */}
                <ellipse cx="220" cy="442" rx="160" ry="14" fill="#030912" opacity="0.58" />

                {/* Pedestal Base */}
                <path d="M104 340 H336 L364 424 H76 Z" fill="url(#edBaseGrad)" />
                <rect x="92" y="336" width="256" height="10" rx="5" fill="#0a1626" opacity="0.88" />
                <rect x="64" y="422" width="312" height="18" rx="6" fill="#0a1626" opacity="0.92" />
                <line x1="98" y1="350" x2="342" y2="350" stroke={activeBase.trim} strokeWidth="3.5" opacity="0.9" />
                <line x1="80" y1="412" x2="360" y2="412" stroke={activeBase.trim} strokeWidth="3.5" opacity="0.85" />

                {/* Engraved Name Plaque (auto-scales font & tracking so text always fits cleanly) */}
                {(() => {
                  const plaqueText = (config.plaque?.trim() || config.initials?.trim() || "HELLO").toUpperCase();
                  const len = plaqueText.length;
                  const fontSize = len > 22 ? 9.2 : len > 17 ? 10.6 : len > 13 ? 11.8 : 13.5;
                  const tracking = len > 22 ? 0.6 : len > 17 ? 1.0 : len > 13 ? 1.4 : 2.0;
                  const msg = config.engravedMessage?.trim() || "";
                  const msgSize = msg.length > 28 ? 7.8 : msg.length > 20 ? 8.8 : 9.6;
                  return (
                    <g>
                      <defs>
                        <clipPath id="plaqueTextClip">
                          <rect x="122" y="362" width="196" height="44" rx="3" />
                        </clipPath>
                      </defs>
                      <rect
                        x="114"
                        y="362"
                        width="212"
                        height={msg ? "42" : "34"}
                        rx="4"
                        fill="rgba(0,0,0,0.28)"
                        stroke={activeBase.trim}
                        strokeWidth="1.5"
                      />
                      <g clipPath="url(#plaqueTextClip)">
                        <text
                          x="220"
                          y={msg ? "380" : "384"}
                          textAnchor="middle"
                          fill={config.base === "marble" ? "#1e293b" : "#fffbf4"}
                          fontSize={fontSize}
                          letterSpacing={tracking}
                          fontFamily="Cormorant Garamond, Georgia, serif"
                        >
                          {plaqueText}
                        </text>
                        {msg && (
                          <text
                            x="220"
                            y="396"
                            textAnchor="middle"
                            fill={config.base === "marble" ? "#334155" : "#fde68a"}
                            fontSize={msgSize}
                            fontStyle="italic"
                            letterSpacing="0.5"
                            fontFamily="Cormorant Garamond, Georgia, serif"
                          >
                            {msg}
                          </text>
                        )}
                      </g>
                    </g>
                  );
                })()}

                {/* Glass Interior */}
                <g clipPath="url(#edDomeClip)" style={{ filter: `brightness(${brightness}%)` }}>
                  <rect x="30" y="16" width="380" height="350" fill="url(#edSkyGrad)" />

                  {/* Aurora glow when aurora sky or aurora weather chosen */}
                  {(config.sky === "aurora" || config.weather === "aurora") && (
                    <path d="M20 120 Q120 42 230 130 T420 92 V190 Q290 220 160 155 T20 185 Z" fill="#2dd4bf" opacity="0.34" />
                  )}

                  {/* Light orb atmosphere tint */}
                  <rect x="30" y="16" width="380" height="350" fill={activeLight.tint} className="pointer-events-none" />

                  {/* Frosty mist veil */}
                  {config.weather === "mist" && (
                    <rect x="30" y="210" width="380" height="160" fill="#eef6fc" opacity="0.28" className="pointer-events-none" />
                  )}

                  {/* Background Terrain */}
                  {config.terrain === "mountains" && (
                    <path d="M30 278 L112 182 L196 268 L288 172 L396 276 V370 H30 Z" fill="#536b84" opacity="0.48" />
                  )}
                  {config.terrain === "forest" && (
                    <g fill="#0e3b27" opacity="0.72">
                      {[75, 115, 155, 285, 325, 365].map((tx) => (
                        <polygon key={tx} points={`${tx},212 ${tx - 24},290 ${tx + 24},290`} />
                      ))}
                    </g>
                  )}
                  {config.terrain === "hills" && (
                    <path d="M30 264 Q140 228 240 266 T410 250 V370 H30 Z" fill="#dbe8f2" opacity="0.65" />
                  )}

                  {/* Snow Ground */}
                  <path d="M30 286 Q220 262 410 286 V370 H30 Z" fill="#f7fbff" />

                  {config.terrain === "lake" && (
                    <ellipse cx="220" cy="316" rx="110" ry="26" fill="#a8d5ee" opacity="0.92" />
                  )}

                  {/* Optional Framed Photo Keepsake */}
                  {config.framedPhotoUrl && (
                    <g transform="translate(220 158) rotate(-4)">
                      <rect x="-42" y="-34" width="84" height="68" rx="4" fill="#fffdf8" stroke="#e8b86d" strokeWidth="3.5" />
                      <image
                        href={config.framedPhotoUrl}
                        x="-36"
                        y="-28"
                        width="72"
                        height="56"
                        preserveAspectRatio="xMidYMid slice"
                      />
                    </g>
                  )}

                  {/* Draggable Placed Decorations */}
                  {[...config.items]
                    .sort((a, b) => a.y - b.y)
                    .map((it) => {
                      const cx = 220 + it.x * 145;
                      const cy = 275 + it.y * 150;
                      const sx = it.flip ? -it.scale : it.scale;
                      const isSel = it.id === selectedId;
                      return (
                        <g
                          key={it.id}
                          transform={`translate(${cx} ${cy}) rotate(${it.rotation || 0}) scale(${sx} ${it.scale})`}
                          onPointerDown={(e) => onItemDown(e, it)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(it.id);
                          }}
                          className="cursor-grab active:cursor-grabbing"
                        >
                          {isSel && (
                            <circle
                              r="32"
                              fill="rgba(232,184,109,0.18)"
                              stroke="#e8b86d"
                              strokeWidth="2"
                              strokeDasharray="4 4"
                            />
                          )}
                          <GlobeDecorationGlyph kind={it.kind} />
                          {showNames && (
                            <text
                              y="40"
                              textAnchor="middle"
                              fill="#0a1d36"
                              fontSize="8.5"
                              fontFamily="Cormorant Garamond, Georgia, serif"
                              transform={it.flip ? "scale(-1 1)" : undefined}
                            >
                              {GLOBE_DECORATIONS.find((d) => d.id === it.kind)?.label || it.kind}
                            </text>
                          )}
                        </g>
                      );
                    })}

                  {/* Alignment Center Guide while dragging */}
                  {alignmentGuides && selectedItem && dragRef.current && (
                    <line
                      x1="220"
                      y1="28"
                      x2="220"
                      y2="345"
                      stroke="#e8b86d"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                      opacity="0.7"
                      className="pointer-events-none"
                    />
                  )}

                  {/* Swirling Particles */}
                  <g className="pointer-events-none">
                    {particles.map((p) => (
                      <circle
                        key={p.id}
                        cx={p.x}
                        cy={p.y}
                        r={p.r}
                        fill={p.color}
                        opacity={config.weather === "fireflies" ? 0.85 : 0.72 + (p.id % 3) * 0.09}
                      >
                        <animateTransform
                          attributeName="transform"
                          type="translate"
                          values={`0 -26; ${p.drift} 118`}
                          dur={`${p.dur}s`}
                          begin={`${-p.id * 0.25}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    ))}
                  </g>
                </g>

                {/* Glass Outer Rim & Specular Arc */}
                {renderDomeGeometry({ fill: "none", stroke: "#ffffff", strokeWidth: 3, opacity: 0.58 })}
                <path
                  d={
                    config.shape === "oval"
                      ? "M130 124 A106 136 0 0 1 186 52"
                      : "M108 134 A136 136 0 0 1 182 64"
                  }
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="10"
                  strokeLinecap="round"
                  opacity="0.48"
                />
              </svg>
            </div>

            {/* Selected Decoration Quick Edit Bar */}
            {selectedItem && (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-aurora/30 bg-[#061324]/90 px-3 py-1.5 shadow-xl">
                <button type="button" onClick={() => updateSelectedItem({ scale: Math.min(2.1, Number((selectedItem.scale + 0.12).toFixed(2))) })} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs hover:bg-white/10">
                  <Plus className="h-3.5 w-3.5" /> Bigger
                </button>
                <button type="button" onClick={() => updateSelectedItem({ scale: Math.max(0.5, Number((selectedItem.scale - 0.12).toFixed(2))) })} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs hover:bg-white/10">
                  <Minus className="h-3.5 w-3.5" /> Smaller
                </button>
                <button
                  type="button"
                  onClick={() => updateSelectedItem({ rotation: ((selectedItem.rotation || 0) - 15 + 360) % 360 })}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs hover:bg-white/10"
                  title="Rotate left"
                  aria-label="Rotate left"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelectedItem({ rotation: ((selectedItem.rotation || 0) + 15) % 360 })}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs hover:bg-white/10"
                  title="Rotate right"
                  aria-label="Rotate right"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => updateSelectedItem({ flip: !selectedItem.flip })} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs hover:bg-white/10">
                  <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip
                </button>
                <button type="button" onClick={removeSelectedItem} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-950/60">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
                <button type="button" onClick={() => setSelectedId(null)} className="grid h-6 w-6 place-items-center rounded-full bg-snow text-glacier">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Bottom Horizontal Decoration Tray */}
          <div className="shrink-0 border-t border-aurora/20 bg-[#09182c] px-3 py-2.5">
            {visibleDecorations.length === 0 ? (
              <p className="py-4 text-center font-display text-sm italic text-frost/65">
                Tap the star on any decoration to keep it in your Favourites!
              </p>
            ) : (
              <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto pb-1 sm:gap-2.5">
                {visibleDecorations.map((item) => {
                  const isFav = favs.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => addDecoration(item.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") addDecoration(item.id);
                      }}
                      className="group relative flex w-24 shrink-0 cursor-pointer flex-col items-center justify-center rounded-lg border border-aurora/20 bg-[#0f243f] px-2 pb-2 pt-3 text-center transition-all hover:border-brass hover:bg-[#153154]"
                    >
                      <button
                        type="button"
                        onClick={(e) => toggleFav(e, item.id)}
                        aria-label={`Favourite ${item.label}`}
                        className="absolute right-1.5 top-1.5 text-frost/45 transition-colors hover:text-brass"
                      >
                        <Star className={`h-3.5 w-3.5 ${isFav ? "fill-brass text-brass" : ""}`} />
                      </button>
                      <GlobeDecorationPreview kind={item.id} />
                      <span className="mt-1 font-display text-[0.7rem] leading-tight text-snow/90">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>

        {/* Right Customizer Panel (Frosted Ice) */}
        <aside className="flex flex-col border-t border-aurora/20 bg-[#eef4fa] p-4 text-[#0a1d36] lg:min-h-0 lg:overflow-hidden lg:border-l lg:border-t-0">
          {/* 4 Tabs */}
          <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-[#0c4a6e]/15 pb-3">
            {(["globe", "yours", "sound", "quests"] as RightTab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRightTab(t)}
                className={`rounded py-1.5 font-display text-sm capitalize transition-colors ${
                  rightTab === t ? "bg-[#0369a1] text-white shadow" : "text-[#0a1d36]/75 hover:bg-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
            {rightTab === "globe" && (
              <>
                {/* GLASS */}
                <div>
                  <p className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">Glass</p>
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {GLASS_SHAPES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => updateConfig({ shape: g.id })}
                        className={`flex flex-col items-center gap-1 rounded border-2 p-1.5 transition-all ${
                          config.shape === g.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                        }`}
                      >
                        <svg viewBox="0 0 40 40" className="h-8 w-8" aria-hidden="true">
                          {g.id === "round" && <circle cx="20" cy="20" r="14" fill="#d9edf9" stroke="#0c4a6e" strokeWidth="1.5" />}
                          {g.id === "oval" && <ellipse cx="20" cy="20" rx="11" ry="15" fill="#d9edf9" stroke="#0c4a6e" strokeWidth="1.5" />}
                          {g.id === "heart" && <path d="M20 33 C8 25 6 14 13 10 C17 8 20 12 20 14 C20 12 23 8 27 10 C34 14 32 25 20 33 Z" fill="#d9edf9" stroke="#0c4a6e" strokeWidth="1.5" />}
                          {g.id === "vintage" && <path d="M8 32 V18 A12 12 0 0 1 32 18 V32 Z" fill="#d9edf9" stroke="#0c4a6e" strokeWidth="1.5" />}
                        </svg>
                        <span className="font-display text-[0.68rem]">{g.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* BASE */}
                <div>
                  <p className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">Base</p>
                  <div className="mt-2 grid grid-cols-5 gap-1">
                    {BASE_STYLES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => updateConfig({ base: b.id })}
                        className={`flex flex-col items-center gap-1 rounded border-2 p-1 transition-all ${
                          config.base === b.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                        }`}
                      >
                        <svg viewBox="0 0 40 28" className="h-6 w-8" aria-hidden="true">
                          <path d="M8 6 H32 L36 24 H4 Z" fill={b.top} />
                          <line x1="7" y1="10" x2="33" y2="10" stroke={b.trim} strokeWidth="2" />
                          <line x1="5" y1="20" x2="35" y2="20" stroke={b.trim} strokeWidth="2" />
                        </svg>
                        <span className="font-display text-[0.62rem]">{b.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* SKY */}
                <div>
                  <p className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">Sky</p>
                  <div className="mt-2 grid grid-cols-5 gap-1.5">
                    {SKY_SWATCHES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => updateConfig({ sky: s.id })}
                        title={s.label}
                        className={`grid aspect-square place-items-center rounded-full border-2 p-0.5 transition-all ${
                          config.sky === s.id ? "border-[#0369a1] scale-105" : "border-transparent hover:border-[#0369a1]/40"
                        }`}
                      >
                        <span
                          className="block h-full w-full rounded-full"
                          style={{ background: `linear-gradient(180deg, ${s.top} 0%, ${s.mid} 60%, ${s.bot} 100%)` }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* BACKDROP */}
                <div>
                  <p className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">Backdrop</p>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {BACKDROPS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => updateConfig({ terrain: t.id })}
                        className={`flex flex-col items-center gap-1 rounded border-2 p-1 transition-all ${
                          config.terrain === t.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                        }`}
                      >
                        <svg viewBox="0 0 60 36" className="h-7 w-full rounded bg-[#cfe4f3]" aria-hidden="true">
                          {t.id === "mountains" && <path d="M0 28 L18 10 L32 24 L46 8 L60 28 V36 H0 Z" fill="#536b84" />}
                          {t.id === "forest" && (
                            <g fill="#165031">
                              {[10, 22, 34, 46].map((x) => (
                                <polygon key={x} points={`${x},12 ${x - 7},28 ${x + 7},28`} />
                              ))}
                            </g>
                          )}
                          {t.id === "hills" && <path d="M0 22 Q20 14 40 24 T60 22 V36 H0 Z" fill="#eef5fa" />}
                          {t.id === "lake" && <ellipse cx="30" cy="28" rx="22" ry="6" fill="#7dd3fc" />}
                          <rect y="28" width="60" height="8" fill="#f8fbff" />
                        </svg>
                        <span className="font-display text-[0.66rem]">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* SNOW */}
                <div>
                  <p className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">Snow</p>
                  <div className="mt-2 grid grid-cols-5 gap-1.5">
                    {PARTICLE_SWATCHES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updateConfig({ particle: p.id })}
                        title={p.label}
                        className={`flex flex-col items-center gap-1 rounded border-2 p-1 transition-all ${
                          config.particle === p.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                        }`}
                      >
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0f293c]">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                        </span>
                        <span className="font-display text-[0.6rem]">{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* WEATHER */}
                <div>
                  <p className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">Weather</p>
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {WEATHER_OPTIONS.map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => updateConfig({ weather: id })}
                        className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                          config.weather === id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                        }`}
                      >
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0a2335] text-white">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="font-display text-[0.66rem] text-[#0a1d36]">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* LIGHT */}
                <div>
                  <p className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">Light</p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {LIGHT_ORBS.map((orb) => (
                      <button
                        key={orb.id}
                        type="button"
                        onClick={() => updateConfig({ lighting: orb.id })}
                        title={orb.label}
                        className={`grid aspect-square place-items-center rounded-lg border-2 p-1.5 transition-all ${
                          config.lighting === orb.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                        }`}
                      >
                        <span
                          className="block h-full w-full rounded-full shadow-inner"
                          style={{ background: orb.bg }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* SLIDERS */}
                <div className="space-y-3.5 pt-1">
                  <label className="block">
                    <span className="caps flex items-center justify-between text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                      Snowfall <span className="font-display text-xs font-normal tracking-normal text-[#334155]">{snowfallAmount}%</span>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={snowfallAmount}
                      onChange={(e) => setConfig((p) => ({ ...p, snowfallAmount: Number(e.target.value) }))}
                      className="mt-1.5 w-full accent-[#0369a1]"
                    />
                  </label>

                  <label className="block">
                    <span className="caps flex items-center justify-between text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                      Particle speed <span className="font-display text-xs font-normal tracking-normal text-[#334155]">{particleSpeed}%</span>
                    </span>
                    <input
                      type="range"
                      min="25"
                      max="250"
                      value={particleSpeed}
                      onChange={(e) => setConfig((p) => ({ ...p, particleSpeed: Number(e.target.value) }))}
                      className="mt-1.5 w-full accent-[#0369a1]"
                    />
                  </label>

                  <label className="block">
                    <span className="caps flex items-center justify-between text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                      Brightness <span className="font-display text-xs font-normal tracking-normal text-[#334155]">{brightness}%</span>
                    </span>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={brightness}
                      onChange={(e) => setConfig((p) => ({ ...p, brightness: Number(e.target.value) }))}
                      className="mt-1.5 w-full accent-[#0369a1]"
                    />
                  </label>
                </div>

                {/* TOGGLES */}
                <div className="space-y-3 border-t border-[#0c4a6e]/10 pt-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-sm font-medium text-[#0a1d36]">Alignment guides</p>
                      <p className="font-display text-xs italic text-[#64748b]">Snap things into line as you move them.</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={alignmentGuides}
                      onClick={() => updateConfig({ alignmentGuides: !alignmentGuides })}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                        alignmentGuides ? "bg-[#0a2335]" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          alignmentGuides ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-sm font-medium text-[#0a1d36]">Show character names</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showNames}
                      onClick={() => updateConfig({ showNames: !showNames })}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                        showNames ? "bg-[#0a2335]" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          showNames ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </>
            )}

            {rightTab === "yours" && (
              <div className="space-y-4">
                <label className="block">
                  <span className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    Name your world
                  </span>
                  <input
                    type="text"
                    value={config.title}
                    onChange={(e) => {
                      setConfig((p) => ({ ...p, title: e.target.value }));
                      setSavedNotice(null);
                    }}
                    placeholder="Christmas Village"
                    className="font-display mt-1.5 w-full rounded border border-[#0c4a6e]/20 bg-white px-3 py-2 text-base text-[#0a1d36] focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    Your name on the base
                  </span>
                  <input
                    type="text"
                    value={config.plaque}
                    maxLength={28}
                    onChange={(e) => {
                      setConfig((p) => ({ ...p, plaque: e.target.value }));
                      setSavedNotice(null);
                    }}
                    placeholder="Hello"
                    className="font-display mt-1.5 w-full rounded border border-[#0c4a6e]/20 bg-white px-3 py-2 text-base text-[#0a1d36] focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    Or just initials
                  </span>
                  <input
                    type="text"
                    value={config.initials || ""}
                    maxLength={5}
                    onChange={(e) => {
                      setConfig((p) => ({ ...p, initials: e.target.value.toUpperCase() }));
                      setSavedNotice(null);
                    }}
                    placeholder=""
                    className="font-display mt-1.5 w-full rounded border border-[#0c4a6e]/20 bg-white px-3 py-2 text-base uppercase text-[#0a1d36] focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    Engraved message
                  </span>
                  <input
                    type="text"
                    value={config.engravedMessage || ""}
                    maxLength={28}
                    onChange={(e) => {
                      setConfig((p) => ({ ...p, engravedMessage: e.target.value }));
                      setSavedNotice(null);
                    }}
                    placeholder="est. Christmas 2026"
                    className="font-display mt-1.5 w-full rounded border border-[#0c4a6e]/20 bg-white px-3 py-2 text-base text-[#0a1d36] placeholder:text-[#94a3b8] focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    A favourite quote
                  </span>
                  <textarea
                    rows={3}
                    value={config.quote || ""}
                    onChange={(e) => {
                      setConfig((p) => ({ ...p, quote: e.target.value }));
                      setSavedNotice(null);
                    }}
                    className="font-display mt-1.5 w-full resize-y rounded border border-[#0c4a6e]/20 bg-white px-3 py-2 text-sm text-[#0a1d36] focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="caps text-[0.52rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    A date to remember
                  </span>
                  <input
                    type="date"
                    value={config.rememberDate || ""}
                    onChange={(e) => {
                      setConfig((p) => ({ ...p, rememberDate: e.target.value }));
                      setSavedNotice(null);
                    }}
                    className="font-display mt-1.5 w-full rounded border border-[#0c4a6e]/20 bg-white px-3 py-2 text-base text-[#0a1d36] focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => addDecoration("signpost")}
                    className="rounded border border-[#0c4a6e]/20 bg-white px-2.5 py-2 font-display text-xs text-[#0a1d36] transition-colors hover:border-[#0369a1] hover:bg-[#d7eaf9]"
                  >
                    + Add a signboard
                  </button>
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="rounded border border-[#0c4a6e]/20 bg-white px-2.5 py-2 font-display text-xs text-[#0a1d36] transition-colors hover:border-[#0369a1] hover:bg-[#d7eaf9]"
                  >
                    + Add a framed photo
                  </button>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAddFramedPhoto}
                    className="hidden"
                  />
                </div>

                {config.framedPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => updateConfig({ framedPhotoUrl: undefined })}
                    className="w-full rounded border border-rose-300 bg-rose-50 py-1.5 font-display text-xs text-rose-700 hover:bg-rose-100"
                  >
                    Remove framed photo
                  </button>
                )}

                <div className="flex flex-col gap-2 border-t border-[#0c4a6e]/10 pt-3">
                  <button type="button" onClick={() => void handleCopyShare()} className="caps inline-flex items-center justify-center gap-2 rounded bg-[#0369a1] py-2.5 text-[0.58rem] text-white hover:bg-[#0c4a6e]">
                    <Share2 className="h-3.5 w-3.5" /> Copy share link
                  </button>
                  <button type="button" onClick={() => void handleDownload()} className="caps inline-flex items-center justify-center gap-2 rounded border border-[#0369a1]/40 bg-white py-2.5 text-[0.58rem] text-[#0369a1] hover:bg-[#d7eaf9]">
                    <Download className="h-3.5 w-3.5" /> Download PNG
                  </button>
                </div>
              </div>
            )}

            {rightTab === "sound" && (
              <div className="space-y-2.5">
                <p className="caps text-[0.52rem] font-semibold text-[#0369a1]">Music box melody</p>
                {TUNES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      updateConfig({ tune: t.id });
                      playSelectedCarol(t.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border-2 px-3.5 py-2.5 font-display text-base transition-all ${
                      config.tune === t.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-[#0c4a6e]/10 bg-white/80 hover:bg-white"
                    }`}
                  >
                    <span>{t.label}</span>
                    {config.tune === t.id && isPlaying ? <Pause className="h-4 w-4 text-[#0369a1]" /> : <Play className="h-4 w-4 opacity-50" />}
                  </button>
                ))}
              </div>
            )}

            {rightTab === "quests" && (
              <div className="space-y-2.5">
                <p className="caps text-[0.52rem] font-semibold text-[#0369a1]">Workshop quests</p>
                {[
                  { label: "Place 3 buildings or items", done: config.items.length >= 3 },
                  { label: "Shake the snow globe", done: hasShaken },
                  { label: "Engrave your plaque", done: config.plaque.trim().length > 0 && config.plaque !== "HELLO" },
                  { label: "Favourite a decoration", done: favs.length > 0 },
                ].map((q) => (
                  <div key={q.label} className="flex items-center gap-2.5 rounded-lg bg-white/85 px-3 py-2.5 text-sm">
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${q.done ? "border-[#0369a1] bg-[#0369a1] text-white" : "border-slate-300"}`}>
                      {q.done && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className={q.done ? "line-through opacity-60" : ""}>{q.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
