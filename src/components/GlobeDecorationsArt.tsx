import React from "react";

export type DecorationCategory =
  | "buildings"
  | "nature"
  | "characters"
  | "decorations"
  | "attractions"
  | "magic"
  | "favourites";

export interface GlobeDecorationDef {
  id: string;
  label: string;
  category: Exclude<DecorationCategory, "favourites">;
  defaultScale?: number;
}

export const GLOBE_DECORATIONS: GlobeDecorationDef[] = [
  // Buildings (9)
  { id: "snowy-cottage", label: "Snowy cottage", category: "buildings", defaultScale: 1.05 },
  { id: "gingerbread-house", label: "Gingerbread house", category: "buildings", defaultScale: 1.02 },
  { id: "tiny-cafe", label: "Tiny café", category: "buildings", defaultScale: 1.0 },
  { id: "christmas-shop", label: "Christmas shop", category: "buildings", defaultScale: 1.05 },
  { id: "little-church", label: "Little church", category: "buildings", defaultScale: 1.15 },
  { id: "toy-workshop", label: "Toy workshop", category: "buildings", defaultScale: 1.06 },
  { id: "snowy-castle", label: "Snowy castle", category: "buildings", defaultScale: 1.15 },
  { id: "post-office", label: "Little post office", category: "buildings", defaultScale: 1.02 },
  { id: "crystal-castle", label: "Crystal castle", category: "buildings", defaultScale: 1.18 },

  // Nature (9 — exact match to screenshot!)
  { id: "pine", label: "Pine tree", category: "nature", defaultScale: 0.96 },
  { id: "holly-bush", label: "Snowy bush", category: "nature", defaultScale: 0.85 },
  { id: "mushrooms", label: "Mushrooms", category: "nature", defaultScale: 0.78 },
  { id: "frozen-pond", label: "Frozen pond", category: "nature", defaultScale: 1.12 },
  { id: "snowy-hill", label: "Snowy hill", category: "nature", defaultScale: 1.12 },
  { id: "little-bridge", label: "Little bridge", category: "nature", defaultScale: 1.05 },
  { id: "winter-roses", label: "Winter roses", category: "nature", defaultScale: 0.8 },
  { id: "rocks", label: "Rocks", category: "nature", defaultScale: 0.9 },
  { id: "golden-pine", label: "Golden pine", category: "nature", defaultScale: 0.98 },

  // Characters (13 — exact match to both screenshots!)
  { id: "snowman", label: "Snowman", category: "characters", defaultScale: 0.92 },
  { id: "reindeer", label: "Reindeer", category: "characters", defaultScale: 0.9 },
  { id: "penguin", label: "Penguin", category: "characters", defaultScale: 0.78 },
  { id: "polar-bear", label: "Polar bear", category: "characters", defaultScale: 0.9 },
  { id: "elf", label: "Elf", category: "characters", defaultScale: 0.85 },
  { id: "santa", label: "Santa", category: "characters", defaultScale: 0.9 },
  { id: "cat", label: "Cat", category: "characters", defaultScale: 0.78 },
  { id: "rabbit", label: "Rabbit", category: "characters", defaultScale: 0.78 },
  { id: "little-person", label: "Little person", category: "characters", defaultScale: 0.82 },
  { id: "golden-reindeer", label: "Golden reindeer", category: "characters", defaultScale: 0.9 },
  { id: "nutcracker", label: "Nutcracker", category: "characters", defaultScale: 0.88 },
  { id: "gingerbread-man", label: "Gingerbread man", category: "characters", defaultScale: 0.84 },
  { id: "teddy-bear", label: "Teddy bear", category: "characters", defaultScale: 0.84 },

  // Decorations (10 — exact match to screenshot!)
  { id: "lantern", label: "Lantern", category: "decorations", defaultScale: 0.88 },
  { id: "lamp", label: "Street lamp", category: "decorations", defaultScale: 0.94 },
  { id: "bench", label: "Bench", category: "decorations", defaultScale: 0.85 },
  { id: "wreath", label: "Wreath", category: "decorations", defaultScale: 0.85 },
  { id: "giant-ornament", label: "Giant ornament", category: "decorations", defaultScale: 0.92 },
  { id: "north-star", label: "Star", category: "decorations", defaultScale: 0.9 },
  { id: "snowflake-deco", label: "Snowflake", category: "decorations", defaultScale: 0.88 },
  { id: "signpost", label: "Signboard", category: "decorations", defaultScale: 0.92 },
  { id: "photo-frame", label: "Photo frame", category: "decorations", defaultScale: 0.95 },
  { id: "sleigh", label: "Sleigh", category: "decorations", defaultScale: 0.98 },

  // Attractions (7 — exact match to screenshot!)
  { id: "carousel", label: "Carousel", category: "attractions", defaultScale: 1.15 },
  { id: "moving-train", label: "Moving train", category: "attractions", defaultScale: 1.05 },
  { id: "ice-rink", label: "Ice skating rink", category: "attractions", defaultScale: 1.12 },
  { id: "ferris-wheel", label: "Ferris wheel", category: "attractions", defaultScale: 1.25 },
  { id: "hot-cocoa-stall", label: "Hot chocolate stall", category: "attractions", defaultScale: 1.0 },
  { id: "lit-tree", label: "Christmas tree", category: "attractions", defaultScale: 1.08 },
  { id: "market-stall", label: "Market stall", category: "attractions", defaultScale: 0.98 },

  // Magic (6 — exact match to screenshot!)
  { id: "floating-stars", label: "Floating stars", category: "magic", defaultScale: 0.92 },
  { id: "crystal", label: "Glowing crystals", category: "magic", defaultScale: 0.9 },
  { id: "magic-portal", label: "Magic portal", category: "magic", defaultScale: 0.96 },
  { id: "shooting-star", label: "Shooting star", category: "magic", defaultScale: 1.0 },
  { id: "crescent", label: "Tiny moon", category: "magic", defaultScale: 0.92 },
  { id: "magic-sparkle", label: "Golden sparkles", category: "magic", defaultScale: 0.88 },
];

export const DECORATION_CATEGORIES: { id: DecorationCategory; label: string }[] = [
  { id: "buildings", label: "Buildings" },
  { id: "nature", label: "Nature" },
  { id: "characters", label: "Characters" },
  { id: "decorations", label: "Decorations" },
  { id: "attractions", label: "Attractions" },
  { id: "magic", label: "Magic" },
  { id: "favourites", label: "Favourites" },
];

/**
 * Renders every miniature snow globe decoration centered at x=0 with baseline near y=+28
 * inside viewBox="-40 -42 80 76".
 */
export function GlobeDecorationGlyph({ kind }: { kind: string }): React.ReactElement {
  const id =
    kind === "cabin" || kind === "house-red"
      ? "snowy-cottage"
      : kind === "house-green"
      ? "toy-workshop"
      : kind === "church"
      ? "little-church"
      : kind;

  switch (id) {
    /* -------------------- BUILDINGS -------------------- */
    case "snowy-cottage":
      return (
        <g>
          <rect x="12" y="-22" width="7" height="16" fill="#5c3421" />
          <rect x="-24" y="-4" width="48" height="32" fill="#991b1b" />
          <polygon points="-24,-4 0,-26 24,-4" fill="#991b1b" />
          <path d="M-28 -3 L0 -28 L28 -3" fill="none" stroke="#f8fbff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="-17" y="5" width="9" height="10" fill="#fde08d" stroke="#fff" strokeWidth="1" />
          <rect x="8" y="5" width="9" height="10" fill="#fde08d" stroke="#fff" strokeWidth="1" />
          <rect x="-5" y="12" width="10" height="16" fill="#1b5437" />
          <circle cx="0" cy="-12" r="4" fill="#fde08d" stroke="#fff" strokeWidth="1" />
        </g>
      );

    case "gingerbread-house":
      return (
        <g>
          <rect x="-22" y="-2" width="44" height="30" fill="#a6643a" />
          <polygon points="-25,-2 0,-26 25,-2" fill="#7c3e1d" />
          <path d="M-26 -2 L0 -27 L26 -2" fill="none" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-22 1 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0" fill="#ffffff" />
          <path d="M-6 28 V14 A6 6 0 0 1 6 14 V28 Z" fill="#fffdf8" />
          <circle cx="-13" cy="14" r="3" fill="#dc2626" />
          <circle cx="13" cy="14" r="3" fill="#16a34a" />
          <circle cx="0" cy="-13" r="3.5" fill="#f43f5e" />
        </g>
      );

    case "tiny-cafe":
      return (
        <g>
          <rect x="-24" y="-8" width="48" height="36" fill="#f3e8d6" />
          <rect x="-27" y="-12" width="54" height="6" rx="2" fill="#8b1d1d" />
          <path d="M-27 -12 H27" stroke="#f8fbff" strokeWidth="4" strokeLinecap="round" />
          <rect x="-14" y="-4" width="28" height="7" rx="1.5" fill="#165031" />
          <path d="M-26 4 H26 L28 11 H-28 Z" fill="#b91c1c" />
          {[-20, -8, 4, 16].map((sx) => (
            <rect key={sx} x={sx} y="4" width="5" height="7" fill="#fff" />
          ))}
          <rect x="-18" y="14" width="11" height="10" fill="#fde08d" />
          <rect x="7" y="14" width="11" height="10" fill="#fde08d" />
          <rect x="-4" y="15" width="8" height="13" fill="#5c3421" />
        </g>
      );

    case "christmas-shop":
      return (
        <g>
          <rect x="-19" y="-22" width="38" height="50" fill="#991b1b" />
          <rect x="-22" y="-26" width="44" height="6" rx="2" fill="#f8fbff" />
          <rect x="-13" y="-14" width="9" height="10" fill="#fde08d" stroke="#fff" strokeWidth="1" />
          <rect x="4" y="-14" width="9" height="10" fill="#fde08d" stroke="#fff" strokeWidth="1" />
          <rect x="-13" y="2" width="9" height="10" fill="#fde08d" stroke="#fff" strokeWidth="1" />
          <rect x="4" y="2" width="9" height="10" fill="#fde08d" stroke="#fff" strokeWidth="1" />
          <rect x="-5" y="16" width="10" height="12" fill="#14532d" />
        </g>
      );

    case "little-church":
      return (
        <g>
          <rect x="-7" y="-24" width="14" height="22" fill="#e8e2d8" />
          <polygon points="-9,-24 0,-42 9,-24" fill="#8f1d1d" />
          <path d="M0 -45 V-37 M-3 -42 H3" stroke="#e8b86d" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="-20" y="-4" width="40" height="32" fill="#f3eee6" />
          <path d="M-23 -3 L0 -18 L23 -3" fill="none" stroke="#f8fbff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="0" cy="-14" r="4" fill="#fde08d" stroke="#9ca3af" strokeWidth="1.2" />
          <path d="M-5 28 V14 A5 5 0 0 1 5 14 V28 Z" fill="#5c3421" />
        </g>
      );

    case "toy-workshop":
      return (
        <g>
          <rect x="-24" y="-4" width="48" height="32" fill="#1c5439" />
          <polygon points="-24,-4 0,-25 24,-4" fill="#991b1b" />
          <path d="M-27 -3 L0 -27 L27 -3" fill="none" stroke="#f8fbff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="0,-19 2,-14 7,-14 3,-11 4.5,-6 0,-9 -4.5,-6 -3,-11 -7,-14 -2,-14" fill="#fbbf24" />
          <rect x="-17" y="5" width="9" height="10" fill="#fde08d" />
          <rect x="8" y="5" width="9" height="10" fill="#fde08d" />
          <rect x="-5" y="12" width="10" height="16" fill="#991b1b" />
        </g>
      );

    case "snowy-castle":
      return (
        <g>
          <rect x="-24" y="-14" width="11" height="42" fill="#cbd5e1" />
          <rect x="13" y="-14" width="11" height="42" fill="#cbd5e1" />
          <polygon points="-26,-14 -18.5,-32 -11,-14" fill="#991b1b" />
          <polygon points="11,-14 18.5,-32 26,-14" fill="#991b1b" />
          <rect x="-13" y="-2" width="26" height="30" fill="#e2e8f0" />
          <rect x="-7" y="-20" width="14" height="20" fill="#e2e8f0" />
          <polygon points="-9,-20 0,-36 9,-20" fill="#991b1b" />
          <path d="M-6 28 V14 A6 6 0 0 1 6 14 V28 Z" fill="#475569" />
          <circle cx="-18.5" cy="2" r="2.5" fill="#fde08d" />
          <circle cx="18.5" cy="2" r="2.5" fill="#fde08d" />
        </g>
      );

    case "post-office":
      return (
        <g>
          <rect x="-22" y="-2" width="44" height="30" fill="#f3eee6" />
          <polygon points="-26,-1 0,-22 26,-1" fill="#8b1d1d" />
          <path d="M-27 -1 L0 -23 L27 -1" fill="none" stroke="#f8fbff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="-12" y="1" width="24" height="7" rx="1" fill="#1e3a5f" />
          <rect x="-17" y="12" width="9" height="9" fill="#fde08d" />
          <rect x="8" y="12" width="9" height="9" fill="#fde08d" />
          <rect x="-5" y="14" width="10" height="14" fill="#991b1b" />
        </g>
      );

    case "crystal-castle":
      return (
        <g>
          <rect x="-22" y="-12" width="10" height="40" fill="#bae6fd" />
          <rect x="12" y="-12" width="10" height="40" fill="#bae6fd" />
          <polygon points="-24,-12 -17,-34 -10,-12" fill="#0284c7" />
          <polygon points="10,-12 17,-34 24,-12" fill="#0284c7" />
          <rect x="-12" y="-4" width="24" height="32" fill="#e0f2fe" />
          <polygon points="-8,-4 0,-38 8,-4" fill="#38bdf8" />
          <path d="M-5 28 V14 A5 5 0 0 1 5 14 V28 Z" fill="#0369a1" />
        </g>
      );

    /* -------------------- NATURE -------------------- */
    case "pine":
    case "snowy-pine":
      return (
        <g>
          <rect x="-3" y="14" width="6" height="14" fill="#5c3a21" />
          <polygon points="0,-32 -16,0 16,0" fill="#165031" />
          <polygon points="0,-16 -20,10 20,10" fill="#1b5e3a" />
          <polygon points="0,0 -22,20 22,20" fill="#124228" />
          {id === "pine" && (
            <path d="M-9 -12 H9 M-14 2 H14 M-18 14 H18" stroke="#dc2626" strokeWidth="1.6" opacity="0.9" />
          )}
          {id === "snowy-pine" && (
            <>
              <path d="M0 -33 L-8 -16 H8 Z" fill="#f8fbff" />
              <path d="M-17 4 L-6 8 L6 4 L17 4 L15 10 H-15 Z" fill="#f8fbff" opacity="0.92" />
            </>
          )}
        </g>
      );
    case "holly-bush":
      return (
        <g>
          <ellipse cx="0" cy="18" rx="24" ry="12" fill="#165031" />
          <path d="M-20 11 Q0 1 20 11 Q0 15 -20 11 Z" fill="#f8fbff" />
          <circle cx="-8" cy="18" r="2.6" fill="#dc2626" />
          <circle cx="7" cy="17" r="2.6" fill="#dc2626" />
        </g>
      );
    case "mushrooms":
      return (
        <g>
          <rect x="-14" y="8" width="6" height="16" rx="2" fill="#f5ede0" />
          <path d="M-22 10 A11 10 0 0 1 0 10 Z" fill="#b91c1c" />
          <circle cx="-14" cy="4" r="1.8" fill="#ffffff" />
          <circle cx="-7" cy="6" r="1.5" fill="#ffffff" />
          <rect x="7" y="13" width="5" height="11" rx="2" fill="#f5ede0" />
          <path d="M1 14 A8.5 7.5 0 0 1 18 14 Z" fill="#dc2626" />
          <circle cx="7" cy="9" r="1.4" fill="#ffffff" />
          <circle cx="13" cy="11" r="1.2" fill="#ffffff" />
        </g>
      );
    case "frozen-pond":
      return (
        <g>
          <ellipse cx="0" cy="14" rx="34" ry="11" fill="#f0f7fc" stroke="#cbd5e1" strokeWidth="1" />
          <ellipse cx="0" cy="14" rx="29" ry="8" fill="#a8d5ee" />
          <path d="M-16 12 H-2 M6 16 H20" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case "snowy-hill":
      return (
        <path d="M-34 24 Q0 -12 34 24 Z" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
      );
    case "little-bridge":
      return (
        <g>
          <path d="M-32 22 Q0 -8 32 22" fill="none" stroke="#6d432c" strokeWidth="6" strokeLinecap="round" />
          <path d="M-32 16 Q0 -14 32 16" fill="none" stroke="#f8fbff" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="-18" y1="10" x2="-18" y2="22" stroke="#5c3421" strokeWidth="2.5" />
          <line x1="18" y1="10" x2="18" y2="22" stroke="#5c3421" strokeWidth="2.5" />
        </g>
      );
    case "winter-roses":
      return (
        <g>
          <path d="M-12 24 V6 M0 24 V-2 M12 24 V8" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="-12" cy="5" r="5" fill="#b91c1c" />
          <circle cx="0" cy="-3" r="6" fill="#fffdf8" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="0" cy="-3" r="2.2" fill="#e11d48" />
          <circle cx="12" cy="7" r="4.8" fill="#b91c1c" />
        </g>
      );
    case "rocks":
      return (
        <g>
          <polygon points="-28,24 -18,4 2,2 14,24" fill="#64748b" />
          <polygon points="-2,24 10,8 26,12 30,24" fill="#475569" />
          <path d="M-20 8 L-10 2 L2 4 L-4 10 Z" fill="#f8fbff" />
          <path d="M8 10 L18 8 L24 13 L12 14 Z" fill="#f8fbff" />
        </g>
      );
    case "golden-pine":
      return (
        <g>
          <rect x="-3" y="14" width="6" height="14" fill="#78350f" />
          <polygon points="0,-32 -16,0 16,0" fill="#d4a043" />
          <polygon points="0,-16 -20,10 20,10" fill="#e5b962" />
          <polygon points="0,0 -22,20 22,20" fill="#c79234" />
        </g>
      );

    /* -------------------- CHARACTERS -------------------- */
    case "snowman":
      return (
        <g>
          <circle cx="0" cy="16" r="12" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="0" cy="1" r="9" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="0" cy="-11" r="7" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="-2.4" cy="-12.5" r="1.1" fill="#0f172a" />
          <circle cx="2.4" cy="-12.5" r="1.1" fill="#0f172a" />
          <circle cx="0" cy="1" r="1.2" fill="#0f172a" />
          <circle cx="0" cy="6" r="1.2" fill="#0f172a" />
          <rect x="-7" y="-5" width="14" height="3.5" rx="1.5" fill="#dc2626" />
          <polygon points="0,-11 8,-9.5 0,-8" fill="#f97316" />
          <rect x="-9" y="-18" width="18" height="3" rx="1" fill="#0f172a" />
          <rect x="-6" y="-28" width="12" height="11" fill="#0f172a" />
        </g>
      );
    case "reindeer":
    case "golden-reindeer": {
      const coat = id === "golden-reindeer" ? "#d4a043" : "#8d5b34";
      const leg = id === "golden-reindeer" ? "#a67827" : "#734829";
      return (
        <g>
          <rect x="-10" y="10" width="4" height="18" fill={leg} />
          <rect x="6" y="10" width="4" height="18" fill={leg} />
          <ellipse cx="0" cy="6" rx="14" ry="8.5" fill={coat} />
          <circle cx="13" cy="-5" r="7" fill={coat} />
          <path d="M11 -11 L8 -22 M15 -11 L19 -22" stroke="#4a2e1a" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="20" cy="-5" r="2.6" fill={id === "golden-reindeer" ? "#fde047" : "#dc2626"} />
        </g>
      );
    }
    case "penguin":
      return (
        <g>
          <ellipse cx="0" cy="10" rx="11" ry="15" fill="#0f172a" />
          <ellipse cx="0" cy="12" rx="7" ry="11" fill="#f8fbff" />
          <polygon points="-3,0 3,0 0,5" fill="#f97316" />
          <rect x="-8" y="-1" width="16" height="3.5" fill="#dc2626" />
        </g>
      );
    case "polar-bear":
      return (
        <g>
          <rect x="-12" y="12" width="6" height="15" rx="2" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="6" y="12" width="6" height="15" rx="2" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <ellipse cx="0" cy="8" rx="16" ry="11" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="14" cy="-1" r="8" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="18" cy="-2" r="1.4" fill="#0f172a" />
          <circle cx="21" cy="1" r="2" fill="#0f172a" />
        </g>
      );
    case "elf":
      return (
        <g>
          <path d="M-9 26 L-6 2 H6 L9 26 Z" fill="#15803d" />
          <rect x="-7" y="12" width="14" height="3.5" fill="#0f172a" />
          <rect x="-2" y="11" width="4" height="5.5" fill="#fde047" />
          <circle cx="0" cy="-6" r="7.5" fill="#f3cfb2" />
          <path d="M-8 -11 Q0 -30 12 -18 Z" fill="#15803d" />
          <rect x="-9" y="-13" width="18" height="4" rx="2" fill="#dc2626" />
          <circle cx="12" cy="-18" r="2.8" fill="#fde047" />
        </g>
      );
    case "santa":
      return (
        <g>
          <path d="M-12 26 L-9 0 H9 L12 26 Z" fill="#b91c1c" />
          <rect x="-10" y="12" width="20" height="4" fill="#0f172a" />
          <circle cx="0" cy="-8" r="8" fill="#f3cfb2" />
          <path d="M-8 -5 Q0 8 8 -5 Z" fill="#f8fbff" />
          <path d="M-8 -12 Q0 -30 12 -18 Z" fill="#b91c1c" />
          <rect x="-9" y="-14" width="18" height="4" rx="2" fill="#f8fbff" />
        </g>
      );
    case "cat":
      return (
        <g>
          <path d="M10 18 Q24 8 18 -4" stroke="#1e293b" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="0" cy="14" rx="10" ry="12" fill="#1e293b" />
          <circle cx="0" cy="-2" r="8" fill="#1e293b" />
          <polygon points="-7,-6 -8,-16 -1,-9" fill="#1e293b" />
          <polygon points="7,-6 8,-16 1,-9" fill="#1e293b" />
          <circle cx="-3" cy="-2" r="1.4" fill="#fde047" />
          <circle cx="3" cy="-2" r="1.4" fill="#fde047" />
        </g>
      );
    case "rabbit":
      return (
        <g>
          <ellipse cx="-4" cy="-17" rx="3.2" ry="10" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <ellipse cx="4" cy="-17" rx="3.2" ry="10" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <ellipse cx="0" cy="12" rx="10" ry="12" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="0" cy="-2" r="7.5" fill="#f8fbff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx="-2.5" cy="-3" r="1.2" fill="#0f172a" />
          <circle cx="2.5" cy="-3" r="1.2" fill="#0f172a" />
          <circle cx="0" cy="0" r="1.4" fill="#f43f5e" />
        </g>
      );
    case "little-person":
      return (
        <g>
          <rect x="-4" y="16" width="3.5" height="11" fill="#1e293b" />
          <rect x="1" y="16" width="3.5" height="11" fill="#1e293b" />
          <path d="M-9 18 L-6 -2 H6 L9 18 Z" fill="#b91c1c" />
          <rect x="-7" y="-2" width="14" height="4" fill="#fde047" />
          <circle cx="0" cy="-10" r="7" fill="#f3cfb2" />
          <path d="M-7 -12 A7 7 0 0 1 7 -12 Z" fill="#dc2626" />
          <circle cx="0" cy="-20" r="2.8" fill="#f8fbff" />
        </g>
      );
    case "nutcracker":
      return (
        <g>
          <rect x="-6" y="14" width="4" height="13" fill="#0f172a" />
          <rect x="2" y="14" width="4" height="13" fill="#0f172a" />
          <rect x="-9" y="-2" width="18" height="17" fill="#b91c1c" />
          <rect x="-9" y="6" width="18" height="3" fill="#0f172a" />
          <circle cx="0" cy="-9" r="6.5" fill="#f3cfb2" />
          <rect x="-7" y="-28" width="14" height="15" rx="2" fill="#0f172a" />
          <rect x="-8" y="-15" width="16" height="3" fill="#eab308" />
        </g>
      );
    case "gingerbread-man":
      return (
        <g>
          <path d="M-14 0 L14 0 M0 -4 V16 M-7 26 L0 14 L7 26" stroke="#9a5c32" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="0" cy="-10" r="8.5" fill="#9a5c32" />
          <circle cx="-3" cy="-11" r="1.3" fill="#ffffff" />
          <circle cx="3" cy="-11" r="1.3" fill="#ffffff" />
          <circle cx="0" cy="4" r="2" fill="#dc2626" />
          <circle cx="0" cy="10" r="2" fill="#16a34a" />
        </g>
      );
    case "teddy-bear":
      return (
        <g>
          <circle cx="-7" cy="-16" r="4" fill="#9c6b43" />
          <circle cx="7" cy="-16" r="4" fill="#9c6b43" />
          <ellipse cx="0" cy="12" rx="12" ry="13" fill="#9c6b43" />
          <circle cx="0" cy="-7" r="9" fill="#9c6b43" />
          <ellipse cx="0" cy="-5" rx="4.5" ry="3.5" fill="#d4b08c" />
          <circle cx="0" cy="-6" r="1.6" fill="#0f172a" />
          <circle cx="-3" cy="-9" r="1.2" fill="#0f172a" />
          <circle cx="3" cy="-9" r="1.2" fill="#0f172a" />
        </g>
      );

    /* -------------------- DECORATIONS -------------------- */
    case "lantern":
      return (
        <g>
          <path d="M-6 -14 Q0 -22 6 -14" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <rect x="-9" y="-12" width="18" height="26" rx="3" fill="#1e293b" />
          <rect x="-5.5" y="-7" width="11" height="16" rx="1.5" fill="#fef08a" />
        </g>
      );
    case "lamp":
      return (
        <g>
          <circle cx="0" cy="-16" r="14" fill="#fde047" opacity="0.26" />
          <rect x="-2" y="-10" width="4" height="38" fill="#1e293b" />
          <polygon points="-7,-10 -5,-22 5,-22 7,-10" fill="#fef08a" stroke="#1e293b" strokeWidth="1.8" />
        </g>
      );
    case "bench":
      return (
        <g>
          <rect x="-18" y="6" width="36" height="8" rx="1.5" fill="#8f5a30" />
          <rect x="-15" y="14" width="3" height="14" fill="#1e293b" />
          <rect x="12" y="14" width="3" height="14" fill="#1e293b" />
        </g>
      );
    case "wreath":
      return (
        <g>
          <circle cx="0" cy="2" r="16" fill="none" stroke="#166534" strokeWidth="8" />
          <circle cx="0" cy="-14" r="4" fill="#dc2626" />
          <circle cx="-12" cy="8" r="2.2" fill="#dc2626" />
          <circle cx="12" cy="8" r="2.2" fill="#dc2626" />
        </g>
      );
    case "giant-ornament":
      return (
        <g>
          <rect x="-5" y="-22" width="10" height="7" rx="1.5" fill="#e8b86d" />
          <circle cx="0" cy="4" r="20" fill="#b91c1c" />
          <path d="M-19 2 H19" stroke="#f8fbff" strokeWidth="4" />
          <circle cx="-7" cy="-4" r="4" fill="#ffffff" opacity="0.32" />
        </g>
      );
    case "north-star":
      return (
        <polygon points="0,-24 6,-7 23,-7 9,4 14,22 0,11 -14,22 -9,4 -23,-7 -6,-7" fill="#fde047" />
      );
    case "snowflake-deco":
      return (
        <g stroke="#e0f2fe" strokeWidth="3.2" strokeLinecap="round">
          <line x1="0" y1="-20" x2="0" y2="20" />
          <line x1="-17" y1="-10" x2="17" y2="10" />
          <line x1="17" y1="-10" x2="-17" y2="10" />
        </g>
      );
    case "signpost":
      return (
        <g>
          <rect x="-2.5" y="-8" width="5" height="36" fill="#5c3a21" />
          <rect x="-22" y="-18" width="44" height="16" rx="2" fill="#7c4a28" stroke="#e8b86d" strokeWidth="1.5" />
          <text x="0" y="-7" textAnchor="middle" fill="#fffbf4" fontSize="8" fontFamily="Cormorant Garamond, Georgia, serif">
            Welcome
          </text>
        </g>
      );
    case "photo-frame":
      return (
        <g>
          <rect x="-22" y="-18" width="44" height="36" rx="3" fill="#fffdf8" stroke="#c7b296" strokeWidth="4" />
          <rect x="-16" y="-12" width="32" height="24" fill="#e2e8f0" />
          <text x="0" y="3" textAnchor="middle" fill="#475569" fontSize="8.5" fontFamily="Cormorant Garamond, Georgia, serif">
            photo
          </text>
        </g>
      );
    case "sleigh":
      return (
        <g>
          <path d="M-22 24 H18 Q26 24 26 14" fill="none" stroke="#e8b86d" strokeWidth="3.5" />
          <path d="M-20 0 Q-20 18 0 18 H18 L20 2 H8 L4 8 H-12 Q-16 8 -16 0 Z" fill="#991b1b" />
          <rect x="-10" y="-4" width="10" height="10" fill="#166534" />
        </g>
      );

    /* -------------------- ATTRACTIONS -------------------- */
    case "carousel":
      return (
        <g>
          <rect x="-20" y="2" width="40" height="26" fill="#f8fafc" />
          <polygon points="-24,2 0,-22 24,2" fill="#dc2626" />
          <rect x="-4" y="10" width="8" height="18" fill="#e8b86d" />
        </g>
      );
    case "moving-train":
      return (
        <g>
          <ellipse cx="0" cy="14" rx="30" ry="9" fill="none" stroke="#78350f" strokeWidth="2.5" strokeDasharray="4 3" />
          <rect x="-14" y="4" width="18" height="10" rx="2" fill="#b91c1c" />
          <rect x="4" y="6" width="12" height="8" rx="1.5" fill="#15803d" />
          <circle cx="-10" cy="15" r="2.8" fill="#0f172a" />
          <circle cx="0" cy="15" r="2.8" fill="#0f172a" />
        </g>
      );
    case "ice-rink":
      return (
        <g>
          <ellipse cx="0" cy="14" rx="32" ry="11" fill="#f0f7fc" stroke="#cbd5e1" strokeWidth="1" />
          <ellipse cx="0" cy="14" rx="26" ry="8" fill="#a8d5ee" />
          <circle cx="0" cy="-2" r="3.5" fill="#f3cfb2" />
          <rect x="-4" y="1" width="8" height="10" fill="#dc2626" />
        </g>
      );
    case "ferris-wheel":
      return (
        <g>
          <line x1="0" y1="-6" x2="-16" y2="28" stroke="#991b1b" strokeWidth="2.5" />
          <line x1="0" y1="-6" x2="16" y2="28" stroke="#991b1b" strokeWidth="2.5" />
          <circle cx="0" cy="-6" r="22" fill="none" stroke="#991b1b" strokeWidth="3" />
          {[0, 60, 120].map((a) => (
            <line key={a} x1="0" y1="-28" x2="0" y2="16" stroke="#e8b86d" strokeWidth="1.5" transform={`rotate(${a} 0 -6)`} />
          ))}
        </g>
      );
    case "hot-cocoa-stall":
      return (
        <g>
          <rect x="-22" y="-2" width="44" height="30" fill="#5c3421" />
          <rect x="-24" y="-10" width="48" height="9" fill="#991b1b" />
          <rect x="-12" y="8" width="24" height="10" fill="#fde08d" />
          <text x="0" y="-3" textAnchor="middle" fill="#fffdf8" fontSize="6.5" fontFamily="Cormorant Garamond, Georgia, serif">
            COCOA
          </text>
        </g>
      );
    case "lit-tree":
      return (
        <g>
          <rect x="-3.5" y="14" width="7" height="14" fill="#5c3a21" />
          <polygon points="0,-32 -17,2 17,2" fill="#154c2e" />
          <polygon points="0,-14 -21,14 21,14" fill="#195937" />
          <polygon points="0,2 -23,22 23,22" fill="#123f26" />
          <circle cx="0" cy="-34" r="4" fill="#fde047" />
          {[[-5, -14, "#fb7185"], [6, -6, "#fde047"], [-9, 4, "#38bdf8"], [5, 10, "#fb7185"], [-2, 16, "#fde047"], [12, 18, "#38bdf8"]].map(([x, y, c], i) => (
            <circle key={i} cx={Number(x)} cy={Number(y)} r="2.4" fill={String(c)} />
          ))}
        </g>
      );
    case "market-stall":
      return (
        <g>
          <rect x="-22" y="2" width="44" height="26" fill="#6d432c" />
          <rect x="-24" y="-6" width="48" height="9" fill="#14532d" />
          {[-18, -6, 6, 18].map((sx) => (
            <rect key={sx} x={sx - 2} y="-6" width="4" height="9" fill="#f8fbff" />
          ))}
          <rect x="-13" y="8" width="26" height="11" fill="#fde08d" />
        </g>
      );

    /* -------------------- MAGIC -------------------- */
    case "floating-stars":
      return (
        <g fill="#fde047">
          <polygon points="-10,-16 -7,-8 1,-8 -5,-3 -3,5 -10,0 -17,5 -15,-3 -21,-8 -13,-8" />
          <polygon points="10,-2 12,3 17,3 13,6 14,11 10,8 6,11 7,6 3,3 8,3" />
          <circle cx="-4" cy="14" r="2.5" />
        </g>
      );
    case "crystal":
      return (
        <g>
          <polygon points="0,-28 9,-4 0,24 -9,-4" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="1.5" />
          <polygon points="-12,-10 -5,6 -12,24 -19,6" fill="#38bdf8" opacity="0.88" />
          <polygon points="12,-12 19,6 12,24 5,6" fill="#bae6fd" opacity="0.9" />
        </g>
      );
    case "magic-portal":
      return (
        <g>
          <ellipse cx="0" cy="4" rx="18" ry="23" fill="#064e3b" stroke="#e8b86d" strokeWidth="3.5" />
          <ellipse cx="0" cy="4" rx="12" ry="17" fill="#0d9488" opacity="0.7" />
          <ellipse cx="0" cy="4" rx="6" ry="10" fill="#5eead4" opacity="0.65" />
        </g>
      );
    case "shooting-star":
      return (
        <g>
          <line x1="-26" y1="12" x2="10" y2="-8" stroke="#fef08a" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <polygon points="12,-20 15,-12 23,-12 16,-7 19,1 12,-4 5,1 8,-7 1,-12 9,-12" fill="#fde047" />
        </g>
      );
    case "crescent":
      return (
        <g>
          <circle cx="0" cy="2" r="20" fill="#fef3c7" />
          <circle cx="-7" cy="-4" r="4" fill="#e5d6a6" opacity="0.6" />
          <circle cx="8" cy="8" r="3" fill="#e5d6a6" opacity="0.55" />
        </g>
      );
    case "magic-sparkle":
      return (
        <g fill="#fde047">
          <path d="M-12 -14 L-10 -6 L-2 -4 L-10 -2 L-12 6 L-14 -2 L-22 -4 L-14 -6 Z" />
          <path d="M10 -4 L11.5 2 L17.5 3.5 L11.5 5 L10 11 L8.5 5 L2.5 3.5 L8.5 2 Z" />
          <circle cx="-2" cy="14" r="2.2" />
        </g>
      );

    default:
      return <circle cx="0" cy="4" r="10" fill="#e8b86d" />;
  }
}

export function GlobeDecorationPreview({ kind }: { kind: string }) {
  return (
    <svg viewBox="-36 -38 72 72" className="h-12 w-12" aria-hidden="true">
      <GlobeDecorationGlyph kind={kind} />
    </svg>
  );
}
