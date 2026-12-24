import React from "react";

export type BoothTabId =
  | "characters"
  | "hats"
  | "glasses"
  | "noses"
  | "beards"
  | "ears"
  | "earrings"
  | "cheeks"
  | "friends"
  | "snow"
  | "frames"
  | "backdrops";

export const BOOTH_TABS: ReadonlyArray<{ id: BoothTabId; label: string }> = [
  { id: "characters", label: "Christmas Characters" },
  { id: "hats", label: "Hats & Antlers" },
  { id: "glasses", label: "Glasses" },
  { id: "noses", label: "Noses" },
  { id: "beards", label: "Beards" },
  { id: "ears", label: "Ears" },
  { id: "earrings", label: "Earrings" },
  { id: "cheeks", label: "Cheeks & Stickers" },
  { id: "friends", label: "Friends" },
  { id: "snow", label: "Snow & Sparkle" },
  { id: "frames", label: "Frames" },
  { id: "backdrops", label: "Backdrops" },
];

export interface BoothCatalogItem {
  id: string;
  label: string;
}

export const CHARACTER_ITEMS: BoothCatalogItem[] = [
  { id: "elf", label: "Christmas Elf" },
  { id: "bauble", label: "Christmas Bauble" },
  { id: "rudolph", label: "Rudolph" },
  { id: "snowman", label: "Snowman" },
  { id: "santa", label: "Santa Claus" },
  { id: "gingerbread", label: "Gingerbread Person" },
  { id: "angel", label: "Christmas Angel" },
  { id: "penguin", label: "Christmas Penguin" },
];

export const HAT_ITEMS: BoothCatalogItem[] = [
  { id: "santa-red", label: "Santa hat" },
  { id: "santa-green", label: "Green Santa hat" },
  { id: "sparkly-gold", label: "Sparkly hat" },
  { id: "pink-fluffy", label: "Pink fluffy hat" },
  { id: "elf", label: "Elf hat" },
  { id: "antlers", label: "Reindeer antlers" },
  { id: "crown", label: "Snow queen crown" },
  { id: "holly-band", label: "Holly headband" },
  { id: "snowflake-bop", label: "Snowflake boppers" },
];

export const GLASSES_ITEMS: BoothCatalogItem[] = [
  { id: "star", label: "Star glasses" },
  { id: "tree", label: "Tree glasses" },
  { id: "candycane", label: "Candy cane specs" },
  { id: "heart", label: "Heart glasses" },
  { id: "snowflake", label: "Snowflake shades" },
  { id: "aviator", label: "Gold aviators" },
  { id: "pixel", label: "Pixel shades" },
  { id: "holly", label: "Holly specs" },
];

export const NOSE_ITEMS: BoothCatalogItem[] = [
  { id: "rudolph", label: "Rudolph nose" },
  { id: "carrot", label: "Carrot nose" },
  { id: "coal", label: "Coal nose" },
];

export const BEARD_ITEMS: BoothCatalogItem[] = [
  { id: "santa", label: "Santa beard" },
  { id: "moustache", label: "Moustache" },
];

export const EAR_ITEMS: BoothCatalogItem[] = [{ id: "elf", label: "Elf ears" }];

export const EARRING_ITEMS: BoothCatalogItem[] = [
  { id: "baubles", label: "Bauble drops" },
  { id: "stars", label: "Star drops" },
  { id: "canes", label: "Candy canes" },
];

export const CHEEK_ITEMS: BoothCatalogItem[] = [
  { id: "blush", label: "Rosy blush" },
  { id: "stars", label: "Cheek stars" },
  { id: "holly", label: "Holly cheek" },
];

export const FRIEND_ITEMS: BoothCatalogItem[] = [
  { id: "pip", label: "Pip the elf" },
  { id: "snowman", label: "Snowman" },
  { id: "penguin", label: "Penguin" },
];

export const SNOW_ITEMS: BoothCatalogItem[] = [
  { id: "gentle", label: "Gentle snow" },
  { id: "sparkle", label: "Sparkle dust" },
  { id: "blizzard", label: "Blizzard" },
];

export const FRAME_ITEMS: BoothCatalogItem[] = [
  { id: "gold", label: "Gold brass" },
  { id: "candy", label: "Candy stripe" },
  { id: "ice", label: "Ice crystal" },
  { id: "pine", label: "Pine wreath" },
  { id: "none", label: "None" },
];

export const BACKDROP_ITEMS: { id: string; label: string; css: string }[] = [
  { id: "none", label: "Natural", css: "none" },
  { id: "frost", label: "Arctic Frost", css: "contrast(1.08) saturate(0.85) hue-rotate(12deg)" },
  { id: "warm", label: "Warm Hearth", css: "sepia(0.24) saturate(1.22) brightness(1.04)" },
  { id: "mono", label: "Vintage Silver", css: "grayscale(1) contrast(1.15)" },
];

/**
 * Renders SVG inner paths for Hats & Antlers centered at (0,0) sitting on forehead
 */
export function HatSvg({ id, className }: { id: string; className?: string }): React.ReactElement {
  return (
    <svg viewBox="-90 -90 180 110" className={className} aria-hidden="true">
      {(id === "santa-red" || id === "santa-green" || id === "sparkly-gold" || id === "pink-fluffy") && (
        <g>
          <path
            d="M-64 0 Q-50 -70 10 -78 Q60 -78 72 -26 Q56 -38 42 -26 Q42 -12 52 0 Z"
            fill={
              id === "santa-green"
                ? "#14532d"
                : id === "sparkly-gold"
                ? "#d9a441"
                : id === "pink-fluffy"
                ? "#f49ebb"
                : "#b91c1c"
            }
          />
          {id === "sparkly-gold" && (
            <>
              <circle cx="-18" cy="-42" r="3" fill="#fef9c3" />
              <circle cx="14" cy="-54" r="3.5" fill="#fef9c3" />
              <circle cx="32" cy="-34" r="2.5" fill="#fef9c3" />
            </>
          )}
          <rect x="-70" y="-12" width="136" height="22" rx="11" fill="#f8fbff" />
          <circle cx="72" cy="-24" r="14" fill="#f8fbff" />
        </g>
      )}
      {id === "elf" && (
        <g>
          <path d="M-60 0 Q-20 -78 52 -66 Q32 -36 56 0 Z" fill="#15803d" />
          <path d="M-64 -2 L-48 10 L-32 -2 L-16 10 L0 -2 L16 10 L32 -2 L48 10 L62 -2 Z" fill="#dc2626" />
          <circle cx="56" cy="-64" r="10" fill="#fbbf24" />
        </g>
      )}
      {id === "antlers" && (
        <g stroke="#78350f" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-28 12 L-58 -54 M-44 -20 L-76 -26 M-48 -36 L-34 -56" />
          <path d="M28 12 L58 -54 M44 -20 L76 -26 M48 -36 L34 -56" />
        </g>
      )}
      {id === "crown" && (
        <g>
          <polygon points="-56,6 -62,-44 -28,-18 0,-60 28,-18 62,-44 56,6" fill="#eab308" stroke="#fef08a" strokeWidth="3" />
          <circle cx="0" cy="-16" r="6" fill="#38bdf8" />
          <circle cx="-30" cy="-8" r="4.5" fill="#fb7185" />
          <circle cx="30" cy="-8" r="4.5" fill="#fb7185" />
        </g>
      )}
      {id === "holly-band" && (
        <g>
          <path d="M-66 12 Q0 -42 66 12" fill="none" stroke="#991b1b" strokeWidth="7" />
          <path d="M0 -18 Q-22 -30 -26 -10 Q-10 -4 0 -18Z M0 -18 Q22 -30 26 -10 Q10 -4 0 -18Z" fill="#14532d" />
          <circle cx="-4" cy="-16" r="5" fill="#dc2626" />
          <circle cx="5" cy="-15" r="5" fill="#dc2626" />
        </g>
      )}
      {id === "snowflake-bop" && (
        <g>
          <path d="M-60 14 Q0 -34 60 14" fill="none" stroke="#1e293b" strokeWidth="6" />
          <path d="M-26 -8 L-34 -52 M26 -8 L34 -52" stroke="#94a3b8" strokeWidth="3.5" />
          {[-34, 34].map((sx) => (
            <g key={sx} transform={`translate(${sx} -56)`} stroke="#bae6fd" strokeWidth="3.5" strokeLinecap="round">
              <line x1="0" y1="-15" x2="0" y2="15" />
              <line x1="-13" y1="-7.5" x2="13" y2="7.5" />
              <line x1="13" y1="-7.5" x2="-13" y2="7.5" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

export function GlassesSvg({ id, className }: { id: string; className?: string }): React.ReactElement {
  return (
    <svg viewBox="-85 -34 170 68" className={className} aria-hidden="true">
      <line x1="-22" y1="0" x2="22" y2="0" stroke={id === "pixel" ? "#0f172a" : "#e8b86d"} strokeWidth="4" />
      {id === "star" &&
        [-38, 38].map((cx) => (
          <path
            key={cx}
            transform={`translate(${cx} 0)`}
            d="M0 -24 L7 -7 L25 -6 L11 6 L15 24 L0 13 L-15 24 L-11 6 L-25 -6 L-7 -7 Z"
            fill="#fbbf24"
            fillOpacity="0.85"
            stroke="#92400e"
            strokeWidth="2.5"
          />
        ))}
      {id === "tree" &&
        [-38, 38].map((cx) => (
          <g key={cx} transform={`translate(${cx} 2)`}>
            <polygon points="0,-28 -24,18 24,18" fill="#14532d" stroke="#fbbf24" strokeWidth="2.5" />
            <circle cx="0" cy="-28" r="4" fill="#fbbf24" />
          </g>
        ))}
      {id === "candycane" &&
        [-38, 38].map((cx) => (
          <circle
            key={cx}
            cx={cx}
            cy="0"
            r="22"
            fill="rgba(255,255,255,0.22)"
            stroke="#dc2626"
            strokeWidth="6"
            strokeDasharray="7 6"
          />
        ))}
      {id === "heart" &&
        [-38, 38].map((cx) => (
          <path
            key={cx}
            transform={`translate(${cx} 2)`}
            d="M0 18 C-26 2 -26 -20 -9 -20 C-2 -20 0 -11 0 -11 C0 -11 2 -20 9 -20 C26 -20 26 2 0 18Z"
            fill="#e11d48"
            fillOpacity="0.78"
            stroke="#fffbf7"
            strokeWidth="2.5"
          />
        ))}
      {id === "snowflake" &&
        [-38, 38].map((cx) => (
          <g key={cx} transform={`translate(${cx} 0)`}>
            <circle r="22" fill="#0284c7" fillOpacity="0.45" stroke="#e0f2fe" strokeWidth="3.5" />
            <g stroke="#e0f2fe" strokeWidth="2.5">
              <line x1="0" y1="-15" x2="0" y2="15" />
              <line x1="-13" y1="-7" x2="13" y2="7" />
              <line x1="13" y1="-7" x2="-13" y2="7" />
            </g>
          </g>
        ))}
      {id === "aviator" &&
        [-38, 38].map((cx) => (
          <path
            key={cx}
            transform={`translate(${cx} 0)`}
            d="M-24 -14 H24 Q26 20 0 22 Q-26 20 -24 -14 Z"
            fill="#1e293b"
            fillOpacity="0.88"
            stroke="#eab308"
            strokeWidth="3.5"
          />
        ))}
      {id === "pixel" && (
        <g fill="#0f172a">
          <rect x="-72" y="-14" width="60" height="18" />
          <rect x="-64" y="4" width="44" height="10" />
          <rect x="12" y="-14" width="60" height="18" />
          <rect x="20" y="4" width="44" height="10" />
          <rect x="-12" y="-14" width="24" height="8" />
          <rect x="-56" y="-8" width="10" height="5" fill="#ffffff" />
          <rect x="28" y="-8" width="10" height="5" fill="#ffffff" />
        </g>
      )}
      {id === "holly" && (
        <g>
          {[-38, 38].map((cx) => (
            <circle key={cx} cx={cx} cy="0" r="21" fill="none" stroke="#14532d" strokeWidth="5" />
          ))}
          <circle cx="-4" cy="-14" r="4" fill="#dc2626" />
          <circle cx="4" cy="-14" r="4" fill="#dc2626" />
        </g>
      )}
    </svg>
  );
}

export function NoseSvg({ id, className }: { id: string; className?: string }): React.ReactElement {
  return (
    <svg viewBox="-40 -26 80 52" className={className} aria-hidden="true">
      {id === "rudolph" && (
        <>
          <circle r="20" fill="#dc2626" />
          <circle cx="-6" cy="-6" r="5" fill="#fecaca" opacity="0.7" />
        </>
      )}
      {id === "carrot" && (
        <polygon points="-14,-9 38,0 -14,9" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
      )}
      {id === "coal" && (
        <>
          <circle r="18" fill="#1e293b" />
          <circle cx="-5" cy="-5" r="4" fill="#64748b" opacity="0.55" />
        </>
      )}
    </svg>
  );
}

export function BeardSvg({ id, className }: { id: string; className?: string }): React.ReactElement {
  return (
    <svg viewBox="-80 -35 160 120" className={className} aria-hidden="true">
      {id === "santa" ? (
        <g>
          <path
            d="M-66 -20 Q-72 48 -30 74 Q0 92 30 74 Q72 48 66 -20 Q42 -12 22 0 Q0 -14 -22 0 Q-42 -12 -66 -20 Z"
            fill="#f8fbff"
          />
          <path
            d="M-52 -12 Q-26 -30 0 -10 Q26 -30 52 -12 Q30 6 0 -2 Q-30 6 -52 -12 Z"
            fill="#e2e8f0"
          />
        </g>
      ) : (
        <path
          d="M-56 12 Q-32 -16 0 4 Q32 -16 56 12 Q34 24 0 12 Q-34 24 -56 12 Z"
          fill="#f8fbff"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

export function EarSvg({ side, className }: { side: "left" | "right"; className?: string }): React.ReactElement {
  return (
    <svg viewBox="-30 -25 60 50" className={className} aria-hidden="true">
      <path
        d={side === "left" ? "M26 -4 L-24 -20 L18 22 Z" : "M-26 -4 L24 -20 L-18 22 Z"}
        fill="#f3cfb2"
        stroke="#d8ab89"
        strokeWidth="2"
      />
    </svg>
  );
}

export function CharacterOverlaySvg({
  id,
  className,
}: {
  id: string;
  className?: string;
}): React.ReactElement {
  // Centered around face opening (cx=0, cy=0, radius ~ 42) so real camera face fits cleanly inside!
  return (
    <svg viewBox="-110 -125 220 280" className={className} aria-hidden="true">
      {id === "elf" && (
        <g>
          <path d="M-40 42 H40 L52 128 H-52 Z" fill="#15803d" />
          <rect x="-46" y="76" width="92" height="12" fill="#0f172a" />
          <rect x="-10" y="72" width="20" height="20" rx="2" fill="#fbbf24" />
          <path d="M-42 42 L-22 60 L0 44 L22 60 L42 42" fill="#dc2626" />
          <rect x="-24" y="128" width="14" height="22" fill="#dc2626" />
          <rect x="10" y="128" width="14" height="22" fill="#f8fbff" />
          <path d="M-46 -32 Q0 -116 54 -48 Q38 -36 46 -32 Z" fill="#15803d" />
          <rect x="-50" y="-42" width="100" height="16" rx="8" fill="#dc2626" />
          <circle cx="56" cy="-46" r="10" fill="#fbbf24" />
        </g>
      )}
      {id === "bauble" && (
        <g>
          <defs>
            <mask id="baubleFaceCut">
              <rect x="-110" y="-125" width="220" height="280" fill="white" />
              <circle cx="0" cy="0" r="44" fill="black" />
            </mask>
          </defs>
          <rect x="-18" y="-98" width="36" height="20" rx="3" fill="#e8b86d" />
          <circle cx="0" cy="-108" r="9" fill="none" stroke="#e8b86d" strokeWidth="4" />
          <circle cx="0" cy="0" r="82" fill="#b91c1c" mask="url(#baubleFaceCut)" />
          <circle cx="0" cy="0" r="45" fill="none" stroke="#f8fbff" strokeWidth="5" />
          <circle cx="-58" cy="0" r="4" fill="#fef08a" />
          <circle cx="58" cy="0" r="4" fill="#fef08a" />
          <circle cx="0" cy="60" r="4" fill="#fef08a" />
        </g>
      )}
      {id === "rudolph" && (
        <g>
          <path d="M-24 -50 L-54 -108 M-40 -80 L-68 -86 M24 -50 L54 -108 M40 -80 L68 -86" stroke="#78350f" strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="-52" cy="-28" rx="18" ry="10" fill="#7c4728" transform="rotate(-24 -52 -28)" />
          <ellipse cx="52" cy="-28" rx="18" ry="10" fill="#7c4728" transform="rotate(24 52 -28)" />
          <path d="M-38 42 H38 L46 126 H-46 Z" fill="#7c4728" />
          <rect x="-42" y="42" width="84" height="16" rx="6" fill="#dc2626" />
          <circle cx="0" cy="24" r="11" fill="#dc2626" />
        </g>
      )}
      {id === "snowman" && (
        <g>
          <rect x="-34" y="-98" width="68" height="46" rx="4" fill="#0f172a" />
          <rect x="-48" y="-56" width="96" height="12" rx="4" fill="#0f172a" />
          <rect x="-34" y="-66" width="68" height="10" fill="#dc2626" />
          <circle cx="0" cy="90" r="56" fill="#f8fbff" />
          <circle cx="0" cy="74" r="5" fill="#0f172a" />
          <circle cx="0" cy="98" r="5" fill="#0f172a" />
          <rect x="-40" y="38" width="80" height="16" rx="6" fill="#14532d" />
          <rect x="14" y="52" width="18" height="44" rx="4" fill="#14532d" />
        </g>
      )}
      {id === "santa" && (
        <g>
          <path d="M-50 40 H50 L60 132 H-60 Z" fill="#b91c1c" />
          <rect x="-54" y="82" width="108" height="14" fill="#0f172a" />
          <rect x="-12" y="78" width="24" height="22" rx="3" fill="#eab308" />
          <path d="M-48 -36 Q0 -116 56 -54 Z" fill="#b91c1c" />
          <rect x="-52" y="-44" width="104" height="18" rx="9" fill="#f8fbff" />
          <circle cx="58" cy="-52" r="12" fill="#f8fbff" />
          <path d="M-40 34 Q0 76 40 34 Q22 24 0 34 Q-22 24 -40 34Z" fill="#f8fbff" />
        </g>
      )}
      {id === "gingerbread" && (
        <g>
          <path d="M-42 42 L-82 62 M42 42 L82 62" stroke="#9a5c32" strokeWidth="26" strokeLinecap="round" />
          <rect x="-38" y="42" width="76" height="86" rx="20" fill="#9a5c32" />
          <circle cx="0" cy="68" r="6" fill="#dc2626" />
          <circle cx="0" cy="94" r="6" fill="#16a34a" />
          <rect x="-28" y="118" width="22" height="32" rx="10" fill="#9a5c32" />
          <rect x="6" y="118" width="22" height="32" rx="10" fill="#9a5c32" />
          <circle cx="0" cy="-4" r="56" fill="none" stroke="#9a5c32" strokeWidth="18" />
        </g>
      )}
      {id === "angel" && (
        <g>
          <ellipse cx="-58" cy="66" rx="34" ry="18" fill="#f8fbff" transform="rotate(-24 -58 66)" />
          <ellipse cx="58" cy="66" rx="34" ry="18" fill="#f8fbff" transform="rotate(24 58 66)" />
          <path d="M-34 40 H34 L58 136 H-58 Z" fill="#fef3c7" />
          <ellipse cx="0" cy="-64" rx="34" ry="9" fill="none" stroke="#fbbf24" strokeWidth="5" />
        </g>
      )}
      {id === "penguin" && (
        <g>
          <ellipse cx="0" cy="86" rx="54" ry="62" fill="#0f172a" />
          <ellipse cx="0" cy="90" rx="36" ry="48" fill="#f8fbff" />
          <rect x="-38" y="38" width="76" height="14" rx="5" fill="#dc2626" />
          <ellipse cx="-24" cy="144" rx="14" ry="7" fill="#f97316" />
          <ellipse cx="24" cy="144" rx="14" ry="7" fill="#f97316" />
          <circle cx="0" cy="-2" r="52" fill="none" stroke="#0f172a" strokeWidth="16" />
        </g>
      )}
    </svg>
  );
}
