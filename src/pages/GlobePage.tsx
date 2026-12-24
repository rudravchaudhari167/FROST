import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Music,
  Pencil,
  Plus,
  RotateCw,
  Save,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { StudioHeader } from "../components/StudioHeader";
import { SnowGlobe3D } from "../components/SnowGlobe3D";
import { FrostButton } from "../components/FrostButton";
import { FrostElf } from "../components/FrostElf";
import { GlobeWorldChooser } from "../components/GlobeWorldChooser";
import { SnowCanvas } from "../components/SnowCanvas";
import { frostAudio } from "../lib/audio";
import { navigate, matchRoute } from "../lib/router";
import {
  decodePayload,
  deleteGlobe,
  encodePayload,
  getGlobe,
  listGlobes,
  saveGlobe,
  type GlobeItem,
  type SnowGlobeConfig,
  uid,
} from "../lib/storage";

const FEATURED_GLOBES: SnowGlobeConfig[] = [
  {
    id: "featured-aurora",
    title: "Aurora Borealis Cabin",
    plaque: "NORTHERN LIGHTS",
    shape: "round",
    base: "ice",
    sky: "aurora",
    particle: "glitter",
    weather: "gentle",
    lighting: "aurora",
    terrain: "mountains",
    tune: "silent",
    items: [
      { id: "a1", kind: "cabin", x: -0.1, y: 0, scale: 1.05 },
      { id: "a2", kind: "pine", x: -0.58, y: -0.1, scale: 1 },
      { id: "a3", kind: "pine", x: 0.48, y: 0.1, scale: 0.9 },
      { id: "a4", kind: "snowman", x: 0.25, y: 0.2, scale: 0.9 },
    ],
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "featured-midnight",
    title: "Midnight Candlelight",
    plaque: "SILENT NIGHT",
    shape: "vintage",
    base: "brass",
    sky: "midnight",
    particle: "gold",
    weather: "starfall",
    lighting: "golden",
    terrain: "hills",
    tune: "jingle",
    items: [
      { id: "m1", kind: "cabin", x: 0.12, y: 0, scale: 1 },
      { id: "m2", kind: "lamp", x: -0.25, y: 0.25, scale: 1 },
      { id: "m3", kind: "gift", x: -0.05, y: 0.3, scale: 1 },
      { id: "m4", kind: "pine", x: 0.52, y: -0.1, scale: 1.1 },
    ],
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "featured-velvet",
    title: "Cranberry Hearth",
    plaque: "WARM WISHES",
    shape: "oval",
    base: "velvet",
    sky: "sunset",
    particle: "snow",
    weather: "blizzard",
    lighting: "warm",
    terrain: "forest",
    tune: "wish",
    items: [
      { id: "v1", kind: "cabin", x: -0.18, y: 0, scale: 1.05 },
      { id: "v2", kind: "snowman", x: 0.34, y: 0.2, scale: 1.05 },
      { id: "v3", kind: "gift", x: 0.15, y: 0.3, scale: 1 },
      { id: "v4", kind: "pine", x: -0.6, y: 0, scale: 0.95 },
    ],
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "featured-rose",
    title: "Rose Frost Morning",
    plaque: "WINTER MAGIC",
    shape: "round",
    base: "marble",
    sky: "rose",
    particle: "confetti",
    weather: "gentle",
    lighting: "cool",
    terrain: "lake",
    tune: "frost",
    items: [
      { id: "r1", kind: "pine", x: -0.35, y: 0, scale: 1.1 },
      { id: "r2", kind: "pine", x: 0.38, y: 0, scale: 0.95 },
      { id: "r3", kind: "snowman", x: 0, y: 0.15, scale: 1.15 },
      { id: "r4", kind: "lamp", x: -0.55, y: 0.15, scale: 0.9 },
    ],
    createdAt: "",
    updatedAt: "",
  },
];

function createBlankGlobe(): SnowGlobeConfig {
  return {
    id: uid("globe"),
    title: "My Frost Globe",
    plaque: "FROST · 2026",
    shape: "round",
    base: "brass",
    sky: "midnight",
    particle: "snow",
    weather: "gentle",
    lighting: "warm",
    terrain: "hills",
    tune: "silent",
    items: [
      { id: uid("item"), kind: "cabin", x: -0.15, y: 0, scale: 1 },
      { id: uid("item"), kind: "pine", x: 0.48, y: 0, scale: 1 },
      { id: uid("item"), kind: "snowman", x: 0.2, y: 0.2, scale: 0.95 },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function GlobeBuilder({ initial }: { initial: SnowGlobeConfig }) {
  const [config, setConfig] = useState<SnowGlobeConfig>(initial);
  const [tab, setTab] = useState<"vessel" | "sky" | "scene">("vessel");
  const [shakeCount, setShakeCount] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [playingTune, setPlayingTune] = useState(false);

  useEffect(() => {
    document.title = `${config.title || "Snow Globe"} · Crystal Atelier · FROST`;
  }, [config.title]);

  const update = <K extends keyof SnowGlobeConfig>(key: K, val: SnowGlobeConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = () => {
    const saved = saveGlobe(config);
    setConfig(saved);
    frostAudio.playTone("sparkle");
    setStatusMsg("Saved to your Snow Globe shelf!");
    window.setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleShare = async () => {
    const saved = saveGlobe(config);
    setConfig(saved);
    const url = `${window.location.origin}/globe?d=${encodePayload(saved)}`;
    try {
      await navigator.clipboard.writeText(url);
      setStatusMsg("Shareable globe link copied!");
    } catch {
      setStatusMsg("Saved! Copy link from browser bar.");
    }
    frostAudio.playTone("chime");
    window.setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleSnapshot = () => {
    const canvas = document.querySelector<HTMLCanvasElement>(".frost-globe-stage canvas");
    if (!canvas) {
      setStatusMsg("Snapshot available in WebGL view.");
      return;
    }
    const link = document.createElement("a");
    link.download = `${(config.title || "frost-globe").toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    frostAudio.playTone("pop");
  };

  const toggleTune = () => {
    if (playingTune) {
      setPlayingTune(false);
      return;
    }
    setPlayingTune(true);
    const stop = frostAudio.playCarol(config.tune);
    window.setTimeout(() => {
      stop();
      setPlayingTune(false);
    }, 7500);
  };

  const addItem = (kind: string) => {
    if (config.items.length >= 10) {
      setStatusMsg("Globe shelf is full (max 10 miniatures).");
      return;
    }
    const newItem: GlobeItem = {
      id: uid("i"),
      kind,
      x: Number(((Math.random() - 0.5) * 0.9).toFixed(2)),
      y: Number(((Math.random() - 0.5) * 0.4).toFixed(2)),
      scale: 0.95,
    };
    update("items", [...config.items, newItem]);
    frostAudio.playTone("pop");
  };

  const updateItem = (id: string, patch: Partial<GlobeItem>) => {
    update(
      "items",
      config.items.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  };

  const removeItem = (id: string) => {
    update(
      "items",
      config.items.filter((it) => it.id !== id)
    );
  };

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader
        back="/globe"
        backLabel="All Globes"
        title={config.title || "Crystal Snow Globe"}
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-brass/50 bg-brass/15 px-3.5 text-[0.6rem] text-brass hover:bg-brass hover:text-glacier"
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-aurora/40 bg-midnight px-3.5 text-[0.6rem] text-aurora hover:border-aurora"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        }
      />

      <main className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:px-8">
        {/* 3D Preview Stage */}
        <section
          aria-label="3D Snow Globe Preview"
          className="frost-glass frost-grain relative flex min-h-[460px] flex-col items-center justify-between overflow-hidden rounded-3xl p-5 sm:min-h-[580px] lg:sticky lg:top-20"
        >
          <SnowCanvas density={0.3} />

          <div className="relative z-10 flex w-full flex-wrap items-center justify-between gap-2">
            <span className="caps rounded-full border border-aurora/25 bg-glacier/70 px-3 py-1 text-[0.58rem] text-aurora">
              Drag to orbit · Scroll-safe
            </span>
            {statusMsg && (
              <span
                role="status"
                className="flex items-center gap-1.5 rounded-full border border-brass/50 bg-brass/20 px-3.5 py-1 text-xs font-medium text-brass"
              >
                <Check className="h-3.5 w-3.5" />
                {statusMsg}
              </span>
            )}
          </div>

          <div className="frost-globe-stage relative z-10 my-2 h-[340px] w-full max-w-[460px] sm:h-[430px]">
            <SnowGlobe3D config={config} shakeSignal={shakeCount} className="h-full w-full" />
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShakeCount((c) => c + 1);
                frostAudio.playTone("shake");
              }}
              className="caps inline-flex min-h-[40px] items-center gap-2 rounded-full border border-brass bg-brass px-5 text-[0.62rem] text-glacier transition-transform hover:scale-105"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Shake Globe
            </button>
            <button
              type="button"
              onClick={toggleTune}
              className="caps inline-flex min-h-[40px] items-center gap-2 rounded-full border border-aurora/35 bg-midnight/80 px-4 text-[0.62rem] text-snow hover:border-brass hover:text-brass"
            >
              <Music className="h-3.5 w-3.5" />
              {playingTune ? "Playing Carol..." : "Play Music Box"}
            </button>
            <button
              type="button"
              onClick={handleSnapshot}
              className="caps inline-flex min-h-[40px] items-center gap-2 rounded-full border border-aurora/35 bg-midnight/80 px-4 text-[0.62rem] text-frost/80 hover:border-snow hover:text-snow"
            >
              <Download className="h-3.5 w-3.5" />
              Snapshot
            </button>
          </div>
        </section>

        {/* Customizer Controls */}
        <section aria-label="Snow Globe Customizer" className="frost-glass flex flex-col rounded-3xl p-5 sm:p-6">
          <div className="flex gap-2 border-b border-aurora/20 pb-4" role="tablist" aria-label="Customizer sections">
            {(
              [
                { id: "vessel", label: "Glass & Base" },
                { id: "sky", label: "Sky & Snow" },
                { id: "scene", label: `Miniatures (${config.items.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`caps flex-1 rounded-xl px-3 py-2.5 text-[0.6rem] transition-colors ${
                  tab === t.id
                    ? "bg-brass text-glacier"
                    : "bg-midnight/60 text-frost/75 hover:text-snow"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1">
            {tab === "vessel" && (
              <>
                <div>
                  <label htmlFor="globe-title" className="caps block text-[0.62rem] text-aurora">
                    World Title
                  </label>
                  <input
                    id="globe-title"
                    type="text"
                    value={config.title}
                    maxLength={40}
                    onChange={(e) => update("title", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-aurora/25 bg-glacier/80 px-4 py-2.5 text-sm text-snow"
                  />
                </div>

                <div>
                  <label htmlFor="globe-plaque" className="caps block text-[0.62rem] text-aurora">
                    Engraved Brass Plaque
                  </label>
                  <input
                    id="globe-plaque"
                    type="text"
                    value={config.plaque}
                    maxLength={22}
                    onChange={(e) => update("plaque", e.target.value)}
                    className="mt-2 w-full rounded-xl border border-aurora/25 bg-glacier/80 px-4 py-2.5 text-sm uppercase tracking-widest text-brass"
                  />
                </div>

                <div>
                  <p className="caps text-[0.62rem] text-aurora">Dome Silhouette</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(
                      [
                        { val: "round", label: "Classic Round" },
                        { val: "oval", label: "Tall Oval" },
                        { val: "vintage", label: "Vintage Bell" },
                        { val: "heart", label: "Heart Cut" },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.val}
                        type="button"
                        aria-pressed={config.shape === s.val}
                        onClick={() => update("shape", s.val)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                          config.shape === s.val
                            ? "border-brass bg-brass/20 text-brass"
                            : "border-aurora/20 bg-glacier/60 text-frost/80 hover:border-aurora/50"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="caps text-[0.62rem] text-aurora">Pedestal Finish</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {(
                      [
                        { val: "brass", label: "Brass", dot: "#e8b86d" },
                        { val: "walnut", label: "Walnut", dot: "#5c3422" },
                        { val: "velvet", label: "Velvet", dot: "#9f1239" },
                        { val: "marble", label: "Marble", dot: "#e2e8f0" },
                        { val: "ice", label: "Glacier", dot: "#38bdf8" },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.val}
                        type="button"
                        aria-pressed={config.base === b.val}
                        onClick={() => update("base", b.val)}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs transition-colors ${
                          config.base === b.val
                            ? "border-brass bg-brass/20 text-brass"
                            : "border-aurora/20 bg-glacier/60 text-frost/80 hover:border-aurora/50"
                        }`}
                      >
                        <span className="h-5 w-5 rounded-full border border-white/25" style={{ backgroundColor: b.dot }} />
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === "sky" && (
              <>
                <div>
                  <p className="caps text-[0.62rem] text-aurora">Sky Backdrop</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {(
                      [
                        { val: "midnight", label: "Midnight" },
                        { val: "aurora", label: "Aurora" },
                        { val: "sunset", label: "Sunset" },
                        { val: "daytime", label: "Daytime" },
                        { val: "rose", label: "Rose Frost" },
                      ] as const
                    ).map((sky) => (
                      <button
                        key={sky.val}
                        type="button"
                        aria-pressed={config.sky === sky.val}
                        onClick={() => update("sky", sky.val)}
                        className={`rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                          config.sky === sky.val
                            ? "border-brass bg-brass/20 text-brass"
                            : "border-aurora/20 bg-glacier/60 text-frost/80"
                        }`}
                      >
                        {sky.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="caps text-[0.62rem] text-aurora">Snowfall &amp; Flakes</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {(
                      [
                        { val: "snow", label: "Snow" },
                        { val: "glitter", label: "Ice Glitter" },
                        { val: "gold", label: "Gold Dust" },
                        { val: "stars", label: "Starlight" },
                        { val: "confetti", label: "Berry" },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.val}
                        type="button"
                        aria-pressed={config.particle === p.val}
                        onClick={() => update("particle", p.val)}
                        className={`rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                          config.particle === p.val
                            ? "border-brass bg-brass/20 text-brass"
                            : "border-aurora/20 bg-glacier/60 text-frost/80"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="caps text-[0.62rem] text-aurora">Weather &amp; Lighting</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(
                      [
                        { val: "gentle", label: "Soft Snowfall" },
                        { val: "blizzard", label: "Winter Blizzard" },
                        { val: "starfall", label: "Starfall Drift" },
                        { val: "mist", label: "Frosty Mist" },
                      ] as const
                    ).map((w) => (
                      <button
                        key={w.val}
                        type="button"
                        aria-pressed={config.weather === w.val}
                        onClick={() => update("weather", w.val)}
                        className={`rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                          config.weather === w.val
                            ? "border-brass bg-brass/20 text-brass"
                            : "border-aurora/20 bg-glacier/60 text-frost/80"
                        }`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="caps text-[0.62rem] text-aurora">Music Box Carol</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(
                      [
                        { val: "silent", label: "Silent Night" },
                        { val: "jingle", label: "Jingle Bells" },
                        { val: "wish", label: "Merry Christmas" },
                        { val: "frost", label: "Frost Waltz" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.val}
                        type="button"
                        aria-pressed={config.tune === t.val}
                        onClick={() => update("tune", t.val)}
                        className={`rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                          config.tune === t.val
                            ? "border-brass bg-brass/20 text-brass"
                            : "border-aurora/20 bg-glacier/60 text-frost/80"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === "scene" && (
              <>
                <div>
                  <p className="caps text-[0.62rem] text-aurora">Add Miniatures Inside</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {[
                      { kind: "cabin", label: "Cabin", icon: "🏠" },
                      { kind: "pine", label: "Pine", icon: "🌲" },
                      { kind: "snowman", label: "Snowman", icon: "⛄" },
                      { kind: "lamp", label: "Lantern", icon: "🏮" },
                      { kind: "gift", label: "Gift", icon: "🎁" },
                    ].map((opt) => (
                      <button
                        key={opt.kind}
                        type="button"
                        onClick={() => addItem(opt.kind)}
                        className="flex flex-col items-center gap-1 rounded-xl border border-aurora/25 bg-glacier/70 p-2.5 text-xs text-snow hover:border-brass hover:text-brass"
                      >
                        <span className="text-lg">{opt.icon}</span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="caps text-[0.62rem] text-aurora">Placed Items</p>
                  {config.items.length === 0 && (
                    <p className="rounded-xl border border-dashed border-aurora/25 p-4 text-center text-sm text-frost/60">
                      Your dome is empty — add cabins, pines, or snowmen above!
                    </p>
                  )}
                  {config.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2 rounded-xl border border-aurora/20 bg-glacier/60 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-snow">
                          #{idx + 1} · {item.kind}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.kind}`}
                          className="rounded-lg p-1.5 text-frost/60 hover:bg-cranberry/20 hover:text-cranberry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs text-frost/75">
                        <label className="flex flex-col gap-1">
                          <span>Position X ({item.x.toFixed(2)})</span>
                          <input
                            type="range"
                            min="-0.6"
                            max="0.6"
                            step="0.05"
                            value={item.x}
                            onChange={(e) => updateItem(item.id, { x: parseFloat(e.target.value) })}
                            className="accent-brass"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span>Size ({item.scale.toFixed(2)}×)</span>
                          <input
                            type="range"
                            min="0.6"
                            max="1.4"
                            step="0.05"
                            value={item.scale}
                            onChange={(e) => updateItem(item.id, { scale: parseFloat(e.target.value) })}
                            className="accent-brass"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export function GlobePage({ pathname, query }: { pathname: string; query: URLSearchParams }) {
  const [savedGlobes, setSavedGlobes] = useState<SnowGlobeConfig[]>(() => listGlobes());
  const [pickedTemplate, setPickedTemplate] = useState<SnowGlobeConfig | null>(null);
  const [elfTip, setElfTip] = useState(
    "I've polished the glass and swept the snow. It's all ready for you!"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const editMatch = matchRoute("/globe/edit/:id", pathname);
  const sharedPayload = query.get("d");

  useEffect(() => {
    setSavedGlobes(listGlobes());
    if (pathname !== "/globe/new") {
      setPickedTemplate(null);
    }
  }, [pathname]);

  if (sharedPayload) {
    const decoded = decodePayload<SnowGlobeConfig>(sharedPayload);
    if (decoded) {
      return <GlobeBuilder initial={decoded} />;
    }
  }

  if (pathname === "/globe/new") {
    if (pickedTemplate) {
      return <GlobeBuilder initial={pickedTemplate} />;
    }
    return <GlobeWorldChooser onSelect={(cfg) => setPickedTemplate(cfg)} />;
  }

  if (editMatch) {
    const existing =
      getGlobe(editMatch.id) ||
      FEATURED_GLOBES.find((g) => g.id === editMatch.id) ||
      createBlankGlobe();
    return <GlobeBuilder initial={existing} />;
  }

  const handleCopyShare = async (globe: SnowGlobeConfig) => {
    const url = `${window.location.origin}/globe?d=${encodePayload(globe)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(globe.id);
      frostAudio.playTone("chime");
      window.setTimeout(() => setCopiedId(null), 2400);
    } catch {
      // ignore
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader
        back="/playground"
        backLabel="The village"
        title="The Glass Workshop"
      />

      {/* Full-Bleed Workshop Hero */}
      <section
        className="relative overflow-hidden border-b border-aurora/15"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 70% at 72% 48%, rgba(56,189,248,0.14), transparent 70%), radial-gradient(ellipse 50% 60% at 24% 38%, rgba(232,184,109,0.08), transparent 70%), repeating-linear-gradient(180deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 48px), linear-gradient(180deg, #0d2038 0%, #09172a 55%, #071222 100%)",
        }}
      >
        <div className="relative mx-auto grid min-h-[calc(100dvh-76px)] max-w-[1440px] items-center gap-10 px-4 pb-24 pt-10 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6 lg:pb-16 lg:pl-36 lg:pr-12">
          {/* Tall Arched Winter Window (Left Wall) */}
          <svg
            viewBox="0 0 96 240"
            className="pointer-events-none hidden h-[260px] w-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] lg:absolute lg:left-7 lg:top-16 lg:block"
            aria-hidden="true"
          >
            <path d="M6 234 V48 A42 42 0 0 1 90 48 V234 Z" fill="#061426" stroke="#e9eff6" strokeWidth="8" />
            <circle cx="28" cy="44" r="2.2" fill="#fffdf6" opacity="0.85" />
            <circle cx="68" cy="64" r="1.8" fill="#fffdf6" opacity="0.7" />
            <circle cx="60" cy="36" r="1.4" fill="#fffdf6" opacity="0.65" />
            <circle cx="34" cy="108" r="1.6" fill="#fffdf6" opacity="0.75" />
            <circle cx="72" cy="128" r="1.4" fill="#fffdf6" opacity="0.55" />
            {/* Snow banks on windowsill panes */}
            <rect x="10" y="196" width="35" height="34" fill="#eef6fc" />
            <rect x="51" y="196" width="35" height="34" fill="#eef6fc" />
            {/* Window mullions */}
            <line x1="48" y1="6" x2="48" y2="234" stroke="#e9eff6" strokeWidth="6" />
          </svg>

          {/* Left Copy Column */}
          <div className="relative z-10 max-w-xl">
            <p className="caps text-[0.6rem] tracking-[0.26em] text-aurora/85">
              The Snow Globe Workshop
            </p>
            <h1 className="font-display mt-4 text-5xl font-normal leading-[1.03] text-snow sm:text-6xl lg:text-[4.8rem]">
              Every little world
              <br />
              deserves a little
              <br />
              <span className="italic text-aurora">magic.</span>
            </h1>
            <p className="font-display mt-5 max-w-md text-lg italic leading-relaxed text-frost/80 sm:text-xl">
              Build a tiny winter wonderland of your own. Add little houses, characters, trees and all the things that make your world yours.
            </p>

            <button
              type="button"
              onClick={() => navigate("/globe/new", { curtain: true, label: "opening glass studio" })}
              className="caps mt-8 inline-flex min-h-[50px] items-center gap-3 rounded bg-snow px-8 py-3.5 text-[0.62rem] font-semibold tracking-[0.18em] text-glacier shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-frost"
            >
              Let&apos;s build!
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => scrollToSection("saved-globes")}
                className="caps border-b border-aurora/45 pb-1 text-[0.58rem] tracking-[0.2em] text-frost/80 transition-colors hover:border-brass hover:text-brass"
              >
                My saved globes
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("featured")}
                className="caps border-b border-aurora/45 pb-1 text-[0.58rem] tracking-[0.2em] text-frost/80 transition-colors hover:border-brass hover:text-brass"
              >
                Explore featured creations
              </button>
            </div>
          </div>

          {/* Right Workshop Showcase: Large Empty Globe + Floating Shelves */}
          <div className="relative z-10 flex items-center justify-center lg:justify-end">
            {/* Floating Miniature Shelves */}
            <div className="pointer-events-none hidden flex-col gap-10 lg:absolute lg:right-0 lg:top-2 lg:flex" aria-hidden="true">
              {/* Top Shelf: Red cottage, Pine tree, Snowman */}
              <div className="relative flex items-end justify-around gap-4 border-b-[6px] border-[#06101f] px-4 pb-0.5 shadow-[0_6px_12px_rgba(0,0,0,0.45)]" style={{ width: 220 }}>
                <svg viewBox="0 0 48 44" className="h-10 w-10">
                  <rect x="8" y="18" width="32" height="26" fill="#9b1c1c" />
                  <polygon points="4,18 24,2 44,18" fill="#1e293b" />
                  <path d="M3 18 L24 1 L45 18" fill="none" stroke="#f8fbff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="13" y="25" width="7" height="7" fill="#fde08d" />
                  <rect x="28" y="25" width="7" height="7" fill="#fde08d" />
                  <rect x="20" y="30" width="8" height="14" fill="#3b1d14" />
                </svg>
                <svg viewBox="0 0 44 50" className="h-12 w-10">
                  <rect x="19" y="38" width="6" height="12" fill="#5c3a21" />
                  <polygon points="22,4 8,24 36,24" fill="#14532d" />
                  <polygon points="22,16 5,36 39,36" fill="#166534" />
                  <polygon points="22,26 3,42 41,42" fill="#124228" />
                  <path d="M12 24 H32 M9 35 H35" stroke="#f8fbff" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
                <svg viewBox="0 0 40 50" className="h-12 w-9">
                  <circle cx="20" cy="36" r="12" fill="#f8fbff" />
                  <circle cx="20" cy="21" r="8.5" fill="#f8fbff" />
                  <circle cx="20" cy="11" r="6" fill="#f8fbff" />
                  <rect x="14" y="1" width="12" height="7" fill="#0f172a" />
                  <rect x="11" y="7" width="18" height="2.5" fill="#0f172a" />
                  <rect x="13" y="15" width="14" height="3" fill="#dc2626" />
                </svg>
              </div>

              {/* Bottom Shelf: Reindeer, Signpost, Gift */}
              <div className="relative flex items-end justify-around gap-4 border-b-[6px] border-[#06101f] px-4 pb-0.5 shadow-[0_6px_12px_rgba(0,0,0,0.45)]" style={{ width: 220 }}>
                <svg viewBox="0 0 48 44" className="h-10 w-11">
                  <ellipse cx="22" cy="28" rx="12" ry="7" fill="#7c4a28" />
                  <rect x="13" y="32" width="3" height="11" fill="#5c341d" />
                  <rect x="28" y="32" width="3" height="11" fill="#5c341d" />
                  <circle cx="34" cy="20" r="6" fill="#7c4a28" />
                  <path d="M32 14 L29 5 M36 14 L40 5" stroke="#4a2e1a" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="40" cy="20" r="2.2" fill="#dc2626" />
                </svg>
                <svg viewBox="0 0 36 52" className="h-12 w-8">
                  <rect x="16" y="8" width="4" height="44" fill="#1e293b" />
                  <rect x="12" y="48" width="12" height="4" rx="1" fill="#1e293b" />
                  <polygon points="16,12 28,16 16,20" fill="#dc2626" />
                </svg>
                <svg viewBox="0 0 42 42" className="h-9 w-9">
                  <rect x="6" y="12" width="30" height="30" rx="2" fill="#b91c1c" />
                  <rect x="18" y="12" width="6" height="30" fill="#f8fbff" />
                  <path d="M21 12 Q12 4 12 10 Q12 12 21 12 Z M21 12 Q30 4 30 10 Q30 12 21 12 Z" fill="#f8fbff" />
                </svg>
              </div>
            </div>

            {/* Large Glistening Empty Snow Globe SVG */}
            <div
              onClick={() => navigate("/globe/new", { curtain: true, label: "shaping crystal" })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  navigate("/globe/new", { curtain: true, label: "shaping crystal" });
                }
              }}
              aria-label="Open the snow globe builder"
              className="group relative mt-4 w-full max-w-[390px] cursor-pointer transition-transform duration-500 hover:scale-[1.02] lg:mr-14 lg:mt-20"
            >
              <svg viewBox="0 0 420 470" className="block h-auto w-full drop-shadow-[0_32px_48px_rgba(0,0,0,0.55)]">
                <defs>
                  <radialGradient id="wsDomeGrad" cx="34%" cy="28%" r="72%">
                    <stop offset="0%" stopColor="#f5fbff" stopOpacity="0.96" />
                    <stop offset="52%" stopColor="#d2e4f0" stopOpacity="0.86" />
                    <stop offset="100%" stopColor="#a9c5db" stopOpacity="0.82" />
                  </radialGradient>
                  <clipPath id="wsDomeClip">
                    <circle cx="210" cy="196" r="168" />
                  </clipPath>
                  <linearGradient id="wsBaseGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#35557a" />
                    <stop offset="45%" stopColor="#1e3552" />
                    <stop offset="100%" stopColor="#0f2036" />
                  </linearGradient>
                </defs>

                {/* Shadow beneath pedestal */}
                <ellipse cx="210" cy="444" rx="154" ry="15" fill="#030a16" opacity="0.6" />

                {/* Pedestal Base */}
                <path d="M98 344 H322 L352 426 H68 Z" fill="url(#wsBaseGrad)" />
                <rect x="88" y="340" width="244" height="10" rx="5" fill="#13263e" />
                <rect x="58" y="424" width="304" height="18" rx="6" fill="#0b182b" />
                {/* Brass trim bands */}
                <line x1="94" y1="354" x2="326" y2="354" stroke="#e8b86d" strokeWidth="3.5" opacity="0.9" />
                <line x1="74" y1="414" x2="346" y2="414" stroke="#e8b86d" strokeWidth="3.5" opacity="0.85" />

                {/* Crystal Glass Sphere */}
                <g clipPath="url(#wsDomeClip)">
                  <circle cx="210" cy="196" r="168" fill="url(#wsDomeGrad)" />
                  {/* Inner snow hills */}
                  <path d="M24 276 Q140 248 250 278 T396 266 V370 H24 Z" fill="#dbe9f4" />
                  <path d="M24 298 Q180 284 396 314 V370 H24 Z" fill="#f7fbff" />
                  {/* Swirling inside snow */}
                  {Array.from({ length: 42 }, (_, i) => {
                    const x = 60 + ((i * 73) % 300);
                    const y = 40 + ((i * 47) % 240);
                    const r = 1.4 + (i % 3) * 0.9;
                    const dur = 6 + (i % 6) * 1.4;
                    return (
                      <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" opacity={0.55 + (i % 4) * 0.1}>
                        <animateTransform
                          attributeName="transform"
                          type="translate"
                          values={`0 -24; ${(i % 2 === 0 ? 1 : -1) * 18} 96`}
                          dur={`${dur}s`}
                          begin={`${-i * 0.4}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    );
                  })}
                </g>

                {/* Glass Outer Rim & Specular Highlight */}
                <circle cx="210" cy="196" r="168" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.55" />
                <path
                  d="M96 132 A136 136 0 0 1 174 64"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="12"
                  strokeLinecap="round"
                  opacity="0.5"
                />
                <circle cx="84" cy="156" r="6.5" fill="#ffffff" opacity="0.52" />
              </svg>
            </div>
          </div>

          {/* Pip the Frost Elf standing neatly at bottom-left */}
          <div className="relative z-20 mt-4 flex items-center lg:absolute lg:bottom-4 lg:left-24 lg:mt-0">
            <FrostElf
              size={76}
              message={elfTip}
              bubbleSide="right"
              onClick={() =>
                setElfTip(
                  "Click Let's Build to sculpt your own 3D globe, or scroll down to remix a featured world!"
                )
              }
            />
          </div>
        </div>
      </section>

      <main className="relative mx-auto max-w-[1300px] px-4 py-12 sm:px-8">
        {/* Personal Saved Worlds */}
        <section id="saved-globes" className="scroll-mt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="caps text-[0.62rem] text-brass">Your Shelf</p>
              <h2 className="font-display mt-1 text-3xl text-snow">My Saved Globes</h2>
            </div>
            <FrostButton
              variant="brass"
              icon={Plus}
              className="px-4 py-2 text-[0.6rem]"
              onClick={() => navigate("/globe/new", { curtain: true, label: "opening glass studio" })}
            >
              New Globe
            </FrostButton>
          </div>

          {savedGlobes.length === 0 ? (
            <div className="frost-glass mt-6 rounded-2xl p-8 text-center">
              <p className="font-display text-xl italic text-frost/80">
                Your shelf is waiting for its first snow globe.
              </p>
              <button
                type="button"
                onClick={() => navigate("/globe/new", { curtain: true, label: "opening glass studio" })}
                className="caps mt-4 inline-flex items-center gap-2 rounded bg-snow px-6 py-2.5 text-[0.58rem] font-semibold text-glacier"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Build your first globe
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {savedGlobes.map((g) => (
                <article key={g.id} className="frost-glass flex flex-col rounded-2xl p-4">
                  <div className="h-[250px] w-full">
                    <SnowGlobe3D config={g} className="h-full w-full" />
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-2xl text-snow">{g.title}</h4>
                      <p className="caps mt-0.5 text-[0.58rem] text-brass">{g.plaque}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/globe/edit/${g.id}`, { curtain: true, label: g.title })}
                      className="caps inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-aurora/30 bg-midnight px-3 text-[0.58rem] text-snow hover:border-brass"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyShare(g)}
                      className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-aurora/30 bg-midnight px-3 text-[0.58rem] text-aurora hover:border-aurora"
                    >
                      {copiedId === g.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedId === g.id ? "Copied" : "Share"}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${g.title}`}
                      onClick={() => {
                        deleteGlobe(g.id);
                        setSavedGlobes(listGlobes());
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-cranberry/40 text-cranberry hover:bg-cranberry/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Featured Worlds */}
        <section id="featured" className="mt-14 scroll-mt-8 pb-12">
          <p className="caps text-[0.62rem] text-aurora">Curated by FROST</p>
          <h3 className="font-display mt-1 text-3xl text-snow">Featured Winter Worlds</h3>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {FEATURED_GLOBES.map((g) => (
              <article key={g.id} className="frost-glass flex flex-col rounded-2xl p-4">
                <div className="h-[230px] w-full">
                  <SnowGlobe3D config={g} className="h-full w-full" />
                </div>
                <h4 className="font-display mt-3 text-xl text-snow">{g.title}</h4>
                <p className="caps mt-0.5 text-[0.56rem] text-brass">{g.plaque}</p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/globe/edit/${g.id}`, {
                        curtain: true,
                        label: "remixing world",
                      })
                    }
                    className="caps inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-brass/50 bg-brass/15 px-3 text-[0.58rem] text-brass hover:bg-brass hover:text-glacier"
                  >
                    Remix in Studio
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
