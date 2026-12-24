import React from "react";
import { StudioHeader } from "./StudioHeader";
import { navigate } from "../lib/router";
import { frostAudio } from "../lib/audio";
import { uid, type SnowGlobeConfig } from "../lib/storage";

export type WorldTemplateId =
  | "blank"
  | "village"
  | "forest"
  | "cabin"
  | "gingerbread"
  | "aurora"
  | "carnival"
  | "lake"
  | "market"
  | "mountains"
  | "vintage";

export interface WorldTemplate {
  id: WorldTemplateId;
  title: string;
  subtitle: string;
  dashed?: boolean;
  config: () => SnowGlobeConfig;
}

function makeConfig(
  partial: Omit<SnowGlobeConfig, "id" | "createdAt" | "updatedAt">
): SnowGlobeConfig {
  const now = new Date().toISOString();
  return {
    id: uid("globe"),
    ...partial,
    createdAt: now,
    updatedAt: now,
  };
}

export const WORLD_TEMPLATES: WorldTemplate[] = [
  {
    id: "blank",
    title: "A blank globe",
    subtitle: "Just snow, glass and possibility.",
    dashed: true,
    config: () =>
      makeConfig({
        title: "My Frost Globe",
        plaque: "FROST · 2026",
        shape: "round",
        base: "marble",
        sky: "daytime",
        particle: "snow",
        weather: "gentle",
        lighting: "cool",
        terrain: "hills",
        tune: "silent",
        items: [],
      }),
  },
  {
    id: "village",
    title: "Christmas Village",
    subtitle: "Cottages, a little church and a lamp lit for you.",
    config: () =>
      makeConfig({
        title: "Christmas Village",
        plaque: "CHRISTMAS VILLAGE",
        shape: "round",
        base: "velvet",
        sky: "sunset",
        particle: "snow",
        weather: "gentle",
        lighting: "warm",
        terrain: "hills",
        tune: "jingle",
        items: [
          { id: uid("item"), kind: "snowy-pine", x: -0.82, y: 0.02, scale: 0.96 },
          { id: uid("item"), kind: "snowy-cottage", x: -0.46, y: 0.04, scale: 1.04 },
          { id: uid("item"), kind: "lamp", x: -0.22, y: 0.16, scale: 0.9 },
          { id: uid("item"), kind: "little-church", x: 0.02, y: -0.02, scale: 1.18 },
          { id: uid("item"), kind: "snowman", x: 0.25, y: 0.16, scale: 0.85 },
          { id: uid("item"), kind: "toy-workshop", x: 0.48, y: 0.05, scale: 1.02 },
          { id: uid("item"), kind: "snowy-pine", x: 0.8, y: 0.02, scale: 0.96 },
        ],
      }),
  },
  {
    id: "forest",
    title: "Enchanted Forest",
    subtitle: "Tall pines, glowing crystals and a curious rabbit.",
    config: () =>
      makeConfig({
        title: "Enchanted Forest",
        plaque: "ENCHANTED FOREST",
        shape: "round",
        base: "walnut",
        sky: "midnight",
        particle: "stars",
        weather: "starfall",
        lighting: "cool",
        terrain: "forest",
        tune: "silent",
        items: [
          { id: uid("item"), kind: "pine", x: -0.52, y: -0.05, scale: 1.15 },
          { id: uid("item"), kind: "pine", x: -0.18, y: 0.05, scale: 0.95 },
          { id: uid("item"), kind: "pine", x: 0.28, y: -0.04, scale: 1.1 },
          { id: uid("item"), kind: "pine", x: 0.56, y: 0.1, scale: 0.88 },
        ],
      }),
  },
  {
    id: "cabin",
    title: "Cozy Cabin",
    subtitle: "A warm cabin, a bench, a lantern and a sleepy cat.",
    config: () =>
      makeConfig({
        title: "Cozy Cabin",
        plaque: "COZY CABIN",
        shape: "round",
        base: "walnut",
        sky: "midnight",
        particle: "gold",
        weather: "gentle",
        lighting: "warm",
        terrain: "forest",
        tune: "wish",
        items: [
          { id: uid("item"), kind: "cabin", x: 0, y: 0, scale: 1.1 },
          { id: uid("item"), kind: "lamp", x: 0.36, y: 0.22, scale: 0.95 },
          { id: uid("item"), kind: "pine", x: -0.5, y: 0, scale: 1.0 },
        ],
      }),
  },
  {
    id: "gingerbread",
    title: "Gingerbread World",
    subtitle: "Iced houses and candy canes as tall as trees.",
    config: () =>
      makeConfig({
        title: "Gingerbread World",
        plaque: "GINGERBREAD WORLD",
        shape: "round",
        base: "velvet",
        sky: "rose",
        particle: "confetti",
        weather: "gentle",
        lighting: "warm",
        terrain: "hills",
        tune: "jingle",
        items: [
          { id: uid("item"), kind: "cabin", x: -0.32, y: 0.04, scale: 0.95 },
          { id: uid("item"), kind: "cabin", x: 0.3, y: 0.06, scale: 0.88 },
          { id: uid("item"), kind: "gift", x: 0, y: 0.26, scale: 1.0 },
        ],
      }),
  },
  {
    id: "aurora",
    title: "Northern Lights",
    subtitle: "A polar bear, a penguin and the sky on fire.",
    config: () =>
      makeConfig({
        title: "Northern Lights",
        plaque: "NORTHERN LIGHTS",
        shape: "round",
        base: "ice",
        sky: "aurora",
        particle: "glitter",
        weather: "gentle",
        lighting: "aurora",
        terrain: "mountains",
        tune: "frost",
        items: [
          { id: uid("item"), kind: "pine", x: -0.54, y: 0.06, scale: 0.95 },
          { id: uid("item"), kind: "snowman", x: 0.22, y: 0.16, scale: 0.92 },
          { id: uid("item"), kind: "pine", x: 0.56, y: 0.04, scale: 0.88 },
        ],
      }),
  },
  {
    id: "carnival",
    title: "Winter Carnival",
    subtitle: "A carousel, a Ferris wheel and hot chocolate.",
    config: () =>
      makeConfig({
        title: "Winter Carnival",
        plaque: "WINTER CARNIVAL",
        shape: "round",
        base: "brass",
        sky: "daytime",
        particle: "glitter",
        weather: "gentle",
        lighting: "golden",
        terrain: "flat",
        tune: "jingle",
        items: [
          { id: uid("item"), kind: "gift", x: -0.25, y: 0.22, scale: 0.95 },
          { id: uid("item"), kind: "lamp", x: 0.05, y: 0.15, scale: 1.05 },
          { id: uid("item"), kind: "cabin", x: 0.34, y: 0.06, scale: 0.9 },
        ],
      }),
  },
  {
    id: "lake",
    title: "Frozen Lake",
    subtitle: "Skaters gliding on a lake under the pines.",
    config: () =>
      makeConfig({
        title: "Frozen Lake",
        plaque: "FROZEN LAKE",
        shape: "round",
        base: "ice",
        sky: "daytime",
        particle: "snow",
        weather: "gentle",
        lighting: "cool",
        terrain: "lake",
        tune: "silent",
        items: [
          { id: uid("item"), kind: "pine", x: -0.55, y: 0, scale: 1.0 },
          { id: uid("item"), kind: "pine", x: 0.54, y: 0, scale: 1.0 },
          { id: uid("item"), kind: "snowman", x: 0, y: 0.18, scale: 0.95 },
        ],
      }),
  },
  {
    id: "market",
    title: "Christmas Market",
    subtitle: "Striped stalls around a twinkling tree.",
    config: () =>
      makeConfig({
        title: "Christmas Market",
        plaque: "CHRISTMAS MARKET",
        shape: "round",
        base: "brass",
        sky: "midnight",
        particle: "gold",
        weather: "fireflies",
        lighting: "golden",
        terrain: "flat",
        tune: "wish",
        items: [
          { id: uid("item"), kind: "pine", x: 0, y: -0.05, scale: 1.25 },
          { id: uid("item"), kind: "cabin", x: -0.44, y: 0.08, scale: 0.85 },
          { id: uid("item"), kind: "cabin", x: 0.44, y: 0.08, scale: 0.85 },
          { id: uid("item"), kind: "lamp", x: -0.2, y: 0.25, scale: 0.9 },
        ],
      }),
  },
  {
    id: "mountains",
    title: "Snowy Mountains",
    subtitle: "Peaks, pines and a reindeer on the hill.",
    config: () =>
      makeConfig({
        title: "Snowy Mountains",
        plaque: "SNOWY MOUNTAINS",
        shape: "round",
        base: "marble",
        sky: "daytime",
        particle: "snow",
        weather: "blizzard",
        lighting: "cool",
        terrain: "mountains",
        tune: "frost",
        items: [
          { id: uid("item"), kind: "pine", x: -0.48, y: 0.06, scale: 0.98 },
          { id: uid("item"), kind: "pine", x: 0.12, y: 0.08, scale: 0.9 },
          { id: uid("item"), kind: "pine", x: 0.5, y: 0.04, scale: 1.0 },
        ],
      }),
  },
  {
    id: "vintage",
    title: "Vintage Christmas",
    subtitle: "An old-fashioned street in a golden glow.",
    config: () =>
      makeConfig({
        title: "Vintage Christmas",
        plaque: "VINTAGE CHRISTMAS",
        shape: "vintage",
        base: "marble",
        sky: "rose",
        particle: "gold",
        weather: "starfall",
        lighting: "golden",
        terrain: "hills",
        tune: "silent",
        items: [
          { id: uid("item"), kind: "cabin", x: -0.34, y: 0, scale: 0.96 },
          { id: uid("item"), kind: "pine", x: 0, y: 0.08, scale: 0.9 },
          { id: uid("item"), kind: "cabin", x: 0.36, y: 0, scale: 0.95 },
        ],
      }),
  },
];

function GlobeThumbnailSvg({ id }: { id: WorldTemplateId }): React.ReactElement {
  const isVintageBase = id === "blank" || id === "vintage";
  const baseFill =
    id === "blank"
      ? "url(#wtBaseCream)"
      : id === "vintage"
      ? "url(#wtBaseGold)"
      : "url(#wtBaseNavy)";
  const rimTrim = id === "blank" ? "#b91c1c" : "#e8b86d";
  const clipId = `wtClip-${id}`;

  return (
    <svg viewBox="0 0 180 190" className="mx-auto h-40 w-40 drop-shadow-[0_12px_20px_rgba(0,0,0,0.18)]" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          {id === "vintage" ? (
            <path d="M26 122 V68 A64 60 0 0 1 154 68 V122 Z" />
          ) : (
            <circle cx="90" cy="76" r="62" />
          )}
        </clipPath>
        <linearGradient id="wtBaseNavy" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1e3c62" />
          <stop offset="55%" stopColor="#102542" />
          <stop offset="100%" stopColor="#081529" />
        </linearGradient>
        <linearGradient id="wtBaseCream" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient id="wtBaseGold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#e8dac5" />
          <stop offset="100%" stopColor="#9c805e" />
        </linearGradient>
        <linearGradient id="wtSkyVillage" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#7f2b22" />
          <stop offset="100%" stopColor="#d97f62" />
        </linearGradient>
        <linearGradient id="wtSkyPink" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#f4dbe2" />
          <stop offset="100%" stopColor="#fcf2f4" />
        </linearGradient>
        <linearGradient id="wtSkyIce" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#c3dff2" />
          <stop offset="100%" stopColor="#edf6fc" />
        </linearGradient>
      </defs>

      {/* Contact shadow */}
      <ellipse cx="90" cy="176" rx="54" ry="5.5" fill="#0f172a" opacity="0.2" />

      {/* Pedestal Base */}
      <path d="M46 130 H134 L144 170 H36 Z" fill={baseFill} />
      <rect x="31" y="168" width="118" height="8" rx="3" fill={isVintageBase ? "#8f7556" : "#06101e"} />
      <rect x="40" y="128" width="100" height="6" rx="3" fill={isVintageBase ? "#d9cebe" : "#0c1e38"} />
      <line x1="44" y1="138" x2="136" y2="138" stroke={rimTrim} strokeWidth="2" opacity="0.85" />
      <line x1="39" y1="162" x2="141" y2="162" stroke={rimTrim} strokeWidth="2" opacity="0.8" />

      {/* Glass Dome Interior */}
      <g clipPath={`url(#${clipId})`}>
        {id === "blank" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="url(#wtSkyIce)" />
            <path d="M20 96 Q70 86 120 98 T165 92 V145 H20 Z" fill="#e1ecf5" />
            <path d="M20 108 Q90 100 165 112 V145 H20 Z" fill="#f8fbff" />
          </>
        )}

        {id === "village" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="url(#wtSkyVillage)" />
            <path d="M20 104 Q90 96 160 104 V145 H20 Z" fill="#f8fbff" />
            {/* Left red house */}
            <rect x="39" y="88" width="22" height="18" fill="#8f1d1d" />
            <polygon points="36,88 50,76 64,88" fill="#f8fbff" />
            <rect x="43" y="93" width="5" height="5" fill="#fde08d" />
            <rect x="52" y="93" width="5" height="5" fill="#fde08d" />
            {/* Center church */}
            <rect x="82" y="70" width="16" height="36" fill="#f1ece4" />
            <polygon points="82,70 90,54 98,70" fill="#8f1d1d" />
            <rect x="74" y="88" width="32" height="18" fill="#f7f4ef" />
            <rect x="87" y="96" width="6" height="10" fill="#5c3421" />
            {/* Right green house */}
            <rect x="118" y="88" width="22" height="18" fill="#1b5437" />
            <polygon points="115,88 129,76 143,88" fill="#f8fbff" />
            <rect x="122" y="93" width="5" height="5" fill="#fde08d" />
            <rect x="131" y="93" width="5" height="5" fill="#fde08d" />
          </>
        )}

        {id === "forest" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="#172c26" />
            {[[52, 34], [92, 24], [122, 42], [74, 52], [110, 62]].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r="1.4" fill="#fef3c7" />
            ))}
            <path d="M20 100 Q90 92 160 102 V145 H20 Z" fill="#eaf4fb" />
            {[46, 66, 114, 134].map((tx, i) => (
              <g key={i}>
                <polygon points={`${tx},66 ${tx - 11},98 ${tx + 11},98`} fill="#0f2920" />
                <path d={`M${tx - 8} 79 H${tx + 8} M${tx - 10} 89 H${tx + 10}`} stroke="#f8fbff" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            ))}
          </>
        )}

        {id === "cabin" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="#1a2c22" />
            <circle cx="122" cy="40" r="8" fill="#efe6cf" />
            <path d="M20 104 Q90 96 160 104 V145 H20 Z" fill="#eef4f9" />
            <rect x="72" y="84" width="36" height="22" fill="#8f6c47" />
            <polygon points="66,84 90,66 114,84" fill="#f8fbff" />
            <rect x="77" y="91" width="8" height="8" fill="#fde08d" />
            <rect x="95" y="91" width="8" height="8" fill="#fde08d" />
            <rect x="87" y="96" width="6" height="10" fill="#3b2316" />
          </>
        )}

        {id === "gingerbread" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="url(#wtSkyPink)" />
            <path d="M20 106 Q90 96 160 106 V145 H20 Z" fill="#fffaf5" />
            {/* Gingerbread houses */}
            {[62, 114].map((hx, i) => (
              <g key={i}>
                <rect x={hx - 14} y="86" width="28" height="20" fill="#a6643a" />
                <polygon points={`${hx - 16},86 ${hx},70 ${hx + 16},86`} fill="#7c3e1d" />
                <polyline points={`${hx - 16},86 ${hx},70 ${hx + 16},86`} fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <rect x={hx - 4} y="94" width="8" height="12" rx="4" fill="#fffdf8" />
              </g>
            ))}
          </>
        )}

        {id === "aurora" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="#0d2630" />
            <path d="M20 50 Q62 18 102 52 T160 32 V72 Q122 86 80 56 T20 74 Z" fill="#2dd4bf" opacity="0.45" />
            <path d="M20 90 L58 52 L92 86 L126 48 L160 88 V145 H20 Z" fill="#2c4a52" />
            <path d="M20 106 Q90 96 160 108 V145 H20 Z" fill="#eef6fb" />
            {/* Igloo */}
            <path d="M84 114 A20 16 0 0 1 124 114 Z" fill="#ffffff" />
            <path d="M98 114 A6 7 0 0 1 110 114 Z" fill="#94a3b8" />
          </>
        )}

        {id === "carnival" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="url(#wtSkyIce)" />
            <path d="M20 108 Q90 100 160 108 V145 H20 Z" fill="#f8fbff" />
            {/* Ferris Wheel */}
            <circle cx="62" cy="76" r="18" fill="none" stroke="#991b1b" strokeWidth="2.5" />
            <line x1="62" y1="58" x2="62" y2="108" stroke="#991b1b" strokeWidth="2" />
            <line x1="44" y1="76" x2="80" y2="76" stroke="#991b1b" strokeWidth="1.5" />
            {/* Carousel Tent */}
            <rect x="98" y="80" width="32" height="28" fill="#f8fafc" />
            <polygon points="94,80 114,62 134,80" fill="#dc2626" />
          </>
        )}

        {id === "lake" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="url(#wtSkyIce)" />
            <path d="M20 98 Q90 90 160 98 V145 H20 Z" fill="#f7fbff" />
            <ellipse cx="90" cy="110" rx="44" ry="12" fill="#a8d5ee" stroke="#5c3a21" strokeWidth="1.5" />
            <polygon points="44,72 34,98 54,98" fill="#175232" />
            <polygon points="136,72 126,98 146,98" fill="#175232" />
            {/* Tiny skater */}
            <circle cx="88" cy="100" r="3" fill="#f3cfb2" />
            <rect x="85" y="103" width="6" height="8" fill="#dc2626" />
          </>
        )}

        {id === "market" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="#1d2821" />
            <circle cx="122" cy="40" r="7" fill="#efe6cf" />
            <path d="M20 108 Q90 100 160 108 V145 H20 Z" fill="#edf2f7" />
            {/* Center lit tree */}
            <polygon points="90,62 74,104 106,104" fill="#175232" />
            <circle cx="90" cy="61" r="4" fill="#fde047" />
            <circle cx="86" cy="84" r="2" fill="#fb7185" />
            <circle cx="95" cy="92" r="2" fill="#fde047" />
            {/* Market stalls */}
            <rect x="44" y="88" width="24" height="18" fill="#5c3a21" />
            <rect x="42" y="84" width="28" height="6" fill="#991b1b" />
            <rect x="112" y="88" width="24" height="18" fill="#5c3a21" />
            <rect x="110" y="84" width="28" height="6" fill="#991b1b" />
          </>
        )}

        {id === "mountains" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="url(#wtSkyIce)" />
            <path d="M24 98 L58 50 L92 94 L122 46 L158 96 V145 H24 Z" fill="#9bbcd4" opacity="0.55" />
            <path d="M20 104 Q90 96 160 104 V145 H20 Z" fill="#f8fbff" />
            {[46, 102, 134].map((tx, i) => (
              <polygon key={i} points={`${tx},72 ${tx - 10},100 ${tx + 10},100`} fill="#175232" />
            ))}
            {/* Tiny reindeer silhouette */}
            <ellipse cx="74" cy="98" rx="7" ry="4" fill="#7c4a28" />
            <circle cx="80" cy="93" r="3" fill="#7c4a28" />
          </>
        )}

        {id === "vintage" && (
          <>
            <rect x="20" y="10" width="140" height="130" fill="url(#wtSkyPink)" />
            <path d="M20 106 Q90 98 160 106 V145 H20 Z" fill="#fffaf3" />
            <rect x="44" y="76" width="26" height="32" fill="#8b2e26" />
            <rect x="49" y="84" width="6" height="7" fill="#fde08d" />
            <rect x="59" y="84" width="6" height="7" fill="#fde08d" />
            <polygon points="88,76 78,106 98,106" fill="#2d4a3a" />
            <rect x="112" y="74" width="26" height="34" fill="#efe4d2" />
            <polygon points="114,74 125,58 136,74" fill="#8b2e26" />
          </>
        )}
      </g>

      {/* Glass Rim & Highlight */}
      {id === "vintage" ? (
        <path d="M26 122 V68 A64 60 0 0 1 154 68 V122 Z" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.65" />
      ) : (
        <circle cx="90" cy="76" r="62" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.65" />
      )}
      <path d="M48 52 A48 48 0 0 1 76 28" fill="none" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" opacity="0.52" />
    </svg>
  );
}

export function GlobeWorldChooser({
  onSelect,
}: {
  onSelect: (config: SnowGlobeConfig) => void;
}) {
  return (
    <div className="frost-stripes-fjord frost-grain min-h-[100dvh] text-snow">
      <StudioHeader
        back="/globe"
        backLabel="The workshop"
        title="Choose your world"
      />

      <main className="mx-auto max-w-[1160px] px-4 pb-20 pt-10 text-center sm:px-8">
        <p className="caps text-[0.6rem] tracking-[0.26em] text-aurora/85">
          Where shall we begin?
        </p>
        <h1 className="font-display mt-3 text-5xl font-normal tracking-wide text-snow sm:text-6xl">
          <span className="font-script text-[1.18em] text-aurora">C</span>hoose{" "}
          <span className="font-script text-[1.18em] text-aurora">Y</span>our{" "}
          <span className="font-script text-[1.18em] text-aurora">W</span>orld
        </h1>
        <p className="font-display mt-2.5 text-lg italic text-frost/80">
          Start from a little scene already set up, or with a completely empty globe.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WORLD_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                frostAudio.playTone("sparkle");
                onSelect(tpl.config());
              }}
              className={`group flex flex-col items-center rounded-lg bg-[#eef4fa] px-5 pb-6 pt-5 text-center text-[#0a1d36] shadow-[0_14px_30px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-[0_22px_40px_rgba(0,0,0,0.45)] ${
                tpl.dashed
                  ? "border-2 border-dashed border-[#0369a1]/45"
                  : "border border-white/60"
              }`}
            >
              <div className="transition-transform duration-300 group-hover:scale-105">
                <GlobeThumbnailSvg id={tpl.id} />
              </div>
              <h2 className="font-display mt-3 text-2xl font-medium text-[#0c4a6e]">
                {tpl.title}
              </h2>
              <p className="font-display mt-1 text-sm italic leading-snug text-[#475569]">
                {tpl.subtitle}
              </p>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate("/globe", { curtain: true, label: "the glass workshop" })}
          className="caps mt-12 border-b border-aurora/45 pb-1 text-[0.58rem] tracking-[0.2em] text-frost/75 transition-colors hover:border-brass hover:text-brass"
        >
          ← Back to workshop
        </button>
      </main>
    </div>
  );
}
