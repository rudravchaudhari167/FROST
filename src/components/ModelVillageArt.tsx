import React from "react";

export type VillageTab = "houses" | "trees" | "villagers" | "street" | "land";
export type VillageSky = "starry" | "pink" | "snowy" | "aurora";
export type VillageTime = "day" | "dusk" | "night";
export type VillageHorizon = "mountains" | "hills" | "flat";
export type VillageSnow = "none" | "little" | "snowy" | "blizzard";

export interface VillageCatalogItem {
  id: string;
  label: string;
  defaultScale: number;
}

export const VILLAGE_HOUSES_CATALOG: VillageCatalogItem[] = [
  { id: "h-red", label: "Red cottage", defaultScale: 1.05 },
  { id: "h-blue", label: "Blue cottage", defaultScale: 1.05 },
  { id: "h-cream", label: "Cream cottage", defaultScale: 1.05 },
  { id: "h-town", label: "Townhouse", defaultScale: 1.15 },
  { id: "h-chapel", label: "Chapel", defaultScale: 1.18 },
  { id: "h-bakery", label: "Bakery", defaultScale: 1.08 },
  { id: "h-toys", label: "Toy shop", defaultScale: 1.08 },
  { id: "h-cafe", label: "Cocoa café", defaultScale: 1.06 },
];

export const VILLAGE_TREES_CATALOG: VillageCatalogItem[] = [
  { id: "t-pine", label: "Pine tree", defaultScale: 1.0 },
  { id: "t-snowy", label: "Snowy pine", defaultScale: 1.0 },
  { id: "t-small", label: "Little pine", defaultScale: 0.9 },
  { id: "t-lit", label: "Lit-up tree", defaultScale: 1.05 },
  { id: "t-bare", label: "Bare tree", defaultScale: 1.0 },
  { id: "t-pond", label: "Frozen pond", defaultScale: 1.15 },
  { id: "t-bush", label: "Holly bush", defaultScale: 0.85 },
];

export const VILLAGE_FOLK_CATALOG: VillageCatalogItem[] = [
  { id: "p-child", label: "Child in a scarf", defaultScale: 0.85 },
  { id: "p-caroller", label: "Carol singer", defaultScale: 0.85 },
  { id: "p-skater", label: "Ice skater", defaultScale: 0.85 },
  { id: "p-snowman", label: "Snowman", defaultScale: 0.92 },
  { id: "p-dog", label: "Puppy", defaultScale: 0.78 },
  { id: "p-reindeer", label: "Reindeer", defaultScale: 0.92 },
  { id: "p-sleigh", label: "Sleigh", defaultScale: 1.05 },
];

export const VILLAGE_STREET_CATALOG: VillageCatalogItem[] = [
  { id: "x-lamp", label: "Lamppost", defaultScale: 0.98 },
  { id: "x-bench", label: "Bench", defaultScale: 0.88 },
  { id: "x-fence", label: "Fence", defaultScale: 0.95 },
  { id: "x-well", label: "Wishing well", defaultScale: 0.95 },
  { id: "x-bunting", label: "Bunting", defaultScale: 1.0 },
  { id: "x-sign", label: "Signpost", defaultScale: 0.92 },
];

export const SKY_OPTIONS: { id: VillageSky; label: string }[] = [
  { id: "starry", label: "Starry night" },
  { id: "pink", label: "Pink dusk" },
  { id: "snowy", label: "Snowy day" },
  { id: "aurora", label: "Northern lights" },
];

export const TIME_OPTIONS: { id: VillageTime; label: string; swatch: string }[] = [
  { id: "day", label: "Daytime", swatch: "#c9dfee" },
  { id: "dusk", label: "Dusk", swatch: "#8a7aa1" },
  { id: "night", label: "Late night", swatch: "#1c2740" },
];

export const HORIZON_OPTIONS: { id: VillageHorizon; label: string }[] = [
  { id: "mountains", label: "Mountains" },
  { id: "hills", label: "Hills" },
  { id: "flat", label: "Flat" },
];

export const SNOW_OPTIONS: { id: VillageSnow; label: string; count: number }[] = [
  { id: "none", label: "None", count: 0 },
  { id: "little", label: "A little", count: 24 },
  { id: "snowy", label: "Snowy", count: 54 },
  { id: "blizzard", label: "Blizzard", count: 96 },
];

function WindowPane({ x, y, w = 13, h = 15, warm = true }: { x: number; y: number; w?: number; h?: number; warm?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="1" fill={warm ? "#fde08d" : "#ffd66b"} stroke="#fffdf8" strokeWidth="1.8" />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#e3a84f" strokeWidth="1.2" />
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#e3a84f" strokeWidth="1.2" />
    </g>
  );
}

/**
 * Renders every Model Village building, tree, villager, and street prop
 * centered horizontally at x=0 with baseline near y=+36 (viewBox="-52 -52 104 96").
 */
export function VillageItemGlyph({
  type,
  glowLights = true,
}: {
  type: string;
  glowLights?: boolean;
}): React.ReactElement {
  switch (type) {
    /* -------------------- HOUSES & SHOPS -------------------- */
    case "h-red":
    case "h-blue":
    case "h-cream": {
      const wall = type === "h-blue" ? "#436d9b" : type === "h-cream" ? "#f4efe6" : "#8b1d1d";
      const doorCol = type === "h-blue" ? "#5c2520" : "#1f5438";
      const roofLine = type === "h-cream" ? "#9c2420" : "#2f4f73";
      return (
        <g>
          {/* Chimney */}
          <rect x="14" y="-30" width="9" height="19" fill="#8f674c" />
          <rect x="12.5" y="-32" width="12" height="4" rx="1.5" fill="#f7fbff" />
          {/* Main walls */}
          <rect x="-32" y="-2" width="64" height="38" fill={wall} />
          {/* Gable triangle */}
          <polygon points="-32,-2 0,-32 32,-2" fill={wall} />
          {/* Roof + thick snow cap */}
          <path d="M-38 -1 L0 -36 L38 -1" fill="none" stroke={roofLine} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-40 -2 L0 -39 L40 -2" fill="none" stroke="#f7fbff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Attic round window */}
          <circle cx="0" cy="-14" r="6.5" fill={glowLights ? "#fde08d" : "#ffd66b"} stroke="#fffdf8" strokeWidth="2.2" />
          {/* Ground windows */}
          <WindowPane x={-24} y={9} w={14} h={16} warm={glowLights} />
          <WindowPane x={10} y={9} w={14} h={16} warm={glowLights} />
          {/* Door + wreath */}
          <path d="M-7 36 V16 A7 7 0 0 1 7 16 V36 Z" fill={doorCol} />
          <circle cx="0" cy="22" r="4.2" fill="none" stroke="#1e6b3f" strokeWidth="2.4" />
          <circle cx="0" cy="18.2" r="1.4" fill="#dc2626" />
        </g>
      );
    }

    case "h-town":
      return (
        <g>
          <rect x="10" y="-44" width="8" height="15" fill="#5c4033" />
          <rect x="-21" y="-34" width="42" height="70" fill="#1b4d3e" />
          <rect x="-24" y="-39" width="48" height="7" rx="3" fill="#f7fbff" />
          <rect x="-21" y="-32" width="42" height="4" fill="#13382c" />
          <WindowPane x={-15} y={-24} w={10} h={12} warm={glowLights} />
          <WindowPane x={5} y={-24} w={10} h={12} warm={glowLights} />
          <WindowPane x={-15} y={-7} w={10} h={12} warm={glowLights} />
          <WindowPane x={5} y={-7} w={10} h={12} warm={glowLights} />
          <WindowPane x={-15} y={10} w={10} h={12} warm={glowLights} />
          <WindowPane x={5} y={10} w={10} h={12} warm={glowLights} />
          <rect x="-6" y="19" width="12" height="17" rx="1" fill="#8b1d1d" />
          <circle cx="3" cy="28" r="1.2" fill="#f6d27a" />
        </g>
      );

    case "h-chapel":
      return (
        <g>
          {/* Steeple */}
          <rect x="-9" y="-34" width="18" height="28" fill="#d9d1c2" />
          <polygon points="-11,-34 0,-52 11,-34" fill="#475569" />
          <path d="M0 -55 V-45 M-4 -51 H4" stroke="#e8b86d" strokeWidth="2.2" strokeLinecap="round" />
          {/* Nave */}
          <rect x="-24" y="-8" width="48" height="44" fill="#ebe4d7" />
          <path d="M-28 -7 L0 -26 L28 -7" fill="none" stroke="#f7fbff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {/* Rose window */}
          <circle cx="0" cy="-21" r="5" fill={glowLights ? "#fde08d" : "#ffd66b"} stroke="#8c7b67" strokeWidth="1.5" />
          {/* Tall lancet windows */}
          <path d="M-19 22 V10 A4 4 0 0 1 -11 10 V22 Z" fill={glowLights ? "#fde08d" : "#ffd66b"} stroke="#fff" strokeWidth="1.4" />
          <path d="M11 22 V10 A4 4 0 0 1 19 10 V22 Z" fill={glowLights ? "#fde08d" : "#ffd66b"} stroke="#fff" strokeWidth="1.4" />
          {/* Arched door */}
          <path d="M-7 36 V16 A7 7 0 0 1 7 16 V36 Z" fill="#4a3123" />
        </g>
      );

    case "h-bakery":
      return (
        <g>
          <rect x="15" y="-28" width="8" height="16" fill="#7c4a32" />
          <rect x="-32" y="-14" width="64" height="50" fill="#f3e8d6" />
          <rect x="-35" y="-18" width="70" height="8" rx="3" fill="#b4532a" />
          <path d="M-36 -18 H36" stroke="#f7fbff" strokeWidth="5.5" strokeLinecap="round" />
          {/* Sign board */}
          <rect x="-22" y="-7" width="44" height="9" rx="2" fill="#8f2020" />
          <circle cx="-12" cy="-2.5" r="1.4" fill="#fde08d" />
          <circle cx="12" cy="-2.5" r="1.4" fill="#fde08d" />
          {/* Striped awning */}
          <path d="M-34 6 H34 L36 14 H-36 Z" fill="#b91c1c" />
          {[-26, -12, 2, 16, 30].map((sx) => (
            <rect key={sx} x={sx - 3} y="6" width="6" height="8" fill="#fffdf8" />
          ))}
          {/* Shop windows */}
          <WindowPane x={-26} y={16} w={16} h={14} warm={glowLights} />
          <WindowPane x={10} y={16} w={16} h={14} warm={glowLights} />
          <rect x="-6" y="17" width="12" height="19" fill="#5b3421" />
        </g>
      );

    case "h-toys":
      return (
        <g>
          <rect x="-32" y="-4" width="64" height="40" fill="#174c35" />
          <polygon points="-35,-4 0,-28 35,-4" fill="#9b1c1c" />
          <path d="M-37 -4 L0 -30 L37 -4" fill="none" stroke="#f7fbff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Gold star on gable */}
          <polygon points="0,-21 2.2,-15 8.5,-15 3.4,-11.4 5.2,-5.4 0,-9 -5.2,-5.4 -3.4,-11.4 -8.5,-15 -2.2,-15" fill="#fbbf24" />
          {/* Bay windows */}
          <rect x="-26" y="7" width="16" height="16" rx="1" fill={glowLights ? "#fde08d" : "#ffd66b"} stroke="#f6d27a" strokeWidth="2" />
          <rect x="10" y="7" width="16" height="16" rx="1" fill={glowLights ? "#fde08d" : "#ffd66b"} stroke="#f6d27a" strokeWidth="2" />
          {/* Door */}
          <rect x="-7" y="12" width="14" height="24" fill="#9b1c1c" stroke="#f6d27a" strokeWidth="1.5" />
          <circle cx="0" cy="20" r="3.6" fill="none" stroke="#22c55e" strokeWidth="2" />
        </g>
      );

    case "h-cafe":
      return (
        <g>
          <rect x="-30" y="-12" width="60" height="48" fill="#5b3a29" />
          <rect x="-34" y="-17" width="68" height="8" rx="3" fill="#f7fbff" />
          {/* Little roof cocoa sign */}
          <rect x="-12" y="-31" width="24" height="15" rx="3" fill="#8b1d1d" stroke="#f6d27a" strokeWidth="1.4" />
          <rect x="-6" y="-26" width="11" height="8" rx="1.5" fill="#fffdf8" />
          <path d="M5 -24 Q9 -24 9 -22 Q9 -20 5 -20" fill="none" stroke="#fffdf8" strokeWidth="1.5" />
          {/* Awning */}
          <path d="M-32 4 H32 L34 11 H-34 Z" fill="#f5ede0" />
          {[-26, -12, 2, 16, 28].map((sx) => (
            <rect key={sx} x={sx - 3} y="4" width="6" height="7" fill="#1b5936" />
          ))}
          <WindowPane x={-24} y={15} w={16} h={14} warm={glowLights} />
          <WindowPane x={8} y={15} w={16} h={14} warm={glowLights} />
          <rect x="-6" y="17" width="12" height="19" fill="#2d1911" />
        </g>
      );

    /* -------------------- TREES & NATURE -------------------- */
    case "t-pine":
      return (
        <g>
          <rect x="-4" y="18" width="8" height="18" fill="#5c3a21" />
          <polygon points="0,-38 -20,2 20,2" fill="#165031" />
          <polygon points="0,-18 -25,14 25,14" fill="#1b5e3a" />
          <polygon points="0,0 -28,24 28,24" fill="#124228" />
        </g>
      );

    case "t-snowy":
      return (
        <g>
          <rect x="-4" y="18" width="8" height="18" fill="#5c3a21" />
          <polygon points="0,-38 -20,2 20,2" fill="#165031" />
          <polygon points="0,-18 -25,14 25,14" fill="#1b5e3a" />
          <polygon points="0,0 -28,24 28,24" fill="#124228" />
          {/* Snow caps */}
          <path d="M0 -39 L-11 -16 Q-5 -12 0 -17 Q6 -12 11 -16 Z" fill="#f7fbff" />
          <path d="M-21 5 L-11 10 L-2 6 L7 10 L21 5 L18 14 H-18 Z" fill="#f7fbff" opacity="0.95" />
          <path d="M-25 18 L-14 22 L-4 18 L6 22 L16 18 L25 18 L27 24 H-27 Z" fill="#f7fbff" opacity="0.92" />
        </g>
      );

    case "t-small":
      return (
        <g>
          <rect x="-3.5" y="20" width="7" height="14" fill="#5c3a21" />
          <polygon points="0,-16 -17,12 17,12" fill="#195937" />
          <polygon points="0,-4 -22,22 22,22" fill="#14472c" />
          <path d="M0 -17 L-9 0 Q0 4 9 0 Z" fill="#f7fbff" />
          <path d="M-19 16 L-10 19 L0 15 L10 19 L19 16 L21 22 H-21 Z" fill="#f7fbff" />
        </g>
      );

    case "t-lit":
      return (
        <g>
          <rect x="-4" y="18" width="8" height="18" fill="#5c3a21" />
          <polygon points="0,-36 -19,0 19,0" fill="#154c2e" />
          <polygon points="0,-16 -24,13 24,13" fill="#1a5c38" />
          <polygon points="0,2 -28,24 28,24" fill="#123f26" />
          {/* Star topper */}
          <polygon points="0,-45 2.4,-38 9,-38 3.6,-34 5.5,-27 0,-31 -5.5,-27 -3.6,-34 -9,-38 -2.4,-38" fill="#fde047" />
          {/* Glowing bulbs */}
          {[
            [-5, -18, "#fb7185"], [6, -12, "#fde047"], [-11, -3, "#7dd3fc"],
            [2, 2, "#fb7185"], [13, 6, "#fde047"], [-15, 13, "#fde047"],
            [-2, 16, "#7dd3fc"], [11, 18, "#fb7185"], [19, 20, "#fde047"],
          ].map(([bx, by, col], i) => (
            <g key={i}>
              <circle cx={Number(bx)} cy={Number(by)} r="4.8" fill={String(col)} opacity="0.28" />
              <circle cx={Number(bx)} cy={Number(by)} r="2.6" fill={String(col)} />
            </g>
          ))}
        </g>
      );

    case "t-bare":
      return (
        <g stroke="#5e4030" strokeLinecap="round" fill="none">
          <path d="M0 36 V-22" strokeWidth="6" />
          <path d="M0 4 L-22 -14 M-11 -5 L-18 -18" strokeWidth="3.2" />
          <path d="M0 -4 L22 -20 M12 -13 L20 -26" strokeWidth="3.2" />
          <path d="M0 -14 L-14 -34 M0 -16 L14 -36" strokeWidth="2.6" />
          <path d="M-22 -14 H-14 M15 -18 H22" stroke="#f7fbff" strokeWidth="2.2" opacity="0.85" />
        </g>
      );

    case "t-pond":
      return (
        <g>
          <ellipse cx="0" cy="14" rx="44" ry="15" fill="#f0f7fc" />
          <ellipse cx="0" cy="14" rx="38" ry="11.5" fill="#a8d5ee" />
          <path d="M-22 10 L-8 10 M6 18 L24 18 M-12 16 L0 16" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        </g>
      );

    case "t-bush":
      return (
        <g>
          <ellipse cx="0" cy="22" rx="28" ry="14" fill="#175232" />
          <ellipse cx="-14" cy="18" rx="14" ry="11" fill="#1c613b" />
          <ellipse cx="14" cy="18" rx="14" ry="11" fill="#1c613b" />
          <path d="M-24 13 Q-10 4 0 11 Q12 4 24 13 Q14 17 0 14 Q-14 17 -24 13 Z" fill="#f7fbff" />
          <circle cx="-10" cy="22" r="3" fill="#dc2626" />
          <circle cx="-5" cy="25" r="2.6" fill="#dc2626" />
          <circle cx="9" cy="21" r="3" fill="#dc2626" />
          <circle cx="14" cy="24" r="2.5" fill="#dc2626" />
        </g>
      );

    /* -------------------- VILLAGERS & ANIMALS -------------------- */
    case "p-child":
    case "p-caroller":
    case "p-skater": {
      const coat = type === "p-caroller" ? "#a61c1c" : type === "p-skater" ? "#d97b9b" : "#185e46";
      const hat = type === "p-skater" ? "#e58fb0" : type === "p-caroller" ? "#b91c1c" : "#1d6e52";
      const scarf = type === "p-skater" ? "#7dd3fc" : "#eab308";
      return (
        <g>
          {/* Legs */}
          <rect x="-6" y="21" width="4.5" height="14" rx="2" fill="#1e293b" />
          <rect x="1.5" y="21" width="4.5" height="14" rx="2" fill="#1e293b" />
          {type === "p-skater" && (
            <path d="M-8 35 H-1 M1 35 H8" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
          )}
          {/* Coat */}
          <path d="M-12 24 L-8 -2 H8 L12 24 Z" fill={coat} />
          {/* Scarf */}
          <rect x="-9" y="-3" width="18" height="6" rx="2" fill={scarf} />
          <rect x="4" y="0" width="5" height="13" rx="2" fill={scarf} />
          {/* Carol songbook */}
          {type === "p-caroller" && (
            <rect x="-15" y="6" width="12" height="9" rx="1" fill="#fffdf8" stroke="#8f2020" strokeWidth="1" transform="rotate(-10 -9 10)" />
          )}
          {/* Head */}
          <circle cx="0" cy="-12" r="9.5" fill="#f3cfb2" />
          <circle cx="-3" cy="-12" r="1.2" fill="#1e293b" />
          <circle cx="3" cy="-12" r="1.2" fill="#1e293b" />
          {/* Hat & pompom */}
          <path d="M-10 -15 A10 10 0 0 1 10 -15 Z" fill={hat} />
          <rect x="-11" y="-17" width="22" height="5" rx="2.5" fill="#f7fbff" />
          <circle cx="0" cy="-28" r="4" fill="#f7fbff" />
        </g>
      );
    }

    case "p-snowman":
      return (
        <g>
          <circle cx="0" cy="20" r="15" fill="#f8fbff" />
          <circle cx="0" cy="2" r="11" fill="#f8fbff" />
          <circle cx="0" cy="-13" r="8" fill="#f8fbff" />
          {/* Scarf */}
          <rect x="-8.5" y="-6" width="17" height="4.5" rx="2" fill="#b91c1c" />
          <rect x="4" y="-3" width="4" height="11" rx="1.5" fill="#b91c1c" />
          {/* Face */}
          <circle cx="-3" cy="-14.5" r="1.3" fill="#0f172a" />
          <circle cx="3" cy="-14.5" r="1.3" fill="#0f172a" />
          <polygon points="0,-13 9,-11.5 0,-10" fill="#f97316" />
          {/* Coal buttons */}
          <circle cx="0" cy="2" r="1.6" fill="#0f172a" />
          <circle cx="0" cy="8" r="1.6" fill="#0f172a" />
          <circle cx="0" cy="18" r="1.8" fill="#0f172a" />
          {/* Top hat */}
          <rect x="-11" y="-21" width="22" height="3.5" rx="1.5" fill="#0f172a" />
          <rect x="-7" y="-34" width="14" height="14" rx="1.5" fill="#0f172a" />
          <rect x="-7" y="-25" width="14" height="3.5" fill="#b91c1c" />
        </g>
      );

    case "p-dog":
      return (
        <g>
          <path d="M-17 12 Q-26 2 -22 -4" stroke="#8f5a30" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <rect x="-12" y="18" width="5" height="16" rx="2" fill="#8f5a30" />
          <rect x="5" y="18" width="5" height="16" rx="2" fill="#8f5a30" />
          <ellipse cx="-2" cy="13" rx="16" ry="10.5" fill="#a16638" />
          <rect x="6" y="4" width="11" height="4" rx="2" fill="#dc2626" />
          <circle cx="15" cy="-1" r="9.5" fill="#a16638" />
          <ellipse cx="10" cy="1" rx="4" ry="7" fill="#704221" />
          <circle cx="19" cy="-3" r="1.4" fill="#0f172a" />
          <circle cx="24" cy="0" r="2" fill="#1e293b" />
        </g>
      );

    case "p-reindeer":
      return (
        <g>
          <rect x="-14" y="12" width="4.5" height="22" rx="2" fill="#734829" />
          <rect x="-4" y="14" width="4.5" height="20" rx="2" fill="#5e391f" />
          <rect x="8" y="12" width="4.5" height="22" rx="2" fill="#734829" />
          <ellipse cx="-1" cy="7" rx="17" ry="10.5" fill="#8d5b34" />
          <rect x="8" y="-12" width="9" height="18" rx="4" fill="#8d5b34" />
          <ellipse cx="18" cy="-14" rx="10" ry="7" fill="#8d5b34" />
          <path d="M12 -20 L8 -35 M10 -28 L3 -31 M16 -20 L21 -35 M18 -27 L25 -30" stroke="#4a2e1a" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="27" cy="-14" r="3" fill="#dc2626" />
          <circle cx="19" cy="-16" r="1.4" fill="#0f172a" />
        </g>
      );

    case "p-sleigh":
      return (
        <g>
          <path d="M-30 28 H22 Q34 28 34 15" fill="none" stroke="#e8b86d" strokeWidth="4" strokeLinecap="round" />
          <line x1="-18" y1="20" x2="-18" y2="28" stroke="#e8b86d" strokeWidth="3.5" />
          <line x1="12" y1="20" x2="12" y2="28" stroke="#e8b86d" strokeWidth="3.5" />
          <path d="M-28 -2 Q-28 22 0 22 H24 L26 2 H10 L4 10 H-16 Q-22 10 -22 -2 Z" fill="#9b1c1c" />
          <path d="M-28 -2 H-22" stroke="#e8b86d" strokeWidth="3" strokeLinecap="round" />
          <rect x="-14" y="0" width="12" height="11" rx="2" fill="#1b5936" />
          <rect x="-9" y="0" width="2.5" height="11" fill="#fde047" />
        </g>
      );

    /* -------------------- STREET -------------------- */
    case "x-lamp":
      return (
        <g>
          {glowLights && <circle cx="0" cy="-22" r="24" fill="#fde047" opacity="0.22" />}
          <rect x="-3" y="-12" width="6" height="48" fill="#1e293b" />
          <rect x="-7" y="31" width="14" height="5" rx="2" fill="#1e293b" />
          <polygon points="-10,-12 -7,-28 7,-28 10,-12" fill={glowLights ? "#fef08a" : "#fde047"} stroke="#1e293b" strokeWidth="2.5" />
          <polygon points="-12,-28 0,-36 12,-28" fill="#1e293b" />
        </g>
      );

    case "x-bench":
      return (
        <g>
          <rect x="-26" y="4" width="52" height="6" rx="2" fill="#8f5a30" />
          <rect x="-26" y="13" width="52" height="6" rx="2" fill="#a66c3e" />
          <rect x="-28" y="21" width="56" height="5" rx="2" fill="#704221" />
          <rect x="-22" y="10" width="4" height="25" fill="#1e293b" />
          <rect x="18" y="10" width="4" height="25" fill="#1e293b" />
        </g>
      );

    case "x-fence":
      return (
        <g>
          <rect x="-34" y="10" width="68" height="4.5" fill="#dce5ed" />
          <rect x="-34" y="24" width="68" height="4.5" fill="#dce5ed" />
          {[-28, -14, 0, 14, 28].map((fx) => (
            <polygon key={fx} points={`${fx - 4},36 ${fx - 4},5 ${fx},-2 ${fx + 4},5 ${fx + 4},36`} fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          ))}
        </g>
      );

    case "x-well":
      return (
        <g>
          <rect x="-20" y="12" width="40" height="24" rx="2" fill="#94a3b8" />
          <path d="M-20 20 H20 M-20 28 H20 M-8 12 V20 M8 20 V28" stroke="#64748b" strokeWidth="1.5" />
          <rect x="-17" y="-12" width="4.5" height="24" fill="#6d432c" />
          <rect x="12.5" y="-12" width="4.5" height="24" fill="#6d432c" />
          <polygon points="-24,-10 0,-30 24,-10" fill="#8b1d1d" />
          <path d="M-25 -10 L0 -32 L25 -10" fill="none" stroke="#f7fbff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="0" y1="-10" x2="0" y2="6" stroke="#4a3123" strokeWidth="1.8" />
          <rect x="-4" y="5" width="8" height="7" rx="1" fill="#a66c3e" />
        </g>
      );

    case "x-bunting":
      return (
        <g>
          <path d="M-38 -14 Q0 6 38 -14" fill="none" stroke="#64748b" strokeWidth="2.2" />
          <polygon points="-30,-10 -20,-6 -24,7" fill="#dc2626" />
          <polygon points="-16,-4 -6,-2 -10,11" fill="#15803d" />
          <polygon points="-3,-1 7,-1 2,12" fill="#eab308" />
          <polygon points="10,-3 20,-5 16,8" fill="#dc2626" />
          <polygon points="22,-6 32,-10 29,3" fill="#15803d" />
        </g>
      );

    case "x-sign":
      return (
        <g>
          <rect x="-3" y="-26" width="6" height="62" fill="#6d432c" />
          <polygon points="-28,-22 18,-22 28,-15 18,-8 -28,-8" fill="#9b1c1c" />
          <polygon points="-18,-3 28,-3 28,9 -18,9 -28,3" fill="#166534" />
        </g>
      );

    default:
      return <circle cx="0" cy="0" r="10" fill="#e8b86d" />;
  }
}

export function VillageItemPreview({ type }: { type: string }) {
  return (
    <svg viewBox="-46 -48 92 90" className="h-12 w-12" aria-hidden="true">
      <VillageItemGlyph type={type} />
    </svg>
  );
}

export function SkyThumbnail({ sky }: { sky: VillageSky }) {
  return (
    <svg viewBox="0 0 120 72" className="h-11 w-full rounded" aria-hidden="true">
      {sky === "starry" && (
        <>
          <rect width="120" height="72" fill="#101f3a" />
          <circle cx="92" cy="20" r="8" fill="#ebe3cf" />
          {[[18, 16], [36, 26], [56, 12], [74, 28], [108, 18]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.5" fill="#fffdf8" />
          ))}
          <path d="M0 54 Q60 44 120 54 V72 H0 Z" fill="#e5edf4" />
        </>
      )}
      {sky === "pink" && (
        <>
          <defs>
            <linearGradient id="mvThumbPink" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#3c2848" />
              <stop offset="100%" stopColor="#a66f7f" />
            </linearGradient>
          </defs>
          <rect width="120" height="72" fill="url(#mvThumbPink)" />
          {[[22, 18], [52, 12], [82, 24], [102, 16]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.4" fill="#fffdf8" opacity="0.85" />
          ))}
          <path d="M0 54 Q60 44 120 54 V72 H0 Z" fill="#f3e6ec" />
        </>
      )}
      {sky === "snowy" && (
        <>
          <defs>
            <linearGradient id="mvThumbSnow" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#9ec8e8" />
              <stop offset="100%" stopColor="#deedf8" />
            </linearGradient>
          </defs>
          <rect width="120" height="72" fill="url(#mvThumbSnow)" />
          <path d="M0 54 Q60 44 120 54 V72 H0 Z" fill="#f4f8fc" />
        </>
      )}
      {sky === "aurora" && (
        <>
          <rect width="120" height="72" fill="#082026" />
          <path d="M0 24 Q35 8 70 28 T120 18 V44 Q85 52 50 32 T0 42 Z" fill="#2dd4bf" opacity="0.45" />
          <circle cx="96" cy="14" r="2" fill="#fffdf8" />
          <circle cx="26" cy="16" r="1.5" fill="#fffdf8" />
          <path d="M0 54 Q60 44 120 54 V72 H0 Z" fill="#d9ece8" />
        </>
      )}
    </svg>
  );
}

export function HorizonThumbnail({ horizon }: { horizon: VillageHorizon }) {
  return (
    <svg viewBox="0 0 120 68" className="h-10 w-full rounded" aria-hidden="true">
      <defs>
        <linearGradient id="mvThumbHor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#9ac7e6" />
          <stop offset="100%" stopColor="#e2eff8" />
        </linearGradient>
      </defs>
      <rect width="120" height="68" fill="url(#mvThumbHor)" />
      {horizon === "mountains" && (
        <>
          <path d="M0 50 L28 24 L56 46 L86 20 L120 48 V68 H0 Z" fill="#536b84" />
          <polygon points="28,24 20,32 28,30 35,32" fill="#f4f8fc" />
          <polygon points="86,20 77,29 86,26 95,29" fill="#f4f8fc" />
        </>
      )}
      {horizon === "hills" && (
        <path d="M0 44 Q32 28 64 42 T120 40 V68 H0 Z" fill="#89a8c3" />
      )}
      <path d="M0 50 Q60 44 120 50 V68 H0 Z" fill="#eef4f9" />
    </svg>
  );
}
