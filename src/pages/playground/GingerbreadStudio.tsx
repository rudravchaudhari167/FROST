import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Dices,
  Download,
  Eye,
  FlipHorizontal2,
  Home,
  Mountain,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  Sparkles,
  SquareDashed,
  Star,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { SnowCanvas } from "../../components/SnowCanvas";
import { ChallengePanel } from "../../components/ChallengePanel";
import { FrostElf } from "../../components/FrostElf";
import {
  GINGERBREAD_STICKERS,
  StickerGlyph,
  StickerPreviewIcon,
} from "../../components/StickerArt";
import { frostAudio } from "../../lib/audio";
import { svgElementToPngDataUrl, triggerDownload } from "../../lib/exportCanvas";
import {
  ALL_CHALLENGES,
  completeChallenges,
  getCreation,
  listCompletedChallenges,
  saveCreation,
  uid,
  unlockSticker,
} from "../../lib/storage";

interface PlacedSweet {
  id: string;
  type: string;
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  flip?: boolean;
}

interface GingerbreadOpts {
  structure: "cottage" | "townhouse" | "chalet" | "castle";
  roofTile: "plain" | "candy" | "chocolate" | "wafers" | "sweeties";
  roofIcing: "drippy" | "scallops" | "snow" | "zigzag" | "none";
  wallIcing: "piping" | "dots" | "swirls" | "none";
  door: "plain" | "arched" | "square" | "candycane" | "chocolate";
  windowShape: "plain" | "square" | "round" | "heart" | "star";
  lightsInside: "glowing" | "dark";
  path: "gumdrops" | "stones" | "chocolate" | "none";
  trees: "none" | "couple" | "forest";
  sky: "night" | "dusk" | "day" | "aurora";
  snowfall: "none" | "little" | "snowy";
}

const DEFAULT_OPTS: GingerbreadOpts = {
  structure: "cottage",
  roofTile: "plain",
  roofIcing: "none",
  wallIcing: "none",
  door: "plain",
  windowShape: "plain",
  lightsInside: "dark",
  path: "none",
  trees: "none",
  sky: "night",
  snowfall: "little",
};

const TABS = [
  { id: "house", label: "House", Icon: Home },
  { id: "roof", label: "Roof", Icon: () => <span className="text-sm font-bold leading-none">⌃</span> },
  { id: "walls", label: "Walls", Icon: SquareDashed },
  { id: "sweets", label: "Sweets", Icon: () => <span className="text-sm leading-none">◠</span> },
  { id: "garden", label: "Garden", Icon: Mountain },
] as const;

const TIPS = [
  "Pick a house, then ice the roof. Drippy icing is my favourite.",
  "Open the sweetie jar and stick gumdrops anywhere you like.",
  "Glowing windows look lovely with Northern Lights or Starry Night!",
  "Save your house so you can come back and add more sweets.",
];

function GingerbreadHouseSvg({
  opts,
  sweets,
  selectedId,
  svgRef,
  onSelectSweet,
  onDragMove,
  onDragEnd,
}: {
  opts: GingerbreadOpts;
  sweets: PlacedSweet[];
  selectedId?: string | null;
  svgRef?: React.RefObject<SVGSVGElement>;
  onSelectSweet?: (id: string | null, e?: React.PointerEvent) => void;
  onDragMove?: (e: React.PointerEvent<SVGSVGElement>) => void;
  onDragEnd?: () => void;
}) {
  const skyColors =
    opts.sky === "dusk"
      ? ["#3b1d4a", "#a25478"]
      : opts.sky === "day"
      ? ["#7dd3fc", "#e0f2fe"]
      : opts.sky === "aurora"
      ? ["#051b24", "#0f4c5c"]
      : ["#0b172c", "#2d4363"];

  const dough = "#b56e3a";
  const doughDark = "#8a4e24";
  const winFill = opts.lightsInside === "glowing" ? "#fde047" : "#1e293b";
  const winFrame = opts.windowShape === "plain" ? doughDark : "#fffbf7";

  // Geometry per house structure
  const isTown = opts.structure === "townhouse";
  const isChalet = opts.structure === "chalet";
  const isCastle = opts.structure === "castle";

  const wLeft = isTown ? 225 : isChalet ? 165 : isCastle ? 225 : 185;
  const wRight = isTown ? 375 : isChalet ? 435 : isCastle ? 425 : 415;
  const wTop = isTown ? 205 : isChalet ? 295 : 275;
  const wBot = 490;
  const width = wRight - wLeft;
  const roofPeakY = isTown ? 118 : isChalet ? 145 : 170;
  const roofLeft = wLeft - 30;
  const roofRight = wRight + 30;
  const roofCx = (wLeft + wRight) / 2;

  const renderWindow = (cx: number, cy: number, key: string) => {
    const s = 22;
    if (opts.windowShape === "round") {
      return (
        <g key={key} transform={`translate(${cx} ${cy})`}>
          <circle r={s} fill={winFill} stroke={winFrame} strokeWidth="4.5" />
          <path d={`M0 -${s} v${s * 2} M-${s} 0 h${s * 2}`} stroke={winFrame} strokeWidth="3" />
        </g>
      );
    }
    if (opts.windowShape === "heart") {
      return (
        <g key={key} transform={`translate(${cx} ${cy})`}>
          <path
            d="M0 16 C-22 2 -22 -16 -8 -16 C-2 -16 0 -10 0 -10 C0 -10 2 -16 8 -16 C22 -16 22 2 0 16Z"
            fill={winFill}
            stroke={winFrame}
            strokeWidth="4"
          />
        </g>
      );
    }
    if (opts.windowShape === "star") {
      return (
        <g key={key} transform={`translate(${cx} ${cy})`}>
          <path
            d="M0 -22 L6 -7 L22 -6 L10 5 L13 21 L0 12 L-13 21 L-10 5 L-22 -6 L-6 -7 Z"
            fill={winFill}
            stroke={winFrame}
            strokeWidth="3.5"
          />
        </g>
      );
    }
    return (
      <g key={key} transform={`translate(${cx} ${cy})`}>
        <rect
          x={-s}
          y={-s}
          width={s * 2}
          height={s * 2}
          rx="4"
          fill={opts.windowShape === "plain" ? "#5c3318" : winFill}
          stroke={opts.windowShape === "plain" ? "none" : winFrame}
          strokeWidth="4.5"
        />
        {opts.windowShape === "square" && (
          <path d={`M0 -${s} v${s * 2} M-${s} 0 h${s * 2}`} stroke={winFrame} strokeWidth="3" />
        )}
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 600 600"
      className="block h-auto w-full touch-none select-none"
      onPointerDown={() => onSelectSweet?.(null)}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
    >
      <defs>
        <linearGradient id="gbCanvasSky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={skyColors[0]} />
          <stop offset="100%" stopColor={skyColors[1]} />
        </linearGradient>
        <clipPath id="gbRoofClip">
          <polygon points={`${roofLeft},${wTop + 4} ${roofCx},${roofPeakY} ${roofRight},${wTop + 4}`} />
        </clipPath>
      </defs>

      {/* Sky */}
      <rect width="600" height="600" fill="url(#gbCanvasSky)" />

      {/* Aurora Ribbons */}
      {opts.sky === "aurora" && (
        <g opacity="0.45">
          <path d="M0 140 Q180 70 360 130 T600 100 L600 220 Q420 200 220 240 T0 210 Z" fill="#2dd4bf" />
          <path d="M0 180 Q200 120 400 165 T600 140 L600 245 Q400 230 180 265 T0 240 Z" fill="#38bdf8" opacity="0.6" />
        </g>
      )}

      {/* Stars & Moon */}
      {(opts.sky === "night" || opts.sky === "aurora" || opts.sky === "dusk") && (
        <>
          {[
            [60, 60], [130, 110], [210, 48], [280, 95], [350, 55], [440, 190], [520, 75], [85, 220], [545, 250],
          ].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 2.2 : 1.5} fill="#fffbf7" opacity="0.85" />
          ))}
          <circle cx="470" cy="110" r="64" fill="#fff7dc" opacity="0.14" />
          <circle cx="470" cy="110" r="34" fill="#fff7dc" />
        </>
      )}

      {/* Background Trees */}
      {opts.trees === "couple" && (
        <>
          {[80, 520].map((tx) => (
            <g key={tx} transform={`translate(${tx} 485)`}>
              <rect x="-6" y="-20" width="12" height="24" fill="#5c3422" />
              <polygon points="0,-135 -42,-45 42,-45" fill="#14532d" />
              <polygon points="0,-135 -20,-92 20,-92" fill="#f8fbff" />
              <polygon points="0,-88 -54,-14 54,-14" fill="#0f3d2e" />
            </g>
          ))}
        </>
      )}
      {opts.trees === "forest" && (
        <>
          {[45, 115, 175, 435, 495, 560].map((tx, idx) => (
            <g key={tx} transform={`translate(${tx} ${475 + (idx % 2) * 14}) scale(${0.8 + (idx % 2) * 0.25})`}>
              <rect x="-5" y="-18" width="10" height="22" fill="#5c3422" />
              <polygon points="0,-130 -38,-35 38,-35" fill="#114b37" />
              <polygon points="0,-130 -18,-85 18,-85" fill="#f8fbff" />
              <polygon points="0,-82 -48,-12 48,-12" fill="#0b3124" />
            </g>
          ))}
        </>
      )}

      {/* Snow Ground */}
      <path d="M0 465 Q300 440 600 465 L600 600 L0 600Z" fill="#f1f5f9" />
      <ellipse cx="300" cy="494" rx="185" ry="22" fill="#cbd5e1" opacity="0.55" />

      {/* Garden Paths */}
      {opts.path === "chocolate" && (
        <g transform="translate(300 490)">
          <rect x="-36" y="4" width="72" height="22" rx="4" fill="#5c3422" />
          <rect x="-24" y="30" width="74" height="22" rx="4" fill="#451a03" />
          <rect x="-48" y="56" width="80" height="24" rx="4" fill="#5c3422" />
          <rect x="-32" y="84" width="86" height="26" rx="4" fill="#451a03" />
        </g>
      )}
      {opts.path === "stones" && (
        <g transform="translate(300 495)">
          <ellipse cx="-10" cy="14" rx="28" ry="10" fill="#93c5fd" />
          <ellipse cx="14" cy="40" rx="34" ry="11" fill="#fde047" />
          <ellipse cx="-12" cy="68" rx="38" ry="12" fill="#86efac" />
          <ellipse cx="12" cy="96" rx="44" ry="14" fill="#f9a8d4" />
        </g>
      )}
      {opts.path === "gumdrops" && (
        <g transform="translate(300 495)">
          {[
            [-45, 18, "#dc2626"], [45, 18, "#16a34a"], [-58, 52, "#eab308"], [58, 52, "#9333ea"], [-72, 86, "#dc2626"], [72, 86, "#16a34a"],
          ].map(([gx, gy, col], i) => (
            <path key={i} d={`M${Number(gx) - 12} ${gy} q12 -24 24 0z`} fill={String(col)} />
          ))}
        </g>
      )}

      {/* Candy Castle Left Turret */}
      {isCastle && (
        <g>
          <rect x="160" y="260" width="65" height="230" fill={dough} stroke={doughDark} strokeWidth="3" />
          <polygon points="152,260 192.5,180 233,260" fill="#f472b6" />
          <path d="M192.5 156 l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#fde047" />
          <rect x="180" y="310" width="24" height="36" rx="12" fill={winFill} stroke="#fffbf7" strokeWidth="3" />
        </g>
      )}

      {/* Chimney */}
      <rect x={wRight - 56} y={roofPeakY + 12} width="38" height="75" fill={doughDark} />
      <rect x={wRight - 61} y={roofPeakY + 6} width="48" height="14" rx="6" fill="#fffbf7" />

      {/* Main Walls */}
      <rect x={wLeft} y={wTop} width={width} height={wBot - wTop} fill={dough} stroke={doughDark} strokeWidth="3" />

      {/* Wall Icing Decorations */}
      {opts.wallIcing === "piping" && (
        <rect
          x={wLeft + 10}
          y={wTop + 10}
          width={width - 20}
          height={wBot - wTop - 20}
          fill="none"
          stroke="#fffbf7"
          strokeWidth="4"
          strokeDasharray="8 8"
        />
      )}
      {opts.wallIcing === "dots" && (
        <rect
          x={wLeft + 10}
          y={wTop + 10}
          width={width - 20}
          height={wBot - wTop - 20}
          fill="none"
          stroke="#fffbf7"
          strokeWidth="5"
          strokeDasharray="1 14"
          strokeLinecap="round"
        />
      )}
      {opts.wallIcing === "swirls" && (
        <g stroke="#fffbf7" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d={`M${wLeft + 24} ${wTop + 26} q18 -14 32 0`} />
          <path d={`M${wRight - 56} ${wTop + 26} q18 -14 32 0`} />
          <path d={`M${wLeft + 24} ${wBot - 22} q28 -16 56 0`} />
          <path d={`M${wRight - 80} ${wBot - 22} q28 -16 56 0`} />
        </g>
      )}

      {/* Roof Base */}
      <polygon points={`${roofLeft},${wTop + 4} ${roofCx},${roofPeakY} ${roofRight},${wTop + 4}`} fill={doughDark} />

      {/* Roof Tiles */}
      <g clipPath="url(#gbRoofClip)">
        {opts.roofTile === "chocolate" && (
          <g fill="#451a03" stroke="#2d1102" strokeWidth="2">
            <rect x={roofLeft} y={roofPeakY} width={roofRight - roofLeft} height="220" />
            {[0, 24, 48, 72, 96, 120].map((dy) => (
              <line key={dy} x1={roofLeft} y1={roofPeakY + dy} x2={roofRight} y2={roofPeakY + dy} />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <line
                key={i}
                x1={roofLeft + i * 26}
                y1={roofPeakY}
                x2={roofLeft + i * 26}
                y2={wTop + 10}
              />
            ))}
          </g>
        )}
        {opts.roofTile === "wafers" && (
          <g>
            <rect x={roofLeft} y={roofPeakY} width={roofRight - roofLeft} height="220" fill="#d99b52" />
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                x1={roofLeft}
                y1={roofPeakY + i * 16}
                x2={roofRight}
                y2={roofPeakY + i * 16}
                stroke="#f5deb3"
                strokeWidth="5"
              />
            ))}
          </g>
        )}
        {opts.roofTile === "candy" &&
          Array.from({ length: 7 }, (_, row) =>
            Array.from({ length: 12 }, (__, col) => (
              <circle
                key={`${row}-${col}`}
                cx={roofLeft + col * 28 + (row % 2) * 14}
                cy={roofPeakY + row * 22}
                r="13"
                fill={["#f472b6", "#fffbf7", "#38bdf8", "#fde047"][(row + col) % 4]}
              />
            ))
          )}
        {opts.roofTile === "sweeties" &&
          Array.from({ length: 40 }, (_, i) => (
            <circle
              key={i}
              cx={roofLeft + 20 + ((i * 47) % (roofRight - roofLeft - 30))}
              cy={roofPeakY + 22 + ((i * 31) % (wTop - roofPeakY - 10))}
              r="7"
              fill={["#ef4444", "#22c55e", "#eab308", "#3b82f6", "#ec4899"][i % 5]}
            />
          ))}
      </g>

      {/* Roof Icing */}
      {opts.roofIcing !== "none" && (
        <>
          <polyline
            points={`${roofLeft},${wTop + 4} ${roofCx},${roofPeakY} ${roofRight},${wTop + 4}`}
            fill="none"
            stroke="#fffbf7"
            strokeWidth={opts.roofIcing === "snow" ? 18 : 11}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {opts.roofIcing === "drippy" && (
            <path
              d={`M${roofLeft} ${wTop + 4} ${Array.from(
                { length: 11 },
                (_, i) => `q${(roofRight - roofLeft) / 22} ${i % 2 === 0 ? 22 : 12} ${(roofRight - roofLeft) / 11} 0`
              ).join(" ")}`}
              fill="#fffbf7"
            />
          )}
          {opts.roofIcing === "scallops" && (
            <path
              d={`M${roofLeft} ${wTop + 4} ${Array.from(
                { length: 12 },
                () => `q${(roofRight - roofLeft) / 24} 14 ${(roofRight - roofLeft) / 12} 0`
              ).join(" ")}`}
              fill="#fffbf7"
            />
          )}
          {opts.roofIcing === "zigzag" && (
            <path
              d={`M${roofLeft + 8} ${wTop + 8} ${Array.from(
                { length: 12 },
                (_, i) => `l${(roofRight - roofLeft - 16) / 12} ${i % 2 === 0 ? 12 : -12}`
              ).join(" ")}`}
              fill="none"
              stroke="#fffbf7"
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}
        </>
      )}

      {/* Windows */}
      {isTown ? (
        <>
          {renderWindow(roofCx - 34, wTop + 56, "w1")}
          {renderWindow(roofCx + 34, wTop + 56, "w2")}
          {renderWindow(roofCx - 34, wTop + 132, "w3")}
          {renderWindow(roofCx + 34, wTop + 132, "w4")}
        </>
      ) : (
        <>
          {renderWindow(wLeft + 52, wTop + 72, "w1")}
          {renderWindow(wRight - 52, wTop + 72, "w2")}
        </>
      )}

      {/* Door */}
      <g transform={`translate(${roofCx} ${wBot})`}>
        {opts.door === "square" && (
          <>
            <rect x="-28" y="-88" width="56" height="88" fill="#ec4899" stroke="#fffbf7" strokeWidth="4" />
            <circle cx="16" cy="-42" r="4" fill="#fde047" />
          </>
        )}
        {opts.door === "chocolate" && (
          <>
            <rect x="-28" y="-88" width="56" height="88" rx="3" fill="#451a03" stroke="#2d1102" strokeWidth="3" />
            <path d="M0 -88 v88 M-28 -58 h56 M-28 -28 h56" stroke="#78350f" strokeWidth="2.5" />
          </>
        )}
        {opts.door === "candycane" && (
          <>
            <path d="M-28 0 v-58 a28 28 0 0 1 56 0 v58 z" fill="#15803d" />
            <path
              d="M-32 0 v-58 a32 32 0 0 1 64 0 v58"
              fill="none"
              stroke="#ffffff"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M-32 0 v-58 a32 32 0 0 1 64 0 v58"
              fill="none"
              stroke="#dc2626"
              strokeWidth="10"
              strokeDasharray="8 8"
              strokeLinecap="round"
            />
          </>
        )}
        {opts.door === "arched" && (
          <>
            <path d="M-28 0 v-58 a28 28 0 0 1 56 0 v58 z" fill="#7c2d12" stroke="#fffbf7" strokeWidth="4" />
            <circle cx="16" cy="-38" r="4" fill="#fde047" />
          </>
        )}
        {opts.door === "plain" && (
          <path d="M-26 0 v-56 a26 26 0 0 1 52 0 v56 z" fill="#5c3318" />
        )}
      </g>

      {/* Animated Canvas Snowfall */}
      {opts.snowfall !== "none" &&
        Array.from({ length: opts.snowfall === "snowy" ? 65 : 22 }, (_, i) => {
          const baseX = (i * 97 + 23) % 580 + 10;
          const baseY = (i * 73 + 20) % 580;
          const dur =
            (opts.snowfall === "snowy" ? 3.6 : 5.8) + ((i * 13) % 5) * 0.85;
          const offset = ((i * 19) % 10) * 0.7;
          const sway = (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5);
          const r = i % 4 === 0 ? 3.2 : i % 2 === 0 ? 2.3 : 1.6;
          return (
            <circle
              key={i}
              cx={baseX}
              cy={baseY}
              r={r}
              fill="#ffffff"
              opacity={0.55 + (i % 4) * 0.12}
            >
              <animate
                attributeName="cy"
                from="-12"
                to="612"
                dur={`${dur.toFixed(2)}s`}
                begin={`-${offset.toFixed(2)}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="cx"
                values={`${baseX};${baseX + sway};${baseX};${baseX - sway};${baseX}`}
                dur={`${(dur * 0.9).toFixed(2)}s`}
                begin={`-${offset.toFixed(2)}s`}
                repeatCount="indefinite"
              />
            </circle>
          );
        })}

      {/* Placed Sweets Stickers */}
      {sweets.map((s) => {
        const isSel = selectedId === s.id;
        return (
          <g
            key={s.id}
            transform={`translate(${s.x} ${s.y}) rotate(${s.rotation || 0}) scale(${s.flip ? -s.scale : s.scale} ${s.scale})`}
            className="cursor-move"
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelectSweet?.(s.id, e);
            }}
          >
            {isSel && (
              <circle
                cx="0"
                cy="0"
                r="24"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeDasharray="4 4"
              />
            )}
            <StickerGlyph type={s.type} />
          </g>
        );
      })}
    </svg>
  );
}

function ThumbTile({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-2 text-center transition-all ${
        active
          ? "border-[#0369a1] bg-[#0369a1]/10 text-[#0a1d36] shadow-sm"
          : "border-transparent bg-white/60 text-[#0a1d36]/75 hover:border-[#7dd3fc] hover:bg-white"
      }`}
    >
      <span className="grid h-14 w-full place-items-center overflow-hidden rounded-lg">
        {children}
      </span>
      <span className="text-[0.72rem] font-medium leading-tight">{label}</span>
    </button>
  );
}

export function GingerbreadStudio({ id }: { id?: string }) {
  const existing = id ? getCreation(id) : undefined;
  const [recordId, setRecordId] = useState(() => existing?.id || uid("gingerbread"));
  const [title, setTitle] = useState(() => existing?.title || "");
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("house");

  const initOpts: GingerbreadOpts = {
    ...DEFAULT_OPTS,
    ...(existing?.data as Partial<GingerbreadOpts> | undefined),
  };
  const initSweets = (existing?.data?.__stickers as PlacedSweet[] | undefined) || [];

  const [history, setHistory] = useState<{ opts: GingerbreadOpts; sweets: PlacedSweet[] }[]>([
    { opts: initOpts, sweets: initSweets },
  ]);
  const [redoStack, setRedoStack] = useState<{ opts: GingerbreadOpts; sweets: PlacedSweet[] }[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOff, setShowOff] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef<string | null>(null);

  const current = history[history.length - 1];
  const challenges = ALL_CHALLENGES.filter((c) => c.workshop === "Gingerbread Bakery");

  useEffect(() => {
    document.title = "Decorate a Gingerbread House · FROST";
  }, []);

  const evaluate = (opts: GingerbreadOpts, sweets: PlacedSweet[]) => {
    const passed: string[] = [];
    if (sweets.length >= 12) passed.push("sweet");
    if (opts.structure === "castle" && opts.door === "candycane") passed.push("castle");
    if (opts.path === "chocolate") passed.push("path");
    if (passed.length > 0) {
      const newly = completeChallenges(passed);
      setCompletedChallenges(listCompletedChallenges());
      if (newly.length > 0) {
        frostAudio.playTone("sparkle");
        setStatus("You did it! Earned a star for your sticker book!");
        window.setTimeout(() => setStatus(null), 3200);
      }
    }
  };

  const commit = (opts: GingerbreadOpts, sweets: PlacedSweet[]) => {
    setHistory((prev) => [...prev.slice(-24), { opts, sweets }]);
    setRedoStack([]);
    evaluate(opts, sweets);
    frostAudio.playTone("pop");
  };

  const updateOpts = (patch: Partial<GingerbreadOpts>) => {
    commit({ ...current.opts, ...patch }, current.sweets);
  };

  const addSweet = (type: string) => {
    if (current.sweets.length >= 30) {
      setStatus("That's lots of sweets! Remove a few to add more.");
      return;
    }
    const created: PlacedSweet = {
      id: uid("sw"),
      type,
      x: Math.round(210 + Math.random() * 180),
      y: Math.round(220 + Math.random() * 210),
      scale: 0.9,
      flip: false,
    };
    setSelectedId(created.id);
    commit(current.opts, [...current.sweets, created]);
  };

  const undo = () => {
    if (history.length <= 1) return;
    const popped = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, popped]);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setHistory((prev) => [...prev, next]);
  };

  const reset = () => {
    setSelectedId(null);
    commit(DEFAULT_OPTS, []);
  };

  const surprise = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const opts: GingerbreadOpts = {
      structure: pick(["cottage", "townhouse", "chalet", "castle"]),
      roofTile: pick(["plain", "candy", "chocolate", "wafers", "sweeties"]),
      roofIcing: pick(["drippy", "scallops", "snow", "zigzag"]),
      wallIcing: pick(["piping", "dots", "swirls"]),
      door: pick(["arched", "square", "candycane", "chocolate"]),
      windowShape: pick(["square", "round", "heart", "star"]),
      lightsInside: "glowing",
      path: pick(["gumdrops", "stones", "chocolate"]),
      trees: pick(["couple", "forest"]),
      sky: pick(["night", "dusk", "aurora"]),
      snowfall: "snowy",
    };
    const sweets: PlacedSweet[] = Array.from({ length: 12 }, (_, i) => ({
      id: uid("sw"),
      type: pick(GINGERBREAD_STICKERS).id,
      x: 205 + (i % 4) * 62,
      y: 235 + Math.floor(i / 4) * 78,
      scale: 0.85,
    }));
    commit(opts, sweets);
    frostAudio.playTone("sparkle");
  };

  const handleSave = async () => {
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 20));
    let thumb: string | undefined;
    if (svgRef.current) {
      try {
        thumb = await svgElementToPngDataUrl(svgRef.current, 800, 800);
      } catch {
        // ignore
      }
    }
    const saved = saveCreation({
      id: recordId,
      kind: "gingerbread",
      title: title.trim() || "Sugarplum Cottage",
      data: { ...current.opts, __stickers: current.sweets },
      thumbnail: thumb,
    });
    setRecordId(saved.id);
    const unlocked = unlockSticker("made:gingerbread");
    evaluate(current.opts, current.sweets);
    frostAudio.playTone("sparkle");
    setStatus(unlocked ? "Saved & unlocked Gingerbread Bakery badge!" : "Saved to My Creations!");
    window.setTimeout(() => setStatus(null), 3200);
  };

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 20));
    const png = await svgElementToPngDataUrl(svgRef.current, 1000, 1000);
    triggerDownload(png, `${(title || "gingerbread-house").toLowerCase().replace(/\s+/g, "-")}.png`);
    frostAudio.playTone("chime");
  };

  const handleShare = async () => {
    await handleSave();
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("Saved & link copied!");
    } catch {
      setStatus("Saved to My Creations!");
    }
    window.setTimeout(() => setStatus(null), 3000);
  };

  const handleDragMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(20, Math.min(580, ((e.clientX - rect.left) / rect.width) * 600));
    const y = Math.max(20, Math.min(580, ((e.clientY - rect.top) / rect.height) * 600));
    const targetId = draggingRef.current;
    setHistory((prev) => {
      const copy = [...prev];
      const top = copy[copy.length - 1];
      copy[copy.length - 1] = {
        ...top,
        sweets: top.sweets.map((s) => (s.id === targetId ? { ...s, x, y } : s)),
      };
      return copy;
    });
  };

  const selectedSweet = current.sweets.find((s) => s.id === selectedId);

  return (
    <div className="frost-stripes-fjord frost-grain relative min-h-[100dvh] text-snow">
      <StudioHeader back="/playground" backLabel="The village" title="Decorate a Gingerbread House" />

      <main className="mx-auto max-w-[1380px] px-4 pb-16 pt-6 sm:px-8">
        {/* Upper Row: Pip the Elf + Action Toolbar */}
        <div className="mb-6 flex flex-col-reverse items-center justify-between gap-4 lg:flex-row">
          <div className="flex justify-center lg:justify-start">
            <FrostElf
              size={72}
              message={TIPS[tipIndex % TIPS.length]}
              onClick={() => setTipIndex((i) => i + 1)}
            />
          </div>

          <div className="flex-1 text-center">
            <p className="caps text-[0.58rem] text-aurora">The Gingerbread Bakery</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              {[
                { label: "Undo", Icon: Undo2, onClick: undo, disabled: history.length <= 1 },
                { label: "Redo", Icon: Redo2, onClick: redo, disabled: redoStack.length === 0 },
                { label: "Reset", Icon: RotateCcw, onClick: reset },
                { label: "Surprise", Icon: Dices, onClick: surprise },
                { label: "Show Off", Icon: Eye, onClick: () => setShowOff(true) },
                { label: "Download", Icon: Download, onClick: handleDownload },
                { label: "Share", Icon: Share2, onClick: handleShare },
                { label: "Save", Icon: Save, onClick: handleSave, primary: true },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  disabled={btn.disabled}
                  onClick={btn.onClick}
                  className="group flex w-14 flex-col items-center gap-1 disabled:opacity-35"
                >
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-full border-2 shadow-md transition-transform group-enabled:group-hover:-translate-y-0.5 ${
                      btn.primary
                        ? "border-brass bg-brass text-glacier"
                        : "border-aurora/35 bg-midnight/80 text-snow hover:border-brass"
                    }`}
                  >
                    <btn.Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <span className="caps text-[0.5rem] text-frost/80">{btn.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {status && (
          <div
            role="status"
            className="mx-auto mb-5 flex max-w-md items-center justify-center gap-2 rounded-full border border-brass/50 bg-brass/20 px-5 py-2 text-xs font-medium text-brass"
          >
            <Star className="h-4 w-4 fill-brass" />
            {status}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          {/* Left Canvas Preview */}
          <section className="flex flex-col items-center lg:sticky lg:top-20">
            <div className="relative w-full max-w-[540px] overflow-hidden rounded-xl border-[6px] border-[#e6f0f9] bg-glacier shadow-2xl">
              {current.opts.snowfall !== "none" && (
                <SnowCanvas
                  density={current.opts.snowfall === "snowy" ? 1.35 : 0.4}
                  className="z-30"
                />
              )}
              <div className="relative z-20">
                <GingerbreadHouseSvg
                  opts={current.opts}
                  sweets={current.sweets}
                  selectedId={selectedId}
                  svgRef={svgRef}
                  onSelectSweet={(sid, e) => {
                    setSelectedId(sid);
                    if (sid && e) {
                      draggingRef.current = sid;
                      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
                    }
                  }}
                  onDragMove={handleDragMove}
                  onDragEnd={() => {
                    draggingRef.current = null;
                  }}
                />
              </div>
            </div>

            {selectedSweet && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-aurora/30 bg-midnight/90 px-4 py-2 text-xs">
                <span className="text-brass">Selected sweet</span>
                <label className="flex items-center gap-1.5">
                  <span>Size</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={selectedSweet.scale}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      commit(
                        current.opts,
                        current.sweets.map((s) => (s.id === selectedSweet.id ? { ...s, scale: val } : s))
                      );
                    }}
                    className="w-20 accent-brass"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    commit(
                      current.opts,
                      current.sweets.map((s) =>
                        s.id === selectedSweet.id
                          ? { ...s, rotation: ((s.rotation || 0) - 15 + 360) % 360 }
                          : s
                      )
                    )
                  }
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 px-2 py-1"
                  title="Rotate left"
                  aria-label="Rotate left"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    commit(
                      current.opts,
                      current.sweets.map((s) =>
                        s.id === selectedSweet.id
                          ? { ...s, rotation: ((s.rotation || 0) + 15) % 360 }
                          : s
                      )
                    )
                  }
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 px-2 py-1"
                  title="Rotate right"
                  aria-label="Rotate right"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    commit(
                      current.opts,
                      current.sweets.map((s) =>
                        s.id === selectedSweet.id ? { ...s, flip: !s.flip } : s
                      )
                    )
                  }
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 px-2 py-1"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commit(
                      current.opts,
                      current.sweets.filter((s) => s.id !== selectedSweet.id)
                    );
                    setSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-cranberry/50 px-2 py-1 text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            )}
          </section>

          {/* Right Frosted Ice Customizer Panel */}
          <div className="flex flex-col gap-5">
            <section className="rounded-xl bg-[#e6f0f9] p-5 text-[#0a1d36] shadow-2xl sm:p-6">
              <label htmlFor="gb-house-name" className="caps block text-[0.58rem] text-[#0369a1]">
                Name your house
              </label>
              <input
                id="gb-house-name"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sugarplum Cottage, Crumb Hall..."
                className="mt-2 w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-4 py-2.5 font-display text-xl italic text-[#0a1d36] placeholder:text-[#0a1d36]/40"
              />

              {/* 5 Category Tabs */}
              <div className="mt-4 grid grid-cols-5 gap-1.5 border-b border-[#0c4a6e]/15 pb-4">
                {TABS.map(({ id: tid, label, Icon }) => {
                  const active = tab === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setTab(tid)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2.5 transition-colors ${
                        active
                          ? "bg-[#0369a1] text-white shadow"
                          : "bg-white/60 text-[#0a1d36]/75 hover:bg-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="caps text-[0.52rem]">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              <div className="mt-5 space-y-6">
                {tab === "house" && (
                  <div>
                    <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Pick a house</p>
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          { id: "cottage", label: "Cottage" },
                          { id: "townhouse", label: "Townhouse" },
                          { id: "chalet", label: "Chalet" },
                          { id: "castle", label: "Candy castle" },
                        ] as const
                      ).map((h) => (
                        <ThumbTile
                          key={h.id}
                          label={h.label}
                          active={current.opts.structure === h.id}
                          onClick={() => updateOpts({ structure: h.id })}
                        >
                          <svg viewBox="0 0 100 70" className="h-full w-full">
                            {h.id === "townhouse" ? (
                              <>
                                <rect x="34" y="24" width="32" height="40" fill="#b56e3a" />
                                <polygon points="30,24 50,8 70,24" fill="#8a4e24" />
                              </>
                            ) : h.id === "castle" ? (
                              <>
                                <rect x="20" y="28" width="14" height="36" fill="#b56e3a" />
                                <polygon points="18,28 27,12 36,28" fill="#f472b6" />
                                <rect x="34" y="30" width="44" height="34" fill="#b56e3a" />
                                <polygon points="30,30 56,12 82,30" fill="#8a4e24" />
                              </>
                            ) : h.id === "chalet" ? (
                              <>
                                <rect x="22" y="36" width="56" height="28" fill="#b56e3a" />
                                <polygon points="16,36 50,10 84,36" fill="#8a4e24" />
                              </>
                            ) : (
                              <>
                                <rect x="28" y="32" width="44" height="32" fill="#b56e3a" />
                                <polygon points="22,32 50,10 78,32" fill="#8a4e24" />
                              </>
                            )}
                          </svg>
                        </ThumbTile>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "roof" && (
                  <>
                    <div>
                      <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Roof tiles</p>
                      <div className="grid grid-cols-3 gap-2.5">
                        {(
                          [
                            { id: "plain", label: "Plain biscuit" },
                            { id: "candy", label: "Candy tiles" },
                            { id: "chocolate", label: "Chocolate" },
                            { id: "wafers", label: "Wafers" },
                            { id: "sweeties", label: "Sweeties" },
                          ] as const
                        ).map((rt) => (
                          <ThumbTile
                            key={rt.id}
                            label={rt.label}
                            active={current.opts.roofTile === rt.id}
                            onClick={() => updateOpts({ roofTile: rt.id })}
                          >
                            <svg viewBox="0 0 80 56" className="h-full w-full">
                              <polygon
                                points="10,44 40,12 70,44"
                                fill={
                                  rt.id === "chocolate"
                                    ? "#451a03"
                                    : rt.id === "wafers"
                                    ? "#d99b52"
                                    : "#b56e3a"
                                }
                              />
                              {rt.id === "candy" && (
                                <circle cx="40" cy="28" r="5" fill="#f472b6" />
                              )}
                              {rt.id === "sweeties" && (
                                <>
                                  <circle cx="34" cy="34" r="3" fill="#ef4444" />
                                  <circle cx="46" cy="34" r="3" fill="#22c55e" />
                                  <circle cx="40" cy="24" r="3" fill="#eab308" />
                                </>
                              )}
                            </svg>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Roof icing</p>
                      <div className="grid grid-cols-3 gap-2.5">
                        {(
                          [
                            { id: "drippy", label: "Drippy" },
                            { id: "scallops", label: "Scallops" },
                            { id: "snow", label: "Thick snow" },
                            { id: "zigzag", label: "Zigzag" },
                            { id: "none", label: "None" },
                          ] as const
                        ).map((ri) => (
                          <ThumbTile
                            key={ri.id}
                            label={ri.label}
                            active={current.opts.roofIcing === ri.id}
                            onClick={() => updateOpts({ roofIcing: ri.id })}
                          >
                            <svg viewBox="0 0 80 56" className="h-full w-full">
                              <polygon points="10,44 40,12 70,44" fill="#b56e3a" />
                              {ri.id !== "none" && (
                                <polyline
                                  points="10,44 40,12 70,44"
                                  fill="none"
                                  stroke="#ffffff"
                                  strokeWidth={ri.id === "snow" ? 8 : 4}
                                />
                              )}
                            </svg>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {tab === "walls" && (
                  <>
                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Wall icing</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(["piping", "dots", "swirls", "none"] as const).map((wi) => (
                          <ThumbTile
                            key={wi}
                            label={wi.charAt(0).toUpperCase() + wi.slice(1)}
                            active={current.opts.wallIcing === wi}
                            onClick={() => updateOpts({ wallIcing: wi })}
                          >
                            <div className="h-10 w-12 rounded bg-[#b56e3a] border-2 border-dashed border-white/80" />
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Door</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {(
                          [
                            { id: "plain", label: "Plain", color: "#5c3318" },
                            { id: "arched", label: "Arched", color: "#7c2d12" },
                            { id: "square", label: "Square", color: "#ec4899" },
                            { id: "candycane", label: "Candy cane", color: "#15803d" },
                            { id: "chocolate", label: "Chocolate", color: "#451a03" },
                          ] as const
                        ).map((dr) => (
                          <ThumbTile
                            key={dr.id}
                            label={dr.label}
                            active={current.opts.door === dr.id}
                            onClick={() => updateOpts({ door: dr.id })}
                          >
                            <div
                              className="h-10 w-7 rounded-t-full border-2 border-white"
                              style={{ backgroundColor: dr.color }}
                            />
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Windows</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {(
                          [
                            { id: "plain", label: "Plain" },
                            { id: "square", label: "Square" },
                            { id: "round", label: "Round" },
                            { id: "heart", label: "Heart" },
                            { id: "star", label: "Star" },
                          ] as const
                        ).map((win) => (
                          <ThumbTile
                            key={win.id}
                            label={win.label}
                            active={current.opts.windowShape === win.id}
                            onClick={() => updateOpts({ windowShape: win.id })}
                          >
                            <span className="text-lg">
                              {win.id === "round" ? "⚪" : win.id === "heart" ? "💛" : win.id === "star" ? "⭐" : "🪟"}
                            </span>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Lights inside</p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <ThumbTile
                          label="Glowing"
                          active={current.opts.lightsInside === "glowing"}
                          onClick={() => updateOpts({ lightsInside: "glowing" })}
                        >
                          <div className="h-10 w-10 rounded border-4 border-white bg-[#fde047]" />
                        </ThumbTile>
                        <ThumbTile
                          label="Dark"
                          active={current.opts.lightsInside === "dark"}
                          onClick={() => updateOpts({ lightsInside: "dark" })}
                        >
                          <div className="h-10 w-10 rounded border-4 border-white bg-[#1e293b]" />
                        </ThumbTile>
                      </div>
                    </div>
                  </>
                )}

                {tab === "sweets" && (
                  <div>
                    <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">The sweetie jar</p>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {GINGERBREAD_STICKERS.map((sw) => (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() => addSweet(sw.id)}
                          className="flex flex-col items-center gap-1 rounded-xl border border-transparent bg-white/70 p-2 text-center text-[0.68rem] text-[#0a1d36] transition-all hover:border-[#0369a1] hover:bg-white"
                        >
                          <StickerPreviewIcon type={sw.id} />
                          <span className="line-clamp-2 leading-tight">{sw.label}</span>
                        </button>
                      ))}
                    </div>
                    <p className="mt-4 text-xs italic text-[#0a1d36]/65">
                      Tap to add, then drag it into place. Tap it to resize, flip or remove.
                    </p>
                  </div>
                )}

                {tab === "garden" && (
                  <>
                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Path</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(
                          [
                            { id: "gumdrops", label: "Gumdrops" },
                            { id: "stones", label: "Candy stones" },
                            { id: "chocolate", label: "Chocolate" },
                            { id: "none", label: "None" },
                          ] as const
                        ).map((pt) => (
                          <ThumbTile
                            key={pt.id}
                            label={pt.label}
                            active={current.opts.path === pt.id}
                            onClick={() => updateOpts({ path: pt.id })}
                          >
                            <span className="text-lg">
                              {pt.id === "chocolate" ? "🍫" : pt.id === "stones" ? "🌈" : pt.id === "gumdrops" ? "🍬" : "⬜"}
                            </span>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Trees</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "none", label: "None" },
                            { id: "couple", label: "A couple" },
                            { id: "forest", label: "Forest" },
                          ] as const
                        ).map((tr) => (
                          <ThumbTile
                            key={tr.id}
                            label={tr.label}
                            active={current.opts.trees === tr.id}
                            onClick={() => updateOpts({ trees: tr.id })}
                          >
                            <span className="text-lg">{tr.id === "none" ? "⬜" : tr.id === "couple" ? "🌲🌲" : "🌲🌲🌲"}</span>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Sky</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(
                          [
                            { id: "night", label: "Starry night", bg: "linear-gradient(#0b172c, #2d4363)" },
                            { id: "dusk", label: "Pink dusk", bg: "linear-gradient(#3b1d4a, #a25478)" },
                            { id: "day", label: "Snowy day", bg: "linear-gradient(#7dd3fc, #e0f2fe)" },
                            { id: "aurora", label: "Northern lights", bg: "linear-gradient(#051b24, #0d9488)" },
                          ] as const
                        ).map((sk) => (
                          <ThumbTile
                            key={sk.id}
                            label={sk.label}
                            active={current.opts.sky === sk.id}
                            onClick={() => updateOpts({ sky: sk.id })}
                          >
                            <div className="h-10 w-full rounded" style={{ background: sk.bg }} />
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Snowfall</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "none", label: "None" },
                            { id: "little", label: "A little" },
                            { id: "snowy", label: "Snowy" },
                          ] as const
                        ).map((sn) => (
                          <ThumbTile
                            key={sn.id}
                            label={sn.label}
                            active={current.opts.snowfall === sn.id}
                            onClick={() => updateOpts({ snowfall: sn.id })}
                          >
                            <span className="text-lg">{sn.id === "none" ? "🌑" : sn.id === "little" ? "❄️" : "❄️❄️"}</span>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>

            <ChallengePanel challenges={challenges} completedIds={completedChallenges} />
          </div>
        </div>
      </main>

      {/* Show Off Modal */}
      <AnimatePresence>
        {showOff && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="frost-stripes-fjord fixed inset-0 z-[90] flex flex-col items-center justify-center p-6"
          >
            <button
              type="button"
              onClick={() => setShowOff(false)}
              aria-label="Close showcase"
              className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-snow text-glacier shadow-lg"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="font-display mb-4 text-center text-4xl text-snow">
              {title || "Sugarplum Cottage"}
            </p>
            <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border-[8px] border-[#e6f0f9] shadow-2xl">
              {current.opts.snowfall !== "none" && (
                <SnowCanvas
                  density={current.opts.snowfall === "snowy" ? 1.35 : 0.4}
                  className="z-30"
                />
              )}
              <div className="relative z-20">
                <GingerbreadHouseSvg opts={current.opts} sweets={current.sweets} />
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownload}
              className="caps mt-6 inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-xs font-semibold text-glacier"
            >
              <Sparkles className="h-4 w-4" />
              Download PNG Keepsake
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
