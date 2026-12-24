import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Bell, Flame, Music2, Wind, X } from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { SnowCanvas } from "../../components/SnowCanvas";
import { FrostElf } from "../../components/FrostElf";
import { FrostLink, navigate } from "../../lib/router";
import { frostAudio } from "../../lib/audio";
import { ALL_STICKERS, listUnlockedStickers } from "../../lib/storage";

interface ActivityLink {
  place: string;
  label: string;
  to: string;
}

const SIGNPOSTS: ActivityLink[] = [
  { place: "Cosy Cottage", label: "My Creations", to: "/playground/creations" },
  { place: "Gingerbread Bakery", label: "Decorate a gingerbread house", to: "/playground/gingerbread" },
  { place: "Art Studio", label: "Colouring Studio", to: "/playground/colouring" },
  { place: "Christmas Square", label: "Design a Christmas tree", to: "/playground/tree" },
  { place: "Santa's Workshop", label: "The gift shop", to: "/gifts" },
  { place: "Santa's Photo Booth", label: "Step into the photo booth", to: "/playground/photobooth" },
  { place: "The Model Village", label: "Make a mini village", to: "/playground/village" },
  { place: "Snowy Park", label: "Build a snowman", to: "/playground/snowman" },
  { place: "Snowy Park", label: "Snow globe workshop", to: "/globe" },
];

const ELF_TIPS = [
  "Hello! I'm Pip. Tap any building to go inside.",
  "Mix fireplace crackle and sleigh bells using the sound buttons above!",
  "Save creations in any workshop to earn shiny stickers in Cosy Cottage.",
  "Try Snowy Park to build a snowman or craft a 3D snow globe!",
];

export function VillageMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [parkModalOpen, setParkModalOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [activeAudio, setActiveAudio] = useState<string[]>(() => frostAudio.getActiveTracks());
  const unlockedCount = listUnlockedStickers().length;

  useEffect(() => {
    document.title = "The Frost Playground · FROST";
    return frostAudio.subscribe(() => setActiveAudio(frostAudio.getActiveTracks()));
  }, []);

  const enterDestination = (to: string, label: string) => {
    frostAudio.playTone("chime");
    navigate(to, { curtain: true, label });
  };

  return (
    <div className="frost-stripes-fjord frost-grain relative min-h-[100dvh] text-snow">
      <StudioHeader
        back="/"
        backLabel="FROST"
        title="The Frost Playground"
        right={
          <div className="flex items-center gap-2">
            <FrostLink
              to="/playground/creations"
              curtain
              curtainLabel="my creations"
              className="caps inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-aurora/30 bg-midnight/70 px-3 text-[0.58rem] text-snow hover:border-brass"
            >
              <Award className="h-3.5 w-3.5 text-brass" />
              <span>
                {unlockedCount}/{ALL_STICKERS.length}
              </span>
            </FrostLink>
          </div>
        }
      />

      <main className="relative mx-auto max-w-[1440px] px-3 pb-24 pt-10 sm:px-6">
        {/* Heading */}
        <header className="mx-auto max-w-3xl text-center">
          <p className="caps text-[0.65rem] text-aurora">Welcome to the village</p>
          <h2 className="font-display mt-3 text-4xl font-normal leading-tight text-snow sm:text-6xl">
            Where shall we <span className="font-script text-[1.35em] text-brass">play</span> first?
          </h2>
          <p className="mt-2 font-display text-lg italic text-frost/80 sm:text-xl">
            Every glowing window is a door. Tap a building to wander in.
          </p>

          {/* Subtle Ambience Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {(
              [
                { id: "fireplace", label: "Hearth", Icon: Flame },
                { id: "wind", label: "Winter Wind", Icon: Wind },
                { id: "bells", label: "Sleigh Bells", Icon: Bell },
                { id: "musicbox", label: "Music Box", Icon: Music2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const on = activeAudio.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => frostAudio.toggleAmbient(id)}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 text-xs transition-colors ${
                    on
                      ? "border-brass bg-brass text-glacier"
                      : "border-aurora/25 bg-midnight/60 text-frost/85 hover:border-brass/60"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Full-Width Illustrated Snowy Village Scene */}
        <section
          aria-label="Interactive Frost Village Map"
          className="relative mt-8 overflow-hidden rounded-2xl border border-snow/20 bg-[#0d1e38] shadow-[0_32px_60px_-20px_rgba(0,0,0,0.65)]"
        >
          <SnowCanvas density={0.9} className="z-20" />

          <svg
            viewBox="0 0 1600 900"
            className="block h-auto w-full select-none"
            role="img"
            aria-label="Illustrated snowy Christmas village with clickable workshops"
          >
            <defs>
              <linearGradient id="vmSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#09152b" />
                <stop offset="55%" stopColor="#172c4d" />
                <stop offset="100%" stopColor="#264063" />
              </linearGradient>
              <radialGradient id="vmMoonGlow">
                <stop offset="0%" stopColor="#fff7dc" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#fff7dc" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#fff7dc" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="vmSnowSlope" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#eef4fa" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>

            {/* Night Sky */}
            <rect width="1600" height="900" fill="url(#vmSky)" />

            {/* Twinkling Stars */}
            {[
              [120, 90], [240, 140], [340, 70], [490, 115], [640, 60], [780, 130],
              [910, 80], [1050, 145], [1190, 95], [1480, 110], [1540, 210], [75, 210],
            ].map(([sx, sy], i) => (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={i % 3 === 0 ? 2.5 : 1.6}
                fill="#fff7dc"
                opacity="0.8"
                className="animate-frost-twinkle"
              />
            ))}

            {/* Glowing Moon */}
            <circle cx="1370" cy="145" r="105" fill="url(#vmMoonGlow)" />
            <circle cx="1370" cy="145" r="46" fill="#fff7dc" />

            {/* Santa's Sleigh & Reindeer smoothly gliding across the night sky */}
            <g className="animate-frost-sleigh" style={{ transformOrigin: "80px 148px" }}>
              {/* Stardust sparkle wake behind sleigh */}
              <path
                d="M-76 164 Q-32 162 -4 156"
                stroke="#fde68a"
                strokeWidth="2.5"
                strokeDasharray="3 8"
                strokeLinecap="round"
                opacity="0.7"
              />
              {[-62, -40, -18].map((dx, idx) => (
                <circle
                  key={dx}
                  cx={dx}
                  cy={158 + (idx % 2 === 0 ? -4 : 3)}
                  r={2.2 - idx * 0.4}
                  fill="#fef08a"
                  opacity="0.75"
                />
              ))}
              {/* Sleigh Runners & Body */}
              <path d="M-8 168 h54 q8 0 10 -6" fill="none" stroke="#e8b86d" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M8 168 v-7 M36 168 v-7" stroke="#e8b86d" strokeWidth="2.5" />
              <path d="M-4 148 q14 16 46 13 l13 -15 h-44 q-7 0 -15 2z" fill="#b91c1c" />
              {/* Gift sack & Santa silhouette */}
              <circle cx="14" cy="144" r="9" fill="#92400e" />
              <circle cx="28" cy="141" r="6" fill="#dc2626" />
              <circle cx="29" cy="133" r="4.5" fill="#fde6d2" />
              <path d="M24 131 q6 -8 12 -3 l-2 3z" fill="#dc2626" />
              <circle cx="36" cy="129" r="2" fill="#ffffff" />
              {/* Golden Reins */}
              <path d="M46 149 L136 143" stroke="#e8b86d" strokeWidth="1.4" opacity="0.85" />
              {/* Three Flying Reindeer + Rudolph glowing nose */}
              {[84, 112, 140].map((rx, idx) => (
                <g key={rx} transform={`translate(${rx} ${142 - idx * 2})`}>
                  <ellipse cx="0" cy="4" rx="10" ry="4.5" fill="#7c4728" />
                  <path d="M-7 7 l-4 6 M4 7 l5 6" stroke="#7c4728" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="9" cy="-1" r="4" fill="#7c4728" />
                  <path d="M8 -5 l-2 -6 M10 -5 l3 -6" stroke="#e8b86d" strokeWidth="1.5" strokeLinecap="round" />
                  {idx === 2 && <circle cx="13.5" cy="-1" r="2.2" fill="#ef4444" />}
                </g>
              ))}
            </g>

            {/* Distant Alps */}
            <path
              d="M0 360 L150 250 L290 340 L440 215 L600 330 L760 230 L920 340 L1080 215 L1240 335 L1390 245 L1600 340 L1600 500 L0 500Z"
              fill="#223756"
            />
            {[
              [150, 250], [440, 215], [760, 230], [1080, 215], [1390, 245],
            ].map(([mx, my]) => (
              <polygon
                key={mx}
                points={`${mx},${my} ${mx - 28},${my + 26} ${mx},${my + 18} ${mx + 28},${my + 26}`}
                fill="#ffffff"
              />
            ))}

            {/* Distant village silhouettes */}
            <path
              d="M0 400 L140 350 L320 375 L520 345 L700 370 L940 340 L1180 370 L1420 345 L1600 365 L1600 500 L0 500Z"
              fill="#192c46"
            />

            {/* Main Snow Landscape */}
            <path d="M0 405 Q400 370 800 392 T1600 385 L1600 900 L0 900Z" fill="url(#vmSnowSlope)" />

            {/* Winding Cream Snow Paths */}
            <path
              d="M170 670 Q420 580 780 570 T1460 510"
              fill="none"
              stroke="#ebe4d7"
              strokeWidth="44"
              strokeLinecap="round"
            />
            <path
              d="M520 450 Q720 530 1090 730"
              fill="none"
              stroke="#ebe4d7"
              strokeWidth="36"
              strokeLinecap="round"
            />

            {/* Small Scattered Pine Trees */}
            {[
              [42, 485, 0.85], [510, 780, 0.72], [635, 800, 0.65], [885, 760, 0.75], [1545, 450, 0.9],
            ].map(([tx, ty, sc], i) => (
              <g key={i} transform={`translate(${tx} ${ty}) scale(${sc})`}>
                <polygon points="0,-78 -30,0 30,0" fill="#173b1a" />
              </g>
            ))}

            {/* =================== 1. COSY COTTAGE (My Creations) =================== */}
            <g
              transform="translate(175 675)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("cottage")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => enterDestination("/playground/creations", "my creations")}
            >
              <ellipse cx="0" cy="4" rx="125" ry="22" fill="#d9e4ec" />
              <rect x="-92" y="-115" width="184" height="115" fill="#7d0a00" />
              <rect x="46" y="-182" width="24" height="50" fill="#6b4226" />
              <polygon points="-108,-112 0,-196 108,-112" fill="#5e0800" />
              <polyline points="-110,-112 0,-198 110,-112" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinejoin="round" />
              <circle cx="0" cy="-148" r="14" fill="#f6d27a" stroke="#fffbf7" strokeWidth="4" />
              {/* Fairy lights */}
              {[-82, -62, -42, -22, -2, 18, 38, 58, 78].map((lx, idx) => (
                <circle
                  key={lx}
                  cx={lx}
                  cy={-110 + (idx % 2) * 5}
                  r="4"
                  fill={["#fbbf24", "#fb7185", "#38bdf8"][idx % 3]}
                />
              ))}
              {/* Glowing Windows */}
              {[-68, 34].map((wx) => (
                <g key={wx}>
                  <rect
                    x={wx}
                    y="-82"
                    width="34"
                    height="36"
                    fill={hovered === "cottage" ? "#fde047" : "#f6cf72"}
                    stroke="#ffffff"
                    strokeWidth="4"
                  />
                  <path d={`M${wx + 17} -82 v36 M${wx} -64 h34`} stroke="#5a2a12" strokeWidth="2" />
                </g>
              ))}
              <rect x="-18" y="-62" width="36" height="62" rx="18" fill="#2d1a16" />
              <circle cx="0" cy="-35" r="10" fill="none" stroke="#184821" strokeWidth="5" />
              {/* Label Pill */}
              <g transform="translate(0 36)">
                <rect x="-86" y="-16" width="172" height="32" rx="8" fill={hovered === "cottage" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  Cosy Cottage
                </text>
              </g>
            </g>

            {/* =================== 2. GINGERBREAD BAKERY =================== */}
            <g
              transform="translate(405 510)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("bakery")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => enterDestination("/playground/gingerbread", "gingerbread bakery")}
            >
              <ellipse cx="0" cy="4" rx="135" ry="20" fill="#d9e4ec" />
              <rect x="-102" y="-128" width="204" height="128" fill="#a86839" />
              <polygon points="-118,-126 0,-212 118,-126" fill="#f492b0" />
              {/* Icing drips */}
              <path
                d="M-116 -126 q14 22 28 0 q14 14 28 0 q14 22 28 0 q14 14 28 0 q14 22 28 0 q14 14 28 0 q14 22 28 0 q14 14 28 0"
                fill="#fffbf7"
              />
              {/* Striped Awning */}
              {[-72, -48, -24, 0, 24, 48].map((ax, i) => (
                <path
                  key={ax}
                  d={`M${ax} -92 h24 v16 a12 12 0 0 1 -24 0z`}
                  fill={i % 2 === 0 ? "#8e1116" : "#fffbf7"}
                />
              ))}
              <rect x="-78" y="-62" width="54" height="40" fill={hovered === "bakery" ? "#fde047" : "#f6cf72"} stroke="#fffbf7" strokeWidth="4" />
              <rect x="20" y="-68" width="42" height="68" fill="#5c3422" />
              {/* Candy Cane */}
              <path d="M116 0 v-74 a12 12 0 0 1 24 0" fill="none" stroke="#be123c" strokeWidth="10" strokeDasharray="10 8" strokeLinecap="round" />
              <g transform="translate(0 34)">
                <rect x="-105" y="-16" width="210" height="32" rx="8" fill={hovered === "bakery" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  Gingerbread Bakery
                </text>
              </g>
            </g>

            {/* =================== 3. ART STUDIO =================== */}
            <g
              transform="translate(595 450)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("art")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => enterDestination("/playground/colouring", "art studio")}
            >
              <ellipse cx="0" cy="4" rx="108" ry="18" fill="#d9e4ec" />
              <rect x="-82" y="-110" width="164" height="110" fill="#5b7aa4" />
              <polygon points="-96,-108 0,-182 96,-108" fill="#324e76" />
              <polyline points="-98,-108 0,-184 98,-108" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinejoin="round" />
              {[-56, 8].map((wx) => (
                <rect
                  key={wx}
                  x={wx}
                  y="-92"
                  width="36"
                  height="38"
                  fill={hovered === "art" ? "#fde047" : "#f6cf72"}
                  stroke="#ffffff"
                  strokeWidth="3"
                />
              ))}
              <rect x="-18" y="-44" width="24" height="44" fill="#f6d27a" />
              {/* Artist Palette Sign */}
              <g transform="translate(96 -62)">
                <ellipse cx="0" cy="0" rx="34" ry="25" fill="#f4ebe0" stroke="#7d0a00" strokeWidth="3" />
                <circle cx="-14" cy="-8" r="5" fill="#be123c" />
                <circle cx="0" cy="-12" r="5" fill="#eab308" />
                <circle cx="14" cy="-6" r="5" fill="#16a34a" />
                <circle cx="12" cy="10" r="5" fill="#2563eb" />
              </g>
              <g transform="translate(0 32)">
                <rect x="-72" y="-16" width="144" height="32" rx="8" fill={hovered === "art" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  Art Studio
                </text>
              </g>
            </g>

            {/* =================== 4. CHRISTMAS SQUARE =================== */}
            <g
              transform="translate(815 620)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("square")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => enterDestination("/playground/tree", "christmas square")}
            >
              <ellipse cx="0" cy="6" rx="165" ry="26" fill="#d9e4ec" />
              <rect x="-14" y="-30" width="28" height="32" fill="#451a03" />
              <polygon points="0,-280 -64,-175 64,-175" fill="#17441b" />
              <polygon points="0,-215 -92,-95 92,-95" fill="#143a18" />
              <polygon points="0,-140 -122,-22 122,-22" fill="#103214" />
              <path d="M-86 -102 Q0 -75 86 -102" fill="none" stroke="#e8b86d" strokeWidth="4" />
              <path d="M-112 -32 Q0 -4 112 -32" fill="none" stroke="#e8b86d" strokeWidth="4" />
              {[[-28, -195, "#be123c"], [24, -185, "#fbbf24"], [-44, -115, "#38bdf8"], [42, -108, "#fb7185"], [-68, -44, "#fbbf24"], [58, -42, "#be123c"]].map(([ox, oy, col], i) => (
                <circle key={i} cx={Number(ox)} cy={Number(oy)} r="7" fill={String(col)} />
              ))}
              <path d="M0 -308 l6 15 16 1 -12 10 4 16 -14 -9 -14 9 4 -16 -12 -10 16 -1z" fill="#f6d27a" />
              {/* Gifts beneath */}
              <rect x="-136" y="-26" width="32" height="28" fill="#9b0e14" />
              <rect x="92" y="-32" width="36" height="34" fill="#f6d27a" />
              <g transform="translate(0 38)">
                <rect x="-92" y="-16" width="184" height="32" rx="8" fill={hovered === "square" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  Christmas Square
                </text>
              </g>
            </g>

            {/* =================== 5. SANTA'S WORKSHOP (Virtual Gifts) =================== */}
            <g
              transform="translate(1105 450)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("workshop")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => enterDestination("/gifts", "santa's workshop")}
            >
              <ellipse cx="0" cy="4" rx="175" ry="22" fill="#d9e4ec" />
              <rect x="85" y="-230" width="30" height="75" fill="#6b4226" />
              <rect x="-148" y="-140" width="296" height="140" fill="#7d0a00" />
              <polygon points="-168,-138 0,-225 168,-138" fill="#5e0800" />
              <polyline points="-170,-138 0,-227 170,-138" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinejoin="round" />
              {/* WORKSHOP Sign */}
              <rect x="-86" y="-176" width="172" height="36" rx="4" fill="#f6d27a" />
              <text x="0" y="-152" textAnchor="middle" fill="#4a0600" fontSize="17" fontWeight="700" letterSpacing="2">
                WORKSHOP
              </text>
              {/* Windows */}
              {[-124, 78].map((wx) => (
                <rect
                  key={wx}
                  x={wx}
                  y="-108"
                  width="46"
                  height="42"
                  fill={hovered === "workshop" ? "#fde047" : "#f6cf72"}
                  stroke="#ffffff"
                  strokeWidth="3"
                />
              ))}
              {/* Barn doors */}
              <rect x="-46" y="-88" width="92" height="88" fill="#5c3422" />
              <line x1="0" y1="-88" x2="0" y2="0" stroke="#3b2014" strokeWidth="4" />
              <g transform="translate(0 36)">
                <rect x="-98" y="-16" width="196" height="32" rx="8" fill={hovered === "workshop" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  Santa&apos;s Workshop
                </text>
              </g>
            </g>

            {/* =================== 6. THE MODEL VILLAGE =================== */}
            <g
              transform="translate(1385 485)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("toyshop")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => enterDestination("/playground/village", "the model village")}
            >
              <ellipse cx="0" cy="4" rx="135" ry="20" fill="#d9e4ec" />
              <rect x="-108" y="-122" width="216" height="122" fill="#17441b" />
              <polygon points="-122,-120 0,-192 122,-120" fill="#9b0e14" />
              <polyline points="-124,-120 0,-194 124,-120" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinejoin="round" />
              {/* Awning */}
              {[-90, -54, -18, 18, 54].map((ax, i) => (
                <path
                  key={ax}
                  d={`M${ax} -118 h36 v18 a18 18 0 0 1 -36 0z`}
                  fill={i % 2 === 0 ? "#f6d27a" : "#fffbf7"}
                />
              ))}
              {/* Shop Window with tiny houses */}
              <rect x="-94" y="-82" width="112" height="60" fill="#f4ebe0" stroke="#ffffff" strokeWidth="4" />
              <polygon points="-75,-26 -62,-48 -49,-26" fill="#9b0e14" />
              <polygon points="-38,-26 -24,-52 -10,-26" fill="#17441b" />
              <polygon points="-2,-26 10,-46 22,-26" fill="#2563eb" />
              <rect x="42" y="-76" width="44" height="76" fill="#f6d27a" />
              <g transform="translate(0 36)">
                <rect x="-98" y="-16" width="196" height="32" rx="8" fill={hovered === "toyshop" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  The Model Village
                </text>
              </g>
            </g>

            {/* =================== 7. SANTA'S PHOTO BOOTH =================== */}
            <g
              transform="translate(1085 745)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("booth")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => enterDestination("/playground/photobooth", "santa's photo booth")}
            >
              <ellipse cx="0" cy="4" rx="108" ry="20" fill="#d9e4ec" />
              <rect x="-56" y="-170" width="112" height="170" rx="6" fill="#7d0a00" />
              <rect x="-68" y="-208" width="136" height="38" rx="4" fill="#f6d27a" />
              <text x="0" y="-182" textAnchor="middle" fill="#4a0600" fontSize="18" fontWeight="700" letterSpacing="2">
                PHOTOS
              </text>
              <rect x="-34" y="-140" width="68" height="140" fill="#560a09" />
              <circle cx="0" cy="-102" r="24" fill="#1e293b" stroke="#cbd5e1" strokeWidth="4" />
              <circle cx="0" cy="-102" r="11" fill="#38bdf8" />
              {/* Photo strips */}
              <rect x="64" y="-118" width="22" height="58" fill="#ffffff" />
              <rect x="67" y="-113" width="16" height="14" fill="#f492b0" />
              <rect x="67" y="-95" width="16" height="14" fill="#7dd3fc" />
              <g transform="translate(0 36)">
                <rect x="-108" y="-16" width="216" height="32" rx="8" fill={hovered === "booth" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  Santa&apos;s Photo Booth
                </text>
              </g>
            </g>

            {/* =================== 8. SNOWY PARK (Snowman + Snow Globe) =================== */}
            <g
              transform="translate(1380 730)"
              className="cursor-pointer"
              onMouseEnter={() => setHovered("park")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => {
                frostAudio.playTone("pop");
                setParkModalOpen(true);
              }}
            >
              <ellipse cx="0" cy="6" rx="145" ry="22" fill="#d9e4ec" />
              {/* Snowman */}
              <g transform="translate(-74 0)">
                <circle cx="0" cy="-34" r="34" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
                <circle cx="0" cy="-84" r="24" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
                <path d="M-20 -66 h40 v9 h-40z" fill="#17441b" />
                <path d="M-22 -100 q22 -28 44 0z" fill="#be123c" />
                <circle cx="0" cy="-118" r="7" fill="#ffffff" />
                <circle cx="-7" cy="-88" r="2.8" fill="#0f172a" />
                <circle cx="7" cy="-88" r="2.8" fill="#0f172a" />
                <polygon points="0,-83 14,-80 0,-77" fill="#f97316" />
                <path d="M-24 -54 l-30 -24 M24 -54 l30 -24" stroke="#5c3422" strokeWidth="5" strokeLinecap="round" />
              </g>
              {/* Snow Globe */}
              <g transform="translate(52 0)">
                <path d="M-38 0 h76 l-8 -24 h-60z" fill="#7d0a00" />
                <circle cx="0" cy="-68" r="52" fill="#cbd5e1" fillOpacity="0.45" stroke="#ffffff" strokeWidth="3" />
                <polygon points="0,-102 -20,-42 20,-42" fill="#17441b" />
              </g>
              {/* Park Lamp */}
              <g transform="translate(148 0)">
                <rect x="-3" y="-118" width="6" height="118" fill="#1e293b" />
                <rect x="-14" y="-142" width="28" height="24" rx="3" fill="#f6d27a" stroke="#1e293b" strokeWidth="3" />
              </g>
              <g transform="translate(0 36)">
                <rect x="-82" y="-16" width="164" height="32" rx="8" fill={hovered === "park" ? "#0369a1" : "#091c33"} />
                <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="17" fontFamily="Cormorant Garamond, serif">
                  Snowy Park
                </text>
              </g>
            </g>
          </svg>
        </section>

        {/* THE VILLAGE SIGNPOST */}
        <section aria-label="The Village Signpost" className="mx-auto mt-14 max-w-4xl text-center">
          <p className="caps text-[0.62rem] text-aurora">The village signpost</p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {SIGNPOSTS.map((sign) => (
              <button
                key={`${sign.place}-${sign.label}`}
                type="button"
                onClick={() => enterDestination(sign.to, sign.label)}
                style={{
                  clipPath: "polygon(0 0, 92% 0, 100% 50%, 92% 100%, 0 100%)",
                }}
                className="group border border-aurora/20 bg-[#0d263f] py-3 pl-5 pr-8 text-left transition-colors hover:bg-[#0369a1]"
              >
                <span className="caps block text-[0.52rem] text-aurora group-hover:text-brass">
                  {sign.place}
                </span>
                <span className="font-display block text-lg text-snow sm:text-xl">
                  {sign.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Pip the Elf */}
        <div className="mt-10 flex justify-start">
          <FrostElf
            size={84}
            message={ELF_TIPS[tipIndex % ELF_TIPS.length]}
            onClick={() => {
              setTipIndex((i) => i + 1);
              frostAudio.playTone("pop");
            }}
          />
        </div>
      </main>

      {/* Snowy Park Choice Modal (Snowman OR Snow Globe) */}
      <AnimatePresence>
        {parkModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Choose a Snowy Park activity"
            onClick={() => setParkModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-aurora/35 bg-[#091c33] p-7 text-center text-snow shadow-2xl"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setParkModalOpen(false)}
                  aria-label="Close"
                  className="rounded-full p-1 text-snow/70 hover:bg-white/10 hover:text-snow"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="caps text-[0.6rem] text-aurora">Snowy Park</p>
              <h3 className="font-display mt-2 text-3xl text-snow">What shall we make?</h3>
              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => enterDestination("/playground/snowman", "build a snowman")}
                  className="caps min-h-[46px] rounded-lg bg-snow px-5 text-[0.65rem] font-semibold text-[#0a1d36] hover:bg-brass"
                >
                  ⛄ Build a snowman
                </button>
                <button
                  type="button"
                  onClick={() => enterDestination("/globe", "snow globe workshop")}
                  className="caps min-h-[46px] rounded-lg border border-aurora/40 bg-midnight/60 px-5 text-[0.65rem] font-semibold text-snow hover:border-brass"
                >
                  🔮 Snow globe workshop
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
