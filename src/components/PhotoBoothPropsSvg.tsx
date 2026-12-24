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
  { id: "baubles", label: "Bauble earrings" },
  { id: "stars", label: "Star earrings" },
  { id: "canes", label: "Candy cane earrings" },
];

export const CHEEK_ITEMS: BoothCatalogItem[] = [
  { id: "blush", label: "Rosy cheeks" },
  { id: "hearts", label: "Heart stickers" },
  { id: "flakes", label: "Snowflake stickers" },
  { id: "holly", label: "Holly stickers" },
];

export const FRIEND_ITEMS: BoothCatalogItem[] = [
  { id: "pip", label: "Pip the elf" },
  { id: "rudolph", label: "Rudolph" },
  { id: "snowman", label: "Snowman" },
  { id: "santa", label: "Santa" },
  { id: "penguin", label: "Penguin" },
];

export const SNOW_ITEMS: BoothCatalogItem[] = [
  { id: "gentle", label: "Falling snow" },
  { id: "sparkle", label: "Sparkles" },
];

export const FRAME_ITEMS: BoothCatalogItem[] = [
  { id: "none", label: "No frame" },
  { id: "holly", label: "Holly frame" },
  { id: "candy", label: "Candy cane frame" },
  { id: "lights", label: "Fairy lights" },
  { id: "merry", label: "Merry Christmas" },
];

export const BACKDROP_ITEMS: { id: string; label: string; css: string }[] = [
  { id: "none", label: "None (my room)", css: "none" },
  { id: "starry", label: "Starry night", css: "contrast(1.06) brightness(0.95)" },
  { id: "fireplace", label: "Cosy fireplace", css: "sepia(0.18) saturate(1.18)" },
  { id: "aurora", label: "Northern lights", css: "contrast(1.08) hue-rotate(8deg)" },
  { id: "forest", label: "Pine forest", css: "contrast(1.06) saturate(0.92)" },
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
  /**
   * Unified face-opening frame centered at (0, 0) with oval clear zone:
   *   rx ≈ 50, ry ≈ 60 (covering hairline at y=-60 to chin at y=+60).
   * In viewBox="-120 -135 240 310", (0,0) sits at X=50%, Y=135/310=43.55%.
   * Hats & halos sit strictly above y=-60; bodies & beards strictly below y=+58.
   */
  return (
    <svg viewBox="-120 -135 240 310" className={className} aria-hidden="true">
      {id === "elf" && (
        <g>
          {/* Body under chin */}
          <path d="M-46 62 H46 L62 158 H-62 Z" fill="#15803d" />
          <rect x="-54" y="102" width="108" height="14" fill="#0f172a" />
          <rect x="-12" y="97" width="24" height="24" rx="3" fill="#fbbf24" />
          <path d="M-48 62 L-24 84 L0 64 L24 84 L48 62" fill="#dc2626" />
          <rect x="-26" y="154" width="16" height="18" fill="#dc2626" />
          <rect x="10" y="154" width="16" height="18" fill="#f8fbff" />
          {/* Elf Ears */}
          <path d="M-50 -4 L-84 -24 L-50 20 Z M50 -4 L84 -24 L50 20 Z" fill="#f3cfb2" />
          {/* Hat perched cleanly above hairline y=-60 */}
          <path d="M-56 -56 Q0 -134 62 -76 Q44 -60 56 -56 Z" fill="#15803d" />
          <rect x="-62" y="-64" width="124" height="18" rx="9" fill="#dc2626" />
          <circle cx="64" cy="-74" r="11" fill="#fbbf24" />
        </g>
      )}
      {id === "bauble" && (
        <g>
          <defs>
            <mask id="baubleFaceCut">
              <rect x="-120" y="-135" width="240" height="310" fill="white" />
              <ellipse cx="0" cy="0" rx="52" ry="60" fill="black" />
            </mask>
          </defs>
          <rect x="-22" y="-114" width="44" height="22" rx="4" fill="#e8b86d" />
          <circle cx="0" cy="-124" r="9" fill="none" stroke="#e8b86d" strokeWidth="4" />
          <circle cx="0" cy="0" r="94" fill="#b91c1c" mask="url(#baubleFaceCut)" />
          <ellipse cx="0" cy="0" rx="53" ry="61" fill="none" stroke="#f8fbff" strokeWidth="5" />
          <circle cx="-72" cy="0" r="4.5" fill="#fef08a" />
          <circle cx="72" cy="0" r="4.5" fill="#fef08a" />
          <circle cx="0" cy="76" r="4.5" fill="#fef08a" />
        </g>
      )}
      {id === "rudolph" && (
        <g>
          {/* Antlers high above hairline */}
          <path d="M-30 -64 L-66 -124 M-48 -94 L-80 -100 M30 -64 L66 -124 M48 -94 L80 -100" stroke="#78350f" strokeWidth="11" strokeLinecap="round" />
          <ellipse cx="-62" cy="-34" rx="22" ry="12" fill="#7c4728" transform="rotate(-24 -62 -34)" />
          <ellipse cx="62" cy="-34" rx="22" ry="12" fill="#7c4728" transform="rotate(24 62 -34)" />
          {/* Reindeer Sweater Body under chin */}
          <path d="M-46 62 H46 L58 158 H-58 Z" fill="#7c4728" />
          <rect x="-50" y="60" width="100" height="18" rx="7" fill="#dc2626" />
          <rect x="20" y="76" width="18" height="38" rx="4" fill="#dc2626" />
          {/* Shiny Nose subtly centered */}
          <circle cx="0" cy="10" r="12" fill="#dc2626" />
          <circle cx="-4" cy="6" r="3.5" fill="#fecaca" opacity="0.7" />
        </g>
      )}
      {id === "snowman" && (
        <g>
          {/* Top Hat perched above hairline */}
          <rect x="-40" y="-124" width="80" height="54" rx="5" fill="#0f172a" />
          <rect x="-40" y="-82" width="80" height="12" fill="#dc2626" />
          <rect x="-58" y="-70" width="116" height="14" rx="5" fill="#0f172a" />
          {/* Scarf & Snowman Torso under chin */}
          <circle cx="0" cy="112" r="58" fill="#f8fbff" />
          <circle cx="0" cy="96" r="6" fill="#0f172a" />
          <circle cx="0" cy="122" r="6" fill="#0f172a" />
          <rect x="-48" y="58" width="96" height="18" rx="7" fill="#14532d" />
          <rect x="18" y="74" width="20" height="48" rx="4" fill="#14532d" />
        </g>
      )}
      {id === "santa" && (
        <g>
          {/* Red Suit Body below beard */}
          <path d="M-56 76 H56 L68 164 H-68 Z" fill="#b91c1c" />
          <rect x="-62" y="114" width="124" height="16" fill="#0f172a" />
          <rect x="-14" y="109" width="28" height="26" rx="3" fill="#eab308" />
          {/* Fluffy White Beard strictly under chin (leaving mouth/eyes/nose clear!) */}
          <path d="M-54 46 Q-58 98 0 112 Q58 98 54 46 Q32 62 0 58 Q-32 62 -54 46 Z" fill="#f8fbff" />
          {/* Santa Hat perched above hairline */}
          <path d="M-58 -58 Q0 -132 68 -74 Q54 -60 58 -56 Z" fill="#b91c1c" />
          <rect x="-62" y="-68" width="124" height="22" rx="11" fill="#f8fbff" />
          <circle cx="70" cy="-72" r="14" fill="#f8fbff" />
        </g>
      )}
      {id === "gingerbread" && (
        <g>
          {/* Wide Open Oval Ring framing entire head cleanly from forehead to chin */}
          <ellipse cx="0" cy="0" rx="58" ry="68" fill="none" stroke="#9a5c32" strokeWidth="18" />
          {/* Arms & Torso strictly under chin */}
          <path d="M-46 68 L-94 94 M46 68 L94 94" stroke="#9a5c32" strokeWidth="26" strokeLinecap="round" />
          <rect x="-42" y="66" width="84" height="76" rx="18" fill="#9a5c32" />
          <circle cx="0" cy="90" r="6.5" fill="#dc2626" />
          <circle cx="0" cy="116" r="6.5" fill="#16a34a" />
          <rect x="-32" y="132" width="24" height="32" rx="11" fill="#9a5c32" />
          <rect x="8" y="132" width="24" height="32" rx="11" fill="#9a5c32" />
        </g>
      )}
      {id === "angel" && (
        <g>
          {/* Halo floating high above head crown */}
          <ellipse cx="0" cy="-94" rx="44" ry="11" fill="none" stroke="#fbbf24" strokeWidth="6" />
          {/* Wings behind shoulders */}
          <ellipse cx="-66" cy="96" rx="42" ry="22" fill="#f8fbff" transform="rotate(-24 -66 96)" />
          <ellipse cx="66" cy="96" rx="42" ry="22" fill="#f8fbff" transform="rotate(24 66 96)" />
          {/* Gown strictly under chin */}
          <path d="M-40 64 H40 L68 164 H-68 Z" fill="#fef3c7" />
        </g>
      )}
      {id === "penguin" && (
        <g>
          {/* Hood Ring framing entire head cleanly */}
          <ellipse cx="0" cy="0" rx="58" ry="66" fill="none" stroke="#0f172a" strokeWidth="18" />
          {/* Body under chin */}
          <ellipse cx="0" cy="114" rx="58" ry="56" fill="#0f172a" />
          <ellipse cx="0" cy="118" rx="38" ry="44" fill="#f8fbff" />
          <rect x="-44" y="60" width="88" height="16" rx="6" fill="#dc2626" />
          <ellipse cx="-26" cy="162" rx="16" ry="8" fill="#f97316" />
          <ellipse cx="26" cy="162" rx="16" ry="8" fill="#f97316" />
        </g>
      )}
    </svg>
  );
}

export function EarringSvg({ id, className }: { id: string; className?: string }): React.ReactElement {
  return (
    <svg viewBox="-20 -6 40 58" className={className} aria-hidden="true">
      <line x1="0" y1="0" x2="0" y2="18" stroke="#e8b86d" strokeWidth="2.5" />
      {id === "baubles" && (
        <>
          <rect x="-4" y="14" width="8" height="5" rx="1" fill="#e8b86d" />
          <circle cx="0" cy="30" r="12" fill="#dc2626" />
          <circle cx="-4" cy="26" r="3" fill="#ffffff" opacity="0.5" />
        </>
      )}
      {id === "stars" && (
        <path
          d="M0 14 L4 25 L16 26 L7 33 L10 45 L0 38 L-10 45 L-7 33 L-16 26 L-4 25 Z"
          fill="#fbbf24"
          stroke="#92400e"
          strokeWidth="1.5"
        />
      )}
      {id === "canes" && (
        <g fill="none" strokeLinecap="round">
          <path d="M-2 46 V18 A7 7 0 0 1 12 18" stroke="#f8fbff" strokeWidth="6" />
          <path d="M-2 46 V18 A7 7 0 0 1 12 18" stroke="#dc2626" strokeWidth="6" strokeDasharray="5 5" />
        </g>
      )}
    </svg>
  );
}

export function CheekSvg({ id, className }: { id: string; className?: string }): React.ReactElement {
  return (
    <svg viewBox="-24 -20 48 40" className={className} aria-hidden="true">
      {id === "blush" && <ellipse cx="0" cy="0" rx="19" ry="12" fill="#f48fb1" opacity="0.62" />}
      {id === "hearts" && (
        <path
          d="M0 12 C-16 2 -16 -12 -6 -12 C-2 -12 0 -7 0 -7 C0 -7 2 -12 6 -12 C16 -12 16 2 0 12Z"
          fill="#e11d48"
        />
      )}
      {id === "flakes" && (
        <g stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round">
          <line x1="0" y1="-15" x2="0" y2="15" />
          <line x1="-13" y1="-7.5" x2="13" y2="7.5" />
          <line x1="13" y1="-7.5" x2="-13" y2="7.5" />
        </g>
      )}
      {id === "holly" && (
        <g>
          <path d="M0 0 Q-14 -10 -18 4 Q-6 10 0 0Z M0 0 Q14 -10 18 4 Q6 10 0 0Z" fill="#14532d" />
          <circle cx="-2.5" cy="1" r="3.5" fill="#dc2626" />
          <circle cx="3" cy="2" r="3.5" fill="#dc2626" />
        </g>
      )}
    </svg>
  );
}

export function FriendSvg({ id, className }: { id: string; className?: string }): React.ReactElement {
  return (
    <svg viewBox="0 0 120 190" className={className} aria-hidden="true">
      {id === "pip" && (
        <g>
          {/* Tall Elf Hat */}
          <path d="M32 68 Q56 6 92 18 Q84 44 92 68 Z" fill="#15803d" />
          <circle cx="94" cy="18" r="7" fill="#fbbf24" />
          <rect x="26" y="64" width="68" height="12" rx="6" fill="#dc2626" />
          {/* Waving arm */}
          <path d="M34 114 L12 82" stroke="#15803d" strokeWidth="14" strokeLinecap="round" />
          <circle cx="10" cy="79" r="7" fill="#f3cfb2" />
          {/* Right arm */}
          <path d="M86 114 L104 148" stroke="#15803d" strokeWidth="14" strokeLinecap="round" />
          <circle cx="105" cy="150" r="7" fill="#f3cfb2" />
          {/* Coat */}
          <path d="M30 108 H90 V188 H30 Z" fill="#15803d" />
          <rect x="30" y="140" width="60" height="10" fill="#b91c1c" />
          <rect x="52" y="136" width="16" height="18" rx="2" fill="#fbbf24" />
          <path d="M30 108 L44 124 L60 108 L76 124 L90 108" fill="#dc2626" />
          {/* Face */}
          <circle cx="60" cy="90" r="24" fill="#f3cfb2" />
          <circle cx="46" cy="96" r="5" fill="#fb7185" opacity="0.55" />
          <circle cx="74" cy="96" r="5" fill="#fb7185" opacity="0.55" />
          <circle cx="51" cy="88" r="2.8" fill="#0f172a" />
          <circle cx="69" cy="88" r="2.8" fill="#0f172a" />
          <path d="M51 99 q9 8 18 0" stroke="#9f1239" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      )}
      {id === "rudolph" && (
        <g>
          <path d="M44 58 L26 16 M35 38 L16 32 M76 58 L94 16 M85 38 L104 32" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="30" cy="70" rx="14" ry="7" fill="#7c4728" transform="rotate(-24 30 70)" />
          <ellipse cx="90" cy="70" rx="14" ry="7" fill="#7c4728" transform="rotate(24 90 70)" />
          <rect x="36" y="114" width="48" height="72" rx="16" fill="#7c4728" />
          <rect x="32" y="112" width="56" height="14" rx="5" fill="#dc2626" />
          <circle cx="60" cy="86" r="26" fill="#7c4728" />
          <ellipse cx="60" cy="94" rx="14" ry="11" fill="#e5c8a6" />
          <circle cx="50" cy="80" r="3" fill="#0f172a" />
          <circle cx="70" cy="80" r="3" fill="#0f172a" />
          <circle cx="60" cy="90" r="6" fill="#dc2626" />
        </g>
      )}
      {id === "snowman" && (
        <g>
          <path d="M36 126 L12 104 M84 126 L108 104" stroke="#5c3422" strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="148" r="34" fill="#f8fbff" />
          <circle cx="60" cy="108" r="26" fill="#f8fbff" />
          <rect x="44" y="118" width="32" height="9" rx="4" fill="#14532d" />
          <circle cx="60" cy="142" r="3.5" fill="#0f172a" />
          <circle cx="60" cy="156" r="3.5" fill="#0f172a" />
          <circle cx="60" cy="74" r="20" fill="#f8fbff" />
          <circle cx="53" cy="70" r="2.8" fill="#0f172a" />
          <circle cx="67" cy="70" r="2.8" fill="#0f172a" />
          <polygon points="60,74 78,78 60,82" fill="#f97316" />
          <rect x="40" y="54" width="40" height="7" rx="2" fill="#0f172a" />
          <rect x="47" y="28" width="26" height="27" rx="2" fill="#0f172a" />
          <rect x="47" y="47" width="26" height="6" fill="#dc2626" />
        </g>
      )}
      {id === "santa" && (
        <g>
          <path d="M26 112 H94 V188 H26 Z" fill="#b91c1c" />
          <rect x="26" y="148" width="68" height="12" fill="#0f172a" />
          <rect x="52" y="144" width="16" height="20" rx="2" fill="#eab308" />
          <path d="M36 92 Q36 138 60 144 Q84 138 84 92 Z" fill="#f8fbff" />
          <circle cx="60" cy="84" r="22" fill="#f3cfb2" />
          <circle cx="52" cy="80" r="2.8" fill="#0f172a" />
          <circle cx="68" cy="80" r="2.8" fill="#0f172a" />
          <path d="M36 68 Q60 22 92 60 Z" fill="#b91c1c" />
          <rect x="34" y="62" width="52" height="12" rx="6" fill="#f8fbff" />
          <circle cx="94" cy="60" r="8" fill="#f8fbff" />
        </g>
      )}
      {id === "penguin" && (
        <g>
          <ellipse cx="60" cy="128" rx="34" ry="44" fill="#0f172a" />
          <ellipse cx="60" cy="134" rx="23" ry="34" fill="#f8fbff" />
          <circle cx="60" cy="78" r="24" fill="#0f172a" />
          <circle cx="52" cy="75" r="5" fill="#ffffff" />
          <circle cx="68" cy="75" r="5" fill="#ffffff" />
          <circle cx="52" cy="75" r="2.4" fill="#0f172a" />
          <circle cx="68" cy="75" r="2.4" fill="#0f172a" />
          <polygon points="54,82 66,82 60,92" fill="#f97316" />
          <rect x="38" y="96" width="44" height="10" rx="4" fill="#dc2626" />
          <path d="M38 62 Q60 36 82 62 Z" fill="#dc2626" />
          <circle cx="60" cy="36" r="6" fill="#f8fbff" />
          <ellipse cx="46" cy="172" rx="10" ry="5" fill="#f97316" />
          <ellipse cx="74" cy="172" rx="10" ry="5" fill="#f97316" />
        </g>
      )}
    </svg>
  );
}

export function FrameOverlaySvg({ id, className }: { id: string; className?: string }): React.ReactElement | null {
  if (!id || id === "none") return null;
  return (
    <svg viewBox="0 0 800 500" className={className} preserveAspectRatio="none" aria-hidden="true">
      {id === "holly" && (
        <g>
          <rect x="0" y="0" width="800" height="500" fill="none" stroke="#14532d" strokeWidth="28" />
          {[
            [28, 28],
            [772, 28],
            [28, 472],
            [772, 472],
          ].map(([cx, cy], idx) => (
            <g key={idx} transform={`translate(${cx} ${cy})`}>
              <circle cx="-10" cy="0" r="14" fill="#166534" />
              <circle cx="10" cy="0" r="14" fill="#166534" />
              <circle cx="0" cy="-6" r="6" fill="#dc2626" />
              <circle cx="-6" cy="4" r="5.5" fill="#dc2626" />
              <circle cx="6" cy="4" r="5.5" fill="#dc2626" />
            </g>
          ))}
        </g>
      )}
      {id === "candy" && (
        <g>
          <defs>
            <pattern id="boothCandyStripe" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
              <rect width="28" height="28" fill="#ffffff" />
              <rect width="14" height="28" fill="#dc2626" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="800" height="500" fill="none" stroke="url(#boothCandyStripe)" strokeWidth="32" />
        </g>
      )}
      {id === "lights" && (
        <g>
          <path d="M0 16 Q200 68 400 22 T800 18" fill="none" stroke="#1e293b" strokeWidth="3" />
          <path d="M0 484 Q200 432 400 478 T800 482" fill="none" stroke="#1e293b" strokeWidth="3" />
          {Array.from({ length: 12 }, (_, i) => {
            const x = 40 + i * 65;
            const col = ["#fb7185", "#fde047", "#38bdf8", "#4ade80"][i % 4];
            const yt = 24 + (i % 2 === 0 ? 18 : 2);
            const yb = 476 - (i % 2 === 0 ? 18 : 2);
            return (
              <g key={i}>
                <circle cx={x} cy={yt} r="14" fill={col} opacity="0.28" />
                <circle cx={x} cy={yt} r="6.5" fill={col} />
                <circle cx={x} cy={yb} r="14" fill={col} opacity="0.28" />
                <circle cx={x} cy={yb} r="6.5" fill={col} />
              </g>
            );
          })}
        </g>
      )}
      {id === "merry" && (
        <g>
          <rect x="0" y="0" width="800" height="500" fill="none" stroke="#f8fbff" strokeWidth="36" />
          <rect x="0" y="426" width="800" height="74" fill="#f8fbff" />
          <text
            x="400"
            y="474"
            textAnchor="middle"
            fill="#991b1b"
            fontSize="38"
            fontStyle="italic"
            fontFamily="Cormorant Garamond, Georgia, serif"
          >
            Merry Christmas
          </text>
        </g>
      )}
    </svg>
  );
}

export function BackdropSceneSvg({ id, className }: { id: string; className?: string }): React.ReactElement | null {
  if (!id || id === "none") return null;
  return (
    <svg viewBox="0 0 800 500" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {id === "starry" && (
        <g>
          <rect width="800" height="500" fill="#0d1e3a" />
          <circle cx="630" cy="105" r="46" fill="#fef3c7" opacity="0.92" />
          {[[120, 80], [260, 120], [420, 65], [540, 150], [720, 75], [85, 190]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 3 : 2} fill="#fff7dc" />
          ))}
          <path d="M0 390 Q400 345 800 390 L800 500 L0 500Z" fill="#eef6fc" />
        </g>
      )}
      {id === "fireplace" && (
        <g>
          <rect width="800" height="500" fill="#3a1e12" />
          <rect x="65" y="120" width="160" height="220" fill="#172c4d" stroke="#e2e8f0" strokeWidth="10" />
          <rect x="520" y="180" width="230" height="320" fill="#6d432c" />
          <rect x="560" y="250" width="150" height="250" fill="#140c09" />
          <path d="M590 500 Q610 380 635 440 Q655 370 680 500Z" fill="#f59e0b" />
        </g>
      )}
      {id === "aurora" && (
        <g>
          <rect width="800" height="500" fill="#061629" />
          <path d="M0 150 Q220 70 440 160 T800 120 L800 280 Q560 220 320 290 T0 230 Z" fill="#2dd4bf" opacity="0.45" />
          <path d="M0 200 Q240 120 480 200 T800 180 L800 330 Q520 270 280 340 T0 280 Z" fill="#38bdf8" opacity="0.35" />
          <path d="M0 405 Q400 365 800 405 L800 500 L0 500Z" fill="#e2effa" />
        </g>
      )}
      {id === "forest" && (
        <g>
          <rect width="800" height="500" fill="#0e2a20" />
          {[[100, 390], [220, 410], [580, 405], [700, 385]].map(([tx, ty]) => (
            <polygon key={tx} points={`${tx},${ty - 170} ${tx - 58},${ty} ${tx + 58},${ty}`} fill="#14532d" />
          ))}
          <path d="M0 410 Q400 385 800 410 L800 500 L0 500Z" fill="#eef6fc" />
        </g>
      )}
    </svg>
  );
}
