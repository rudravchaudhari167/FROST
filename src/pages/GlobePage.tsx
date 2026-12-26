import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { StudioHeader } from "../components/StudioHeader";
import { SnowGlobe3D } from "../components/SnowGlobe3D";
import { FrostButton } from "../components/FrostButton";
import { FrostElf } from "../components/FrostElf";
import { GlobeWorldChooser } from "../components/GlobeWorldChooser";
import { GlobeEditor } from "../components/GlobeEditor";
import { frostAudio } from "../lib/audio";
import { navigate, matchRoute } from "../lib/router";
import {
  decodeCompressedPayload,
  deleteGlobe,
  encodeCompressedPayload,
  getGlobe,
  listGlobes,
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

export function GlobePage({ pathname, query }: { pathname: string; query: URLSearchParams }) {
  const [savedGlobes, setSavedGlobes] = useState<SnowGlobeConfig[]>(() => listGlobes());
  const [pickedTemplate, setPickedTemplate] = useState<SnowGlobeConfig | null>(null);
  const [decodedSharedGlobe, setDecodedSharedGlobe] = useState<SnowGlobeConfig | null>(null);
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

  useEffect(() => {
    if (!sharedPayload) {
      setDecodedSharedGlobe(null);
      return;
    }
    let cancelled = false;
    void decodeCompressedPayload<SnowGlobeConfig>(sharedPayload).then((decoded) => {
      if (!cancelled && decoded) {
        const now = new Date().toISOString();
        setDecodedSharedGlobe({
          ...decoded,
          createdAt: decoded.createdAt || now,
          updatedAt: decoded.updatedAt || now,
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sharedPayload]);

  if (sharedPayload && decodedSharedGlobe) {
    return <GlobeEditor initial={decodedSharedGlobe} />;
  }

  if (pathname === "/globe/new") {
    if (pickedTemplate) {
      return <GlobeEditor initial={pickedTemplate} />;
    }
    return <GlobeWorldChooser onSelect={(cfg) => setPickedTemplate(cfg)} />;
  }

  if (editMatch) {
    const existing =
      getGlobe(editMatch.id) ||
      FEATURED_GLOBES.find((g) => g.id === editMatch.id) ||
      createBlankGlobe();
    return <GlobeEditor initial={existing} />;
  }

  const handleCopyShare = async (globe: SnowGlobeConfig) => {
    const { createdAt: _c, updatedAt: _u, ...compactGlobe } = globe;
    const encoded = await encodeCompressedPayload(compactGlobe);
    const url = `${window.location.origin}/globe?d=${encoded}`;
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
        <div className="relative mx-auto grid min-h-[calc(100dvh-76px)] max-w-[1440px] items-center gap-10 px-4 pb-24 pt-10 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8 lg:pb-16 lg:pl-36 lg:pr-10">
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

          {/* Right Workshop Showcase: Large Empty Globe + Unobstructed Floating Shelves */}
          <div className="relative z-10 flex flex-col items-center justify-center gap-6 lg:flex-row lg:items-start lg:justify-end lg:gap-6">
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
              className="group relative w-full max-w-[350px] shrink-0 cursor-pointer transition-transform duration-500 hover:scale-[1.02] lg:mt-10 lg:w-[320px] xl:w-[370px]"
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

            {/* Floating Miniature Shelves (positioned cleanly beside the globe with zero overlap) */}
            <div className="pointer-events-none hidden shrink-0 flex-col gap-10 lg:mt-6 lg:flex" aria-hidden="true">
              {/* Top Shelf: Red cottage, Pine tree, Snowman */}
              <div className="relative flex w-[204px] items-end justify-around gap-3 border-b-[6px] border-[#06101f] px-3 pb-0.5 shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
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
              <div className="relative flex w-[204px] items-end justify-around gap-3 border-b-[6px] border-[#06101f] px-3 pb-0.5 shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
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
