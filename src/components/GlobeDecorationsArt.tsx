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
  // Buildings (matching exact 9 in screenshot!)
  { id: "snowy-cottage", label: "Snowy cottage", category: "buildings", defaultScale: 1.05 },
  { id: "gingerbread-house", label: "Gingerbread house", category: "buildings", defaultScale: 1.02 },
  { id: "tiny-cafe", label: "Tiny café", category: "buildings", defaultScale: 1.0 },
  { id: "christmas-shop", label: "Christmas shop", category: "buildings", defaultScale: 1.05 },
  { id: "little-church", label: "Little church", category: "buildings", defaultScale: 1.15 },
  { id: "toy-workshop", label: "Toy workshop", category: "buildings", defaultScale: 1.06 },
  { id: "snowy-castle", label: "Snowy castle", category: "buildings", defaultScale: 1.15 },
  { id: "post-office", label: "Little post office", category: "buildings", defaultScale: 1.02 },
  { id: "crystal-castle", label: "Crystal castle", category: "buildings", defaultScale: 1.18 },

  // Nature
  { id: "pine", label: "Pine tree", category: "nature", defaultScale: 0.96 },
  { id: "snowy-pine", label: "Snowy pine", category: "nature", defaultScale: 0.98 },
  { id: "lit-tree", label: "Lit-up tree", category: "nature", defaultScale: 1.08 },
  { id: "holly-bush", label: "Holly bush", category: "nature", defaultScale: 0.8 },
  { id: "bare-tree", label: "Winter tree", category: "nature", defaultScale: 0.95 },
  { id: "frozen-pond", label: "Frozen pond", category: "nature", defaultScale: 1.12 },

  // Characters
  { id: "snowman", label: "Snowman", category: "characters", defaultScale: 0.9 },
  { id: "santa", label: "Santa Claus", category: "characters", defaultScale: 0.9 },
  { id: "reindeer", label: "Reindeer", category: "characters", defaultScale: 0.9 },
  { id: "penguin", label: "Penguin", category: "characters", defaultScale: 0.78 },
  { id: "skater", label: "Ice skater", category: "characters", defaultScale: 0.82 },
  { id: "polar-bear", label: "Polar bear", category: "characters", defaultScale: 0.9 },

  // Decorations
  { id: "lamp", label: "Lamppost", category: "decorations", defaultScale: 0.92 },
  { id: "gift", label: "Wrapped gift", category: "decorations", defaultScale: 0.78 },
  { id: "bench", label: "Park bench", category: "decorations", defaultScale: 0.85 },
  { id: "candy-cane", label: "Candy cane", category: "decorations", defaultScale: 0.85 },
  { id: "signpost", label: "Signpost", category: "decorations", defaultScale: 0.88 },
  { id: "sleigh", label: "Red sleigh", category: "decorations", defaultScale: 0.98 },

  // Attractions
  { id: "ferris-wheel", label: "Ferris wheel", category: "attractions", defaultScale: 1.25 },
  { id: "carousel", label: "Carousel tent", category: "attractions", defaultScale: 1.15 },
  { id: "igloo", label: "Igloo", category: "attractions", defaultScale: 0.98 },
  { id: "market-stall", label: "Market stall", category: "attractions", defaultScale: 0.95 },
  { id: "wishing-well", label: "Wishing well", category: "attractions", defaultScale: 0.9 },

  // Magic
  { id: "north-star", label: "North star", category: "magic", defaultScale: 0.95 },
  { id: "crystal", label: "Ice crystal", category: "magic", defaultScale: 0.88 },
  { id: "crescent", label: "Moon", category: "magic", defaultScale: 0.92 },
  { id: "magic-sparkle", label: "Starlight", category: "magic", defaultScale: 0.85 },
  { id: "shooting-star", label: "Shooting star", category: "magic", defaultScale: 1.0 },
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
  // Map legacy kinds from older saves/presets cleanly
  const id =
    kind === "cabin"
      ? "snowy-cottage"
      : kind === "house-red"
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
          {id === "snowy-pine" && (
            <>
              <path d="M0 -33 L-8 -16 H8 Z" fill="#f8fbff" />
              <path d="M-17 4 L-6 8 L6 4 L17 4 L15 10 H-15 Z" fill="#f8fbff" opacity="0.92" />
            </>
          )}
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
    case "holly-bush":
      return (
        <g>
          <ellipse cx="0" cy="18" rx="22" ry="11" fill="#165031" />
          <path d="M-18 11 Q0 2 18 11 Q0 15 -18 11 Z" fill="#f8fbff" />
          <circle cx="-7" cy="18" r="2.6" fill="#dc2626" />
          <circle cx="6" cy="17" r="2.6" fill="#dc2626" />
        </g>
      );
    case "bare-tree":
      return (
        <g stroke="#5c4030" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M0 28 V-18" />
          <path d="M0 2 L-16 -12 M0 -4 L16 -18 M0 -10 L-10 -28 M0 -12 L10 -30" strokeWidth="2.4" />
        </g>
      );
    case "frozen-pond":
      return (
        <g>
          <ellipse cx="0" cy="14" rx="34" ry="11" fill="#f0f7fc" />
          <ellipse cx="0" cy="14" rx="29" ry="8" fill="#a8d5ee" />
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
    case "reindeer":
      return (
        <g>
          <rect x="-10" y="10" width="4" height="18" fill="#734829" />
          <rect x="6" y="10" width="4" height="18" fill="#734829" />
          <ellipse cx="0" cy="6" rx="14" ry="8.5" fill="#8d5b34" />
          <circle cx="13" cy="-5" r="7" fill="#8d5b34" />
          <path d="M11 -11 L8 -22 M15 -11 L19 -22" stroke="#4a2e1a" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="20" cy="-5" r="2.6" fill="#dc2626" />
        </g>
      );
    case "penguin":
      return (
        <g>
          <ellipse cx="0" cy="10" rx="11" ry="15" fill="#0f172a" />
          <ellipse cx="0" cy="12" rx="7" ry="11" fill="#f8fbff" />
          <polygon points="-3,0 3,0 0,5" fill="#f97316" />
          <rect x="-8" y="-1" width="16" height="3.5" fill="#dc2626" />
        </g>
      );
    case "skater":
      return (
        <g>
          <rect x="-4" y="14" width="3.5" height="12" fill="#1e293b" />
          <rect x="1" y="14" width="3.5" height="12" fill="#1e293b" />
          <path d="M-9 16 L-5 -2 H5 L9 16 Z" fill="#dc2626" />
          <circle cx="0" cy="-10" r="7" fill="#f3cfb2" />
          <path d="M-7 -12 A7 7 0 0 1 7 -12 Z" fill="#e58fb0" />
        </g>
      );
    case "polar-bear":
      return (
        <g>
          <rect x="-12" y="12" width="6" height="15" rx="2" fill="#f8fbff" />
          <rect x="6" y="12" width="6" height="15" rx="2" fill="#f8fbff" />
          <ellipse cx="0" cy="8" rx="16" ry="11" fill="#f8fbff" />
          <circle cx="14" cy="-1" r="8" fill="#f8fbff" />
          <circle cx="18" cy="-2" r="1.4" fill="#0f172a" />
          <circle cx="21" cy="1" r="2" fill="#0f172a" />
        </g>
      );

    /* -------------------- DECORATIONS -------------------- */
    case "lamp":
      return (
        <g>
          <circle cx="0" cy="-16" r="14" fill="#fde047" opacity="0.26" />
          <rect x="-2" y="-10" width="4" height="38" fill="#1e293b" />
          <polygon points="-7,-10 -5,-22 5,-22 7,-10" fill="#fef08a" stroke="#1e293b" strokeWidth="1.8" />
        </g>
      );
    case "gift":
      return (
        <g>
          <rect x="-12" y="2" width="24" height="24" rx="2" fill="#b91c1c" />
          <rect x="-2.5" y="2" width="5" height="24" fill="#fde047" />
          <rect x="-12" y="11" width="24" height="5" fill="#fde047" />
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
    case "candy-cane":
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M-2 26 V-12 A7 7 0 0 1 12 -12" stroke="#f8fbff" strokeWidth="6" />
          <path d="M-2 26 V-12 A7 7 0 0 1 12 -12" stroke="#dc2626" strokeWidth="6" strokeDasharray="5 5" />
        </g>
      );
    case "signpost":
      return (
        <g>
          <rect x="-2" y="-20" width="4" height="48" fill="#5c3a21" />
          <polygon points="-16,-16 14,-16 20,-10 14,-4 -16,-4" fill="#991b1b" />
        </g>
      );
    case "sleigh":
      return (
        <g>
          <path d="M-22 24 H18 Q26 24 26 14" fill="none" stroke="#e8b86d" strokeWidth="3.5" />
          <path d="M-20 0 Q-20 18 0 18 H18 L20 2 H8 L4 8 H-12 Q-16 8 -16 0 Z" fill="#991b1b" />
        </g>
      );

    /* -------------------- ATTRACTIONS -------------------- */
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
    case "carousel":
      return (
        <g>
          <rect x="-20" y="2" width="40" height="26" fill="#f8fafc" />
          <polygon points="-24,2 0,-22 24,2" fill="#dc2626" />
          <rect x="-4" y="10" width="8" height="18" fill="#e8b86d" />
        </g>
      );
    case "igloo":
      return (
        <g>
          <path d="M-24 26 A24 20 0 0 1 24 26 Z" fill="#f8fbff" />
          <path d="M-8 26 A8 9 0 0 1 8 26 Z" fill="#64748b" />
        </g>
      );
    case "market-stall":
      return (
        <g>
          <rect x="-20" y="4" width="40" height="24" fill="#6d432c" />
          <rect x="-22" y="-4" width="44" height="8" fill="#991b1b" />
          <rect x="-12" y="10" width="24" height="10" fill="#fde08d" />
        </g>
      );
    case "wishing-well":
      return (
        <g>
          <rect x="-14" y="10" width="28" height="18" fill="#94a3b8" />
          <polygon points="-18,-6 0,-22 18,-6" fill="#8b1d1d" />
          <line x1="-11" y1="10" x2="-11" y2="-6" stroke="#5c3422" strokeWidth="2.5" />
          <line x1="11" y1="10" x2="11" y2="-6" stroke="#5c3422" strokeWidth="2.5" />
        </g>
      );

    /* -------------------- MAGIC -------------------- */
    case "north-star":
      return (
        <polygon points="0,-24 5,-6 23,0 5,6 0,24 -5,6 -23,0 -5,-6" fill="#fde047" />
      );
    case "crystal":
      return (
        <polygon points="0,-26 12,-4 0,22 -12,-4" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="2" />
      );
    case "crescent":
      return (
        <path d="M6 -20 A20 20 0 1 0 18 14 A15 15 0 1 1 6 -20 Z" fill="#fef3c7" />
      );
    case "magic-sparkle":
      return (
        <g fill="#fde047">
          <circle cx="-12" cy="-6" r="4" />
          <circle cx="8" cy="-14" r="3" />
          <circle cx="4" cy="10" r="5" />
          <circle cx="-8" cy="14" r="2.5" />
        </g>
      );
    case "shooting-star":
      return (
        <g>
          <line x1="-26" y1="12" x2="10" y2="-8" stroke="#fef08a" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <polygon points="12,-20 15,-12 23,-12 16,-7 19,1 12,-4 5,1 8,-7 1,-12 9,-12" fill="#fde047" />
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
