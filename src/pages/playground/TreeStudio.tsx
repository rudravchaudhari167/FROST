import React, { useEffect, useRef, useState } from "react";
import {
  Dices,
  Download,
  Eye,
  FlipHorizontal2,
  Gift,
  Home,
  Lightbulb,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  Sparkles,
  Star,
  Trash2,
  TreePine,
  Undo2,
  X,
} from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { ChallengePanel } from "../../components/ChallengePanel";
import { FrostElf } from "../../components/FrostElf";
import {
  StickerGlyph,
  StickerPreviewIcon,
  TREE_BAUBLES,
  TREE_GIFTS,
  TREE_ORNAMENTS,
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

type TreeTab = "tree" | "lights" | "baubles" | "ornaments" | "topper" | "presents" | "room";
type TreeShape = "classic" | "slim" | "plump" | "wild" | "tabletop";
type TreeSize = "small" | "medium" | "large";
type TreeColorId = "fir" | "pine" | "spruce" | "fresh" | "snowy" | "candy";
type FairyLightsId = "none" | "warm" | "rainbow" | "redgold" | "icy";
type RoomLightId = "day" | "evening" | "off";
type GarlandId = "gold" | "ribbon" | "silver" | "popcorn" | "none";
type TopperId = "star" | "angel" | "bow" | "snowflake" | "heart" | "none";
type UnderPresentsId = "none" | "couple" | "pile";
type WallpaperId = "berry" | "forest" | "cream" | "midnight";
type WindowSnowId = "none" | "little" | "snowy" | "blizzard";

export interface TreeOpts {
  shape: TreeShape;
  size: TreeSize;
  color: TreeColorId;
  lights: FairyLightsId;
  roomLight: RoomLightId;
  garland: GarlandId;
  topper: TopperId;
  underPresents: UnderPresentsId;
  wallpaper: WallpaperId;
  windowSnow: WindowSnowId;
}

interface PlacedTreeItem {
  id: string;
  type: string;
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  flip?: boolean;
}

interface HistorySnapshot {
  opts: TreeOpts;
  items: PlacedTreeItem[];
}

const DEFAULT_OPTS: TreeOpts = {
  shape: "classic",
  size: "large",
  color: "fir",
  lights: "warm",
  roomLight: "evening",
  garland: "gold",
  topper: "star",
  underPresents: "couple",
  wallpaper: "midnight",
  windowSnow: "snowy",
};

const TREE_PALETTES: Record<
  TreeColorId,
  { label: string; main: string; shade: string; swatch: string }
> = {
  fir: { label: "Fir green", main: "#1b5936", shade: "#144529", swatch: "#1b5936" },
  pine: { label: "Deep pine", main: "#0f3d28", shade: "#092a1b", swatch: "#0f3d28" },
  spruce: { label: "Blue spruce", main: "#2c6d7a", shade: "#1f535e", swatch: "#2c6d7a" },
  fresh: { label: "Fresh green", main: "#468c3d", shade: "#346e2d", swatch: "#468c3d" },
  snowy: { label: "Snowy", main: "#e6f0f8", shade: "#c5d9ea", swatch: "#e6f0f8" },
  candy: { label: "Candy", main: "#e59cb6", shade: "#cf7d9b", swatch: "#e59cb6" },
};

const WALLPAPER_PALETTES: Record<
  WallpaperId,
  { label: string; a: string; b: string }
> = {
  berry: { label: "Berry stripes", a: "#6f141b", b: "#7e1921" },
  forest: { label: "Forest green", a: "#0d301d", b: "#133d26" },
  cream: { label: "Warm cream", a: "#ede3d0", b: "#e3d6c1" },
  midnight: { label: "Midnight blue", a: "#0f1e3a", b: "#142648" },
};

const TIPS = [
  "Turn the room lighting to 'Lights off' to see the fairy lights really sparkle!",
  "Tap any bauble or ornament to add it, then drag it right onto a branch.",
  "Select a bauble on the tree to make it bigger, turn it, flip it, or remove it.",
  "Try Blizzard snow outside the window paired with warm fireplace glow!",
];

const TABS: { id: TreeTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "tree", label: "Tree", Icon: TreePine },
  { id: "lights", label: "Lights", Icon: Lightbulb },
  {
    id: "baubles",
    label: "Baubles",
    Icon: ({ className }) => (
      <span className={`inline-block rounded-full border-2 border-current ${className}`} />
    ),
  },
  {
    id: "ornaments",
    label: "Ornaments",
    Icon: ({ className }) => <span className={`font-serif text-base leading-none ${className}`}>J</span>,
  },
  { id: "topper", label: "Topper", Icon: Star },
  { id: "presents", label: "Presents", Icon: Gift },
  { id: "room", label: "Room", Icon: Home },
];

function getTreeGeometry(shape: TreeShape, size: TreeSize) {
  const sizeScale = size === "small" ? 0.78 : size === "medium" ? 0.91 : 1.04;
  const isTabletop = shape === "tabletop";
  const baseScale = isTabletop ? sizeScale * 0.62 : sizeScale;
  const widthFactor = shape === "slim" ? 0.66 : shape === "plump" ? 1.24 : 1;
  const cx = 365;
  const baseY = isTabletop ? 402 : 478;
  const treeH = 310 * baseScale;
  const topY = baseY - treeH;
  const halfW = 135 * baseScale * widthFactor;
  return { cx, baseY, topY, halfW, treeH, isTabletop, baseScale };
}

function TreeRoomSceneSvg({
  opts,
  items,
  selectedId,
  svgRef,
  onSelectItem,
  onDragMove,
  onDragEnd,
}: {
  opts: TreeOpts;
  items: PlacedTreeItem[];
  selectedId?: string | null;
  svgRef?: React.RefObject<SVGSVGElement>;
  onSelectItem?: (id: string | null, e?: React.PointerEvent<Element>) => void;
  onDragMove?: (e: React.PointerEvent<SVGSVGElement>) => void;
  onDragEnd?: () => void;
}) {
  const wall = WALLPAPER_PALETTES[opts.wallpaper];
  const treeCol = TREE_PALETTES[opts.color];
  const { cx, baseY, topY, halfW, treeH, isTabletop } = getTreeGeometry(opts.shape, opts.size);

  const snowCount =
    opts.windowSnow === "blizzard"
      ? 60
      : opts.windowSnow === "snowy"
      ? 30
      : opts.windowSnow === "little"
      ? 12
      : 0;

  const bulbPalette =
    opts.lights === "rainbow"
      ? ["#fb7185", "#fbbf24", "#34d399", "#38bdf8", "#a78bfa"]
      : opts.lights === "redgold"
      ? ["#ef4444", "#fbbf24", "#dc2626", "#fde047"]
      : opts.lights === "icy"
      ? ["#e0f2fe", "#7dd3fc", "#38bdf8", "#bae6fd"]
      : ["#fef08a", "#fde047", "#fbbf24"];

  // 4-tier points for lights & garland draping
  const tiers = [0.28, 0.49, 0.71, 0.92];
  const lightPoints: Array<[number, number]> = [];
  tiers.forEach((t, rIdx) => {
    const ty = topY + treeH * t;
    const rowHalf = halfW * t * 0.88;
    const cols = rIdx + 2;
    for (let c = 0; c < cols; c++) {
      const f = cols === 1 ? 0 : (c / (cols - 1)) * 2 - 1;
      lightPoints.push([cx + f * rowHalf, ty + (1 - Math.abs(f)) * 10]);
    }
  });

  const renderTreeBody = () => {
    if (opts.shape === "wild") {
      // Jagged pine boughs
      return (
        <g>
          {[0.34, 0.56, 0.78, 1].map((t, idx) => {
            const ty = topY + treeH * t;
            const prevY = topY + treeH * (idx === 0 ? 0 : t - 0.32);
            const w = halfW * (0.28 + t * 0.72);
            return (
              <polygon
                key={t}
                points={`${cx},${prevY} ${cx - w},${ty - 10} ${cx - w * 0.68},${ty + 4} ${cx - w * 0.4},${ty - 6} ${cx},${ty + 8} ${cx + w * 0.4},${ty - 6} ${cx + w * 0.68},${ty + 4} ${cx + w},${ty - 10}`}
                fill={idx % 2 === 0 ? treeCol.main : treeCol.shade}
              />
            );
          })}
        </g>
      );
    }

    if (opts.shape === "plump") {
      return (
        <g>
          <path
            d={`M${cx} ${topY} Q${cx - halfW * 1.1} ${topY + treeH * 0.55} ${cx - halfW} ${baseY - 12} Q${cx} ${baseY + 14} ${cx + halfW} ${baseY - 12} Q${cx + halfW * 1.1} ${topY + treeH * 0.55} ${cx} ${topY}Z`}
            fill={treeCol.main}
          />
          <path
            d={`M${cx} ${topY} Q${cx + halfW * 0.35} ${topY + treeH * 0.55} ${cx + halfW} ${baseY - 12} Q${cx + halfW * 0.35} ${baseY + 8} ${cx} ${baseY + 4}Z`}
            fill={treeCol.shade}
            opacity="0.35"
          />
        </g>
      );
    }

    // Classic, Slim, or Tabletop 4 tiered evergreen boughs
    return (
      <g>
        {[0.32, 0.54, 0.77, 1].map((t, idx) => {
          const yTop = topY + treeH * (idx === 0 ? 0 : idx * 0.21);
          const yBot = topY + treeH * t;
          const w = halfW * (0.28 + t * 0.72);
          return (
            <g key={t}>
              <polygon
                points={`${cx},${yTop} ${cx - w},${yBot} ${cx},${yBot + 10} ${cx + w},${yBot}`}
                fill={idx % 2 === 0 ? treeCol.main : treeCol.shade}
              />
              <polygon
                points={`${cx},${yTop} ${cx},${yBot + 10} ${cx + w},${yBot}`}
                fill="#000000"
                opacity="0.06"
              />
            </g>
          );
        })}
        {/* Subtle needle chevrons */}
        {[
          [-18, 0.35], [14, 0.44], [-32, 0.6], [28, 0.65], [-16, 0.8], [40, 0.84],
        ].map(([dx, ty], idx) => (
          <path
            key={idx}
            d={`M${cx + dx - 6} ${topY + treeH * ty} l6 6 6 -6`}
            stroke="#000000"
            strokeOpacity="0.14"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 800 580"
      className="block h-auto w-full touch-none select-none"
      onPointerDown={() => onSelectItem?.(null)}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
    >
      <defs>
        <pattern id="trWallpaper" width="44" height="40" patternUnits="userSpaceOnUse">
          <rect width="22" height="40" fill={wall.a} />
          <rect x="22" width="22" height="40" fill={wall.b} />
        </pattern>
        <clipPath id="trWindowClip">
          <rect x="520" y="156" width="168" height="232" />
        </clipPath>
        <radialGradient id="trHearthGlow" cx="50%" cy="65%" r="55%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="trTreeGlow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor={bulbPalette[0]} stopOpacity="0.4" />
          <stop offset="100%" stopColor={bulbPalette[0]} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Living Room Wallpaper */}
      <rect width="800" height="480" fill="url(#trWallpaper)" />

      {/* Framed Painting above Fireplace */}
      <g transform="translate(220 26)">
        <rect x="-42" y="-26" width="84" height="58" rx="3" fill="#ca8a04" />
        <rect x="-35" y="-19" width="70" height="44" fill="#1e3a5f" />
        <path d="M-35 25 L-10 2 L12 18 L28 6 L35 25Z" fill="#e2e8f0" />
      </g>

      {/* Night Window looking outdoors */}
      <g>
        <rect x="506" y="142" width="196" height="260" fill="#334155" rx="3" />
        <g clipPath="url(#trWindowClip)">
          <rect x="520" y="156" width="168" height="232" fill="#0d1e3a" />
          <circle cx="648" cy="204" r="19" fill="#fef3c7" opacity="0.92" />
          <path d="M518 338 Q604 318 692 344 L692 392 L518 392Z" fill="#dbeafe" />
          <polygon points="558,342 544,296 572,296" fill="#0f3d2e" />
          <polygon points="558,342 540,342 558,284 576,342" fill="#14532d" />
          {/* Live Falling Snow Outside Window */}
          {Array.from({ length: snowCount }, (_, i) => {
            const bx = 524 + ((i * 29) % 160);
            const by = 160 + ((i * 43) % 220);
            const dur = (opts.windowSnow === "blizzard" ? 2.2 : 4.2) + (i % 4) * 0.7;
            const offset = ((i * 17) % 10) * 0.5;
            const r = i % 3 === 0 ? 2.6 : 1.7;
            return (
              <circle key={i} cx={bx} cy={by} r={r} fill="#ffffff" opacity="0.88">
                <animate
                  attributeName="cy"
                  from="154"
                  to="392"
                  dur={`${dur.toFixed(2)}s`}
                  begin={`-${offset.toFixed(2)}s`}
                  repeatCount="indefinite"
                />
                {opts.windowSnow === "blizzard" && (
                  <animate
                    attributeName="cx"
                    values={`${bx};${bx - 22};${bx}`}
                    dur={`${dur.toFixed(2)}s`}
                    begin={`-${offset.toFixed(2)}s`}
                    repeatCount="indefinite"
                  />
                )}
              </circle>
            );
          })}
        </g>
        {/* Window Panes */}
        <rect x="601" y="156" width="6" height="232" fill="#e2e8f0" />
        <rect x="520" y="268" width="168" height="6" fill="#e2e8f0" />
        <rect x="502" y="388" width="204" height="14" rx="2" fill="#e2e8f0" />
        {/* Curtains & Rod */}
        <path d="M500 132 H542 L532 412 H496Z" fill="#991b1b" />
        <path d="M666 132 H708 L712 412 H676Z" fill="#991b1b" />
        <rect x="486" y="122" width="236" height="10" rx="5" fill="#92400e" />
      </g>

      {/* Cozy Armchair Right */}
      <g transform="translate(658 430)">
        <rect x="-56" y="-42" width="112" height="84" rx="18" fill="#14532d" />
        <rect x="-18" y="-22" width="38" height="44" rx="8" fill="#e8b86d" transform="rotate(-12)" />
        <rect x="-66" y="6" width="132" height="46" rx="12" fill="#166534" />
      </g>

      {/* Wooden Floorboards */}
      <rect y="476" width="800" height="104" fill="#4e301d" />
      {[120, 260, 410, 560, 700].map((fx) => (
        <line key={fx} x1={fx} y1="476" x2={fx - 24} y2="580" stroke="#3c2314" strokeWidth="2" />
      ))}

      {/* Hearth Fireplace Left */}
      <g transform="translate(105 478)">
        <ellipse cx="0" cy="-65" rx="115" ry="95" fill="url(#trHearthGlow)" />
        <rect x="-86" y="-182" width="172" height="182" fill="#7c533c" />
        <rect x="-56" y="-142" width="112" height="142" fill="#140c09" />
        {/* Fire Flames */}
        <path d="M-36 0 Q-28 -58 -10 -28 Q0 -75 18 -34 Q32 -52 38 0Z" fill="#d97706" />
        <path d="M-20 0 Q-12 -36 0 -18 Q10 -46 22 0Z" fill="#fde047" />
        {/* Mantel & Stockings */}
        <rect x="-98" y="-200" width="196" height="22" rx="4" fill="#e2e8f0" />
        <path d="M-86 -184 Q-30 -164 25 -184 Q60 -196 86 -180" fill="none" stroke="#166534" strokeWidth="10" strokeLinecap="round" />
        {[
          { x: -56, col: "#991b1b" },
          { x: 0, col: "#14532d" },
          { x: 56, col: "#e2e8f0" },
        ].map((st) => (
          <g key={st.x} transform={`translate(${st.x} -178)`}>
            <path d="M-10 0 H12 V32 Q12 46 26 48 Q30 60 12 62 Q-10 62 -10 42Z" fill={st.col} />
            <rect x="-13" y="-4" width="28" height="10" rx="3" fill="#ffffff" />
          </g>
        ))}
      </g>

      {/* Oval Braided Holiday Rug */}
      <ellipse cx={cx} cy="534" rx="220" ry="38" fill="#881319" />
      <ellipse
        cx={cx}
        cy="534"
        rx="202"
        ry="31"
        fill="none"
        stroke="#e8b86d"
        strokeWidth="3"
        strokeDasharray="10 8"
      />

      {/* Tree Ambient Light Glow when fairy lights on */}
      {opts.lights !== "none" && (
        <ellipse cx={cx} cy={topY + treeH * 0.56} rx={halfW * 1.15} ry={treeH * 0.56} fill="url(#trTreeGlow)" />
      )}

      {/* Room Lighting Dim Overlay behind illuminated tree */}
      {opts.roomLight !== "day" && (
        <rect
          width="800"
          height="580"
          fill="#020617"
          opacity={opts.roomLight === "off" ? 0.56 : 0.14}
          pointerEvents="none"
        />
      )}

      {/* Tabletop Pedestal if shape === 'tabletop' */}
      {isTabletop && (
        <g transform={`translate(${cx} 418)`}>
          <rect x="-10" y="6" width="20" height="72" fill="#5c3422" />
          <ellipse cx="0" cy="78" rx="46" ry="11" fill="#7c4728" />
          <ellipse cx="0" cy="6" rx="76" ry="16" fill="#92400e" />
        </g>
      )}

      {/* Tree Trunk & Festive Pot */}
      <rect x={cx - 12} y={baseY - 6} width="24" height="32" fill="#5c3422" />
      <path d={`M${cx - 32} ${baseY + 20} H${cx + 32} L${cx + 25} ${baseY + 46} H${cx - 25}Z`} fill="#991b1b" />
      <rect x={cx - 35} y={baseY + 16} width="70" height="8" rx="3" fill="#e8b86d" />

      {/* Main Christmas Tree Body */}
      {renderTreeBody()}

      {/* Garlands draped cleanly across tree */}
      {opts.garland !== "none" &&
        [0.34, 0.56, 0.78].map((t) => {
          const gy = topY + treeH * t;
          const gw = halfW * t * 0.84;
          const gColor =
            opts.garland === "gold"
              ? "#fbbf24"
              : opts.garland === "ribbon"
              ? "#dc2626"
              : opts.garland === "silver"
              ? "#e2e8f0"
              : "#fef3c7";
          return (
            <path
              key={t}
              d={`M${cx - gw} ${gy - 10} Q${cx} ${gy + 22} ${cx + gw} ${gy - 10}`}
              fill="none"
              stroke={gColor}
              strokeWidth={opts.garland === "silver" || opts.garland === "popcorn" ? 6 : 5}
              strokeDasharray={
                opts.garland === "silver" || opts.garland === "popcorn" ? "1 9" : undefined
              }
              strokeLinecap="round"
            />
          );
        })}

      {/* Fairy Lights Wire & Glowing Bulbs */}
      {opts.lights !== "none" && (
        <g>
          {[0.3, 0.52, 0.74, 0.92].map((t) => {
            const ly = topY + treeH * t;
            const lw = halfW * t * 0.88;
            return (
              <path
                key={t}
                d={`M${cx - lw} ${ly} Q${cx} ${ly + 16} ${cx + lw} ${ly}`}
                fill="none"
                stroke="#0f172a"
                strokeWidth="1.5"
                opacity="0.45"
              />
            );
          })}
          {lightPoints.map(([lx, ly], i) => {
            const col = bulbPalette[i % bulbPalette.length];
            const glowR = opts.roomLight === "off" ? 13 : 9;
            return (
              <g key={i}>
                <circle cx={lx} cy={ly} r={glowR} fill={col} opacity={opts.roomLight === "off" ? 0.42 : 0.25} />
                <circle cx={lx} cy={ly} r="4.8" fill={col} />
              </g>
            );
          })}
        </g>
      )}

      {/* Under-the-Tree Presents Preset */}
      {opts.underPresents !== "none" && (
        <g transform={`translate(${cx} ${isTabletop ? 520 : baseY + 46})`}>
          {/* Left Couple Boxes */}
          <g transform="translate(-76 -16)">
            <rect x="-18" y="-16" width="36" height="32" rx="3" fill="#166534" />
            <rect x="-3" y="-16" width="6" height="32" fill="#e8b86d" />
            <rect x="-18" y="-3" width="36" height="6" fill="#e8b86d" />
          </g>
          <g transform="translate(76 -14)">
            <rect x="-16" y="-14" width="32" height="28" rx="3" fill="#b91c1c" />
            <rect x="-3" y="-14" width="6" height="28" fill="#ffffff" />
            <rect x="-16" y="-3" width="32" height="6" fill="#ffffff" />
          </g>
          {/* Extra Pile Boxes */}
          {opts.underPresents === "pile" && (
            <>
              <g transform="translate(-124 -8)">
                <rect x="-18" y="-14" width="36" height="28" rx="3" fill="#ec4899" />
                <rect x="-3" y="-14" width="6" height="28" fill="#fffbf7" />
              </g>
              <g transform="translate(124 -8)">
                <rect x="-18" y="-14" width="36" height="28" rx="3" fill="#1d4ed8" />
                <rect x="-3" y="-14" width="6" height="28" fill="#bae6fd" />
              </g>
              <g transform="translate(-26 -4)">
                <rect x="-20" y="-12" width="40" height="24" rx="3" fill="#eab308" />
                <rect x="-3" y="-12" width="6" height="24" fill="#b91c1c" />
              </g>
            </>
          )}
        </g>
      )}

      {/* Tree Topper */}
      {opts.topper !== "none" && (
        <g transform={`translate(${cx} ${topY - 4})`}>
          {opts.topper === "star" && (
            <path
              d="M0 -28 L8 -9 L28 -8 L12 6 L16 26 L0 15 L-16 26 L-12 6 L-28 -8 L-8 -9 Z"
              fill="#fbbf24"
              stroke="#fef08a"
              strokeWidth="2"
            />
          )}
          {opts.topper === "angel" && (
            <g>
              <ellipse cx="-14" cy="-2" rx="13" ry="7" fill="#f8fbff" transform="rotate(-25)" />
              <ellipse cx="14" cy="-2" rx="13" ry="7" fill="#f8fbff" transform="rotate(25)" />
              <polygon points="0,-12 -13,18 13,18" fill="#fef3c7" />
              <circle cx="0" cy="-18" r="8" fill="#fde68a" />
              <ellipse cx="0" cy="-28" rx="10" ry="3" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
            </g>
          )}
          {opts.topper === "bow" && (
            <g>
              <path d="M0 0 L-22 -14 L-18 10 Z M0 0 L22 -14 L18 10 Z" fill="#dc2626" />
              <path d="M-3 4 L-12 24 M3 4 L12 24" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="6" fill="#991b1b" />
            </g>
          )}
          {opts.topper === "snowflake" && (
            <g stroke="#e0f2fe" strokeWidth="3.5" strokeLinecap="round">
              <line x1="0" y1="-22" x2="0" y2="22" />
              <line x1="-19" y1="-11" x2="19" y2="11" />
              <line x1="19" y1="-11" x2="-19" y2="11" />
              <circle cx="0" cy="0" r="5" fill="#bae6fd" stroke="none" />
            </g>
          )}
          {opts.topper === "heart" && (
            <path
              d="M0 18 C-24 2 -24 -18 -9 -18 C-2 -18 0 -11 0 -11 C0 -11 2 -18 9 -18 C24 -18 24 2 0 18Z"
              fill="#e11d48"
              stroke="#fffbf7"
              strokeWidth="2"
            />
          )}
        </g>
      )}

      {/* Draggable Baubles, Ornaments & Presents */}
      {items.map((item) => {
        const isSel = selectedId === item.id;
        return (
          <g
            key={item.id}
            transform={`translate(${item.x} ${item.y}) rotate(${item.rotation || 0}) scale(${item.flip ? -item.scale : item.scale} ${item.scale})`}
            className="cursor-move"
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelectItem?.(item.id, e);
            }}
          >
            {isSel && (
              <circle
                cx="0"
                cy="0"
                r="26"
                fill="none"
                stroke="#e8b86d"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            )}
            <StickerGlyph type={item.type} />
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
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-between gap-2 rounded-xl border-2 p-2.5 text-center transition-all ${
        active
          ? "border-[#0369a1] bg-[#d7eaf9] shadow-sm"
          : "border-[#0c4a6e]/15 bg-white/80 hover:border-[#0369a1]/45 hover:bg-white"
      }`}
    >
      <div className="grid h-12 w-full place-items-center">{children}</div>
      <span className="font-display text-xs leading-tight text-[#0a1d36]">{label}</span>
    </button>
  );
}

export function TreeStudio({ id }: { id?: string }) {
  const existing = id ? getCreation(id) : undefined;

  const parseOpts = (raw?: Record<string, unknown>): TreeOpts => {
    if (!raw) return DEFAULT_OPTS;
    return {
      shape: (raw.shape as TreeShape) || "classic",
      size: (raw.size as TreeSize) || "large",
      color: (raw.color as TreeColorId) || "fir",
      lights: (raw.lights as FairyLightsId) || "warm",
      roomLight:
        (raw.roomLight as RoomLightId) ||
        (raw.lighting === "night" ? "off" : "evening"),
      garland:
        (raw.garland === "cranberry" ? "ribbon" : raw.garland === "snow" ? "popcorn" : (raw.garland as GarlandId)) ||
        "gold",
      topper: (raw.topper as TopperId) || "star",
      underPresents: (raw.underPresents as UnderPresentsId) || "couple",
      wallpaper: (raw.wallpaper as WallpaperId) || "midnight",
      windowSnow: (raw.windowSnow as WindowSnowId) || "snowy",
    };
  };

  const [recordId, setRecordId] = useState(() => existing?.id || uid("tree"));
  const [title, setTitle] = useState(() => existing?.title || "");
  const [tab, setTab] = useState<TreeTab>("tree");
  const [history, setHistory] = useState<HistorySnapshot[]>(() => [
    {
      opts: parseOpts(existing?.data),
      items: ((existing?.data?.__stickers as PlacedTreeItem[]) || []).slice(0, 36),
    },
  ]);
  const [redoStack, setRedoStack] = useState<HistorySnapshot[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOff, setShowOff] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef<string | null>(null);
  const current = history[history.length - 1];
  const challenges = ALL_CHALLENGES.filter((c) => c.workshop === "Christmas Square");

  useEffect(() => {
    document.title = "Christmas Square · Design a Christmas Tree · FROST";
  }, []);

  const evaluate = (opts: TreeOpts, items: PlacedTreeItem[]) => {
    const won: string[] = [];
    if (items.filter((i) => i.type.startsWith("b-")).length >= 10) won.push("ten");
    if (opts.roomLight === "off" && opts.lights !== "none") won.push("glow");
    if (items.filter((i) => i.type.startsWith("g-")).length >= 3) won.push("gifts");
    if (won.length > 0) {
      const newly = completeChallenges(won);
      setCompletedChallenges(listCompletedChallenges());
      if (newly.length > 0) frostAudio.playTone("sparkle");
    }
  };

  const commit = (opts: TreeOpts, items: PlacedTreeItem[]) => {
    setHistory((prev) => [...prev.slice(-24), { opts, items }]);
    setRedoStack([]);
    evaluate(opts, items);
  };

  const updateOpts = (patch: Partial<TreeOpts>) => {
    frostAudio.playTone("pop");
    commit({ ...current.opts, ...patch }, current.items);
  };

  const addItem = (type: string) => {
    if (current.items.length >= 36) {
      setStatus("Your tree is bursting with decorations! Remove one to add more.");
      return;
    }
    const isGift = type.startsWith("g-");
    const created: PlacedTreeItem = {
      id: uid("tr"),
      type,
      x: isGift ? Math.round(230 + Math.random() * 270) : Math.round(315 + Math.random() * 100),
      y: isGift ? Math.round(492 + Math.random() * 34) : Math.round(235 + Math.random() * 185),
      scale: isGift ? 1.05 : 0.9,
      rotation: 0,
      flip: false,
    };
    setSelectedId(created.id);
    frostAudio.playTone("pop");
    commit(current.opts, [...current.items, created]);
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
    const opts: TreeOpts = {
      shape: pick(["classic", "slim", "plump", "wild", "tabletop"]),
      size: pick(["medium", "large"]),
      color: pick(["fir", "pine", "spruce", "fresh", "snowy", "candy"]),
      lights: pick(["warm", "rainbow", "redgold", "icy"]),
      roomLight: pick(["day", "evening", "off"]),
      garland: pick(["gold", "ribbon", "silver", "popcorn"]),
      topper: pick(["star", "angel", "bow", "snowflake", "heart"]),
      underPresents: pick(["couple", "pile"]),
      wallpaper: pick(["berry", "forest", "cream", "midnight"]),
      windowSnow: pick(["little", "snowy", "blizzard"]),
    };
    const items: PlacedTreeItem[] = [
      ...Array.from({ length: 10 }, (_, i) => ({
        id: uid("tr"),
        type: pick(TREE_BAUBLES).id,
        x: 315 + ((i * 39) % 105),
        y: 230 + i * 20,
        scale: 0.85,
      })),
      ...Array.from({ length: 3 }, (_, i) => ({
        id: uid("tr"),
        type: pick(TREE_GIFTS).id,
        x: 245 + i * 115,
        y: 515,
        scale: 1,
      })),
    ];
    commit(opts, items);
    frostAudio.playTone("sparkle");
  };

  const handleSave = async () => {
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 20));
    let thumb: string | undefined;
    if (svgRef.current) {
      try {
        thumb = await svgElementToPngDataUrl(svgRef.current, 800, 580);
      } catch {
        // ignore
      }
    }
    const saved = saveCreation({
      id: recordId,
      kind: "tree",
      title: title.trim() || "The Twinkler",
      data: { ...current.opts, __stickers: current.items },
      thumbnail: thumb,
    });
    setRecordId(saved.id);
    const unlocked = unlockSticker("made:tree");
    evaluate(current.opts, current.items);
    frostAudio.playTone("sparkle");
    setStatus(unlocked ? "Saved & unlocked Christmas Square badge!" : "Saved to My Creations!");
    window.setTimeout(() => setStatus(null), 3200);
  };

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 20));
    const png = await svgElementToPngDataUrl(svgRef.current, 1200, 870);
    triggerDownload(png, `${(title || "christmas-tree").toLowerCase().replace(/\s+/g, "-")}.png`);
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
    const x = Math.max(25, Math.min(775, ((e.clientX - rect.left) / rect.width) * 800));
    const y = Math.max(25, Math.min(555, ((e.clientY - rect.top) / rect.height) * 580));
    const targetId = draggingRef.current;
    setHistory((prev) => {
      const copy = [...prev];
      const top = copy[copy.length - 1];
      copy[copy.length - 1] = {
        ...top,
        items: top.items.map((item) => (item.id === targetId ? { ...item, x, y } : item)),
      };
      return copy;
    });
  };

  const selectedItem = current.items.find((item) => item.id === selectedId);

  return (
    <div className="frost-stripes-fjord frost-grain relative min-h-[100dvh] text-snow">
      <StudioHeader back="/playground" backLabel="The village" title="Design a Christmas Tree" />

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
            <p className="caps text-[0.58rem] text-aurora">Christmas Square</p>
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

        <div className="grid gap-6 lg:grid-cols-[1.22fr_0.78fr] lg:items-start">
          {/* Left Living Room Preview Stage */}
          <section className="flex flex-col items-center lg:sticky lg:top-20">
            <div className="w-full overflow-hidden rounded-xl border-[6px] border-[#e6f0f9] bg-glacier shadow-2xl">
              <TreeRoomSceneSvg
                opts={current.opts}
                items={current.items}
                selectedId={selectedId}
                svgRef={svgRef}
                onSelectItem={(sid, e) => {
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

            {selectedItem && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-aurora/30 bg-midnight/90 px-4 py-2 text-xs">
                <span className="text-brass">Selected item</span>
                <label className="flex items-center gap-1.5">
                  <span>Size</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={selectedItem.scale}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      commit(
                        current.opts,
                        current.items.map((it) =>
                          it.id === selectedItem.id ? { ...it, scale: val } : it
                        )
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
                      current.items.map((it) =>
                        it.id === selectedItem.id
                          ? { ...it, rotation: ((it.rotation || 0) - 15 + 360) % 360 }
                          : it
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
                      current.items.map((it) =>
                        it.id === selectedItem.id
                          ? { ...it, rotation: ((it.rotation || 0) + 15) % 360 }
                          : it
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
                      current.items.map((it) =>
                        it.id === selectedItem.id ? { ...it, flip: !it.flip } : it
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
                      current.items.filter((it) => it.id !== selectedItem.id)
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
              <label htmlFor="tr-tree-name" className="caps block text-[0.58rem] text-[#0369a1]">
                Name your tree
              </label>
              <input
                id="tr-tree-name"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="The Twinkler, Old Spruce..."
                className="mt-2 w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-4 py-2.5 font-display text-xl italic text-[#0a1d36] placeholder:text-[#0a1d36]/40"
              />

              {/* 7 Category Tabs */}
              <div className="mt-4 grid grid-cols-4 gap-1.5 border-b border-[#0c4a6e]/15 pb-4 sm:grid-cols-7">
                {TABS.map(({ id: tid, label, Icon }) => {
                  const active = tab === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setTab(tid)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 transition-colors ${
                        active
                          ? "bg-[#0369a1] text-white shadow"
                          : "bg-white/60 text-[#0a1d36]/75 hover:bg-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="caps text-[0.46rem] leading-none">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              <div className="mt-5 space-y-6">
                {tab === "tree" && (
                  <>
                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Shape</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(
                          [
                            { id: "classic", label: "Classic" },
                            { id: "slim", label: "Slim" },
                            { id: "plump", label: "Plump" },
                            { id: "wild", label: "Wild pine" },
                            { id: "tabletop", label: "Tabletop" },
                          ] as const
                        ).map((sh) => (
                          <ThumbTile
                            key={sh.id}
                            label={sh.label}
                            active={current.opts.shape === sh.id}
                            onClick={() => updateOpts({ shape: sh.id })}
                          >
                            <svg viewBox="0 0 60 50" className="h-10 w-12">
                              <polygon
                                points={
                                  sh.id === "slim"
                                    ? "30,4 18,42 42,42"
                                    : sh.id === "plump"
                                    ? "30,8 8,42 52,42"
                                    : "30,6 12,42 48,42"
                                }
                                fill="#1b5936"
                              />
                              <rect x="27" y="42" width="6" height="6" fill="#5c3422" />
                            </svg>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Size</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "small", label: "Small", s: 0.65 },
                            { id: "medium", label: "Medium", s: 0.85 },
                            { id: "large", label: "Large", s: 1.05 },
                          ] as const
                        ).map((sz) => (
                          <ThumbTile
                            key={sz.id}
                            label={sz.label}
                            active={current.opts.size === sz.id}
                            onClick={() => updateOpts({ size: sz.id })}
                          >
                            <svg viewBox="0 0 40 40" className="h-9 w-9">
                              <g transform={`translate(20 34) scale(${sz.s})`}>
                                <polygon points="0,-28 -14,0 14,0" fill="#1b5936" />
                              </g>
                            </svg>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Colour</p>
                      <div className="grid grid-cols-6 gap-2">
                        {(Object.keys(TREE_PALETTES) as TreeColorId[]).map((cid) => (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => updateOpts({ color: cid })}
                            className={`flex flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition-all ${
                              current.opts.color === cid
                                ? "border-[#0369a1] bg-[#d7eaf9]"
                                : "border-[#0c4a6e]/10 bg-white/75"
                            }`}
                          >
                            <span
                              className="h-6 w-6 rounded-full border border-black/15"
                              style={{ backgroundColor: TREE_PALETTES[cid].swatch }}
                            />
                            <span className="text-[0.65rem] leading-tight text-[#0a1d36]">
                              {TREE_PALETTES[cid].label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {tab === "lights" && (
                  <>
                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Fairy lights</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "none", label: "No lights", dots: [] },
                            { id: "warm", label: "Warm white", dots: ["#fef08a", "#fbbf24"] },
                            { id: "rainbow", label: "Rainbow", dots: ["#fb7185", "#fbbf24", "#38bdf8", "#34d399"] },
                            { id: "redgold", label: "Red & gold", dots: ["#ef4444", "#fbbf24"] },
                            { id: "icy", label: "Icy blue", dots: ["#e0f2fe", "#38bdf8"] },
                          ] as const
                        ).map((fl) => (
                          <ThumbTile
                            key={fl.id}
                            label={fl.label}
                            active={current.opts.lights === fl.id}
                            onClick={() => updateOpts({ lights: fl.id })}
                          >
                            <svg viewBox="0 0 64 36" className="h-9 w-16 rounded bg-[#0b2316]">
                              <path d="M4 12 Q32 24 60 12" stroke="#ffffff" strokeOpacity="0.35" fill="none" />
                              {fl.dots.length === 0 ? (
                                <path d="M26 12 l12 12 M38 12 l-12 12" stroke="#94a3b8" strokeWidth="2.5" />
                              ) : (
                                [14, 26, 38, 50].map((bx, i) => (
                                  <circle
                                    key={bx}
                                    cx={bx}
                                    cy={16 + (i === 1 || i === 2 ? 3 : 0)}
                                    r="3.2"
                                    fill={fl.dots[i % fl.dots.length]}
                                  />
                                ))
                              )}
                            </svg>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Room lighting</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "day", label: "Daytime", swatch: "#ede3cf" },
                            { id: "evening", label: "Evening", swatch: "#5d4939" },
                            { id: "off", label: "Lights off", swatch: "#0f172a" },
                          ] as const
                        ).map((rl) => (
                          <ThumbTile
                            key={rl.id}
                            label={rl.label}
                            active={current.opts.roomLight === rl.id}
                            onClick={() => updateOpts({ roomLight: rl.id })}
                          >
                            <div
                              className="h-8 w-full rounded-md border border-black/10"
                              style={{ backgroundColor: rl.swatch }}
                            />
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Garland</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "gold", label: "Gold tinsel", col: "#fbbf24" },
                            { id: "ribbon", label: "Red ribbon", col: "#dc2626" },
                            { id: "silver", label: "Silver beads", col: "#e2e8f0" },
                            { id: "popcorn", label: "Popcorn", col: "#fef3c7" },
                            { id: "none", label: "None", col: "" },
                          ] as const
                        ).map((gl) => (
                          <ThumbTile
                            key={gl.id}
                            label={gl.label}
                            active={current.opts.garland === gl.id}
                            onClick={() => updateOpts({ garland: gl.id })}
                          >
                            <svg viewBox="0 0 60 44" className="h-10 w-14">
                              <polygon points="30,4 10,40 50,40" fill="#1b5936" />
                              {gl.col && (
                                <path
                                  d="M16 26 Q30 34 44 26"
                                  stroke={gl.col}
                                  strokeWidth="3.5"
                                  strokeDasharray={gl.id === "silver" || gl.id === "popcorn" ? "1 5" : undefined}
                                  strokeLinecap="round"
                                  fill="none"
                                />
                              )}
                            </svg>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {tab === "baubles" && (
                  <div>
                    <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Baubles</p>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {TREE_BAUBLES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => addItem(item.id)}
                          className="flex flex-col items-center gap-1 rounded-lg border border-[#0c4a6e]/15 bg-white/80 p-2 text-center transition-all hover:scale-105 hover:border-[#0369a1] hover:bg-white"
                        >
                          <div className="h-10 w-10">
                            <StickerPreviewIcon type={item.id} />
                          </div>
                          <span className="text-[0.65rem] leading-tight text-[#0a1d36]">
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="font-display mt-3 text-xs italic text-[#0a1d36]/75">
                      Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                    </p>
                  </div>
                )}

                {tab === "ornaments" && (
                  <div>
                    <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Candy canes &amp; ornaments</p>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {TREE_ORNAMENTS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => addItem(item.id)}
                          className="flex flex-col items-center gap-1 rounded-lg border border-[#0c4a6e]/15 bg-white/80 p-2 text-center transition-all hover:scale-105 hover:border-[#0369a1] hover:bg-white"
                        >
                          <div className="h-10 w-10">
                            <StickerPreviewIcon type={item.id} />
                          </div>
                          <span className="text-[0.65rem] leading-tight text-[#0a1d36]">
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="font-display mt-3 text-xs italic text-[#0a1d36]/75">
                      Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                    </p>
                  </div>
                )}

                {tab === "topper" && (
                  <div>
                    <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Tree topper</p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: "star", label: "Star" },
                          { id: "angel", label: "Angel" },
                          { id: "bow", label: "Bow" },
                          { id: "snowflake", label: "Snowflake" },
                          { id: "heart", label: "Heart" },
                          { id: "none", label: "None" },
                        ] as const
                      ).map((tp) => (
                        <ThumbTile
                          key={tp.id}
                          label={tp.label}
                          active={current.opts.topper === tp.id}
                          onClick={() => updateOpts({ topper: tp.id })}
                        >
                          <span className="text-2xl">
                            {tp.id === "star"
                              ? "⭐"
                              : tp.id === "angel"
                              ? "👼"
                              : tp.id === "bow"
                              ? "🎀"
                              : tp.id === "snowflake"
                              ? "❄️"
                              : tp.id === "heart"
                              ? "❤️"
                              : "◻️"}
                          </span>
                        </ThumbTile>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "presents" && (
                  <>
                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Under the tree</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: "none", label: "None" },
                            { id: "couple", label: "A couple" },
                            { id: "pile", label: "A big pile" },
                          ] as const
                        ).map((up) => (
                          <ThumbTile
                            key={up.id}
                            label={up.label}
                            active={current.opts.underPresents === up.id}
                            onClick={() => updateOpts({ underPresents: up.id })}
                          >
                            <span className="text-xl">
                              {up.id === "none" ? "◻️" : up.id === "couple" ? "🎁🎁" : "🎁🎁🎁"}
                            </span>
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Add more presents</p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {TREE_GIFTS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addItem(item.id)}
                            className="flex flex-col items-center gap-1 rounded-lg border border-[#0c4a6e]/15 bg-white/80 p-2 text-center transition-all hover:scale-105 hover:border-[#0369a1] hover:bg-white"
                          >
                            <div className="h-9 w-9">
                              <StickerPreviewIcon type={item.id} />
                            </div>
                            <span className="text-[0.62rem] leading-tight text-[#0a1d36]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="font-display mt-3 text-xs italic text-[#0a1d36]/75">
                        Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                      </p>
                    </div>
                  </>
                )}

                {tab === "room" && (
                  <>
                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Wallpaper</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(Object.keys(WALLPAPER_PALETTES) as WallpaperId[]).map((wid) => (
                          <ThumbTile
                            key={wid}
                            label={WALLPAPER_PALETTES[wid].label}
                            active={current.opts.wallpaper === wid}
                            onClick={() => updateOpts({ wallpaper: wid })}
                          >
                            <div
                              className="h-8 w-full rounded border border-black/10"
                              style={{
                                background: `repeating-linear-gradient(90deg, ${WALLPAPER_PALETTES[wid].a} 0 8px, ${WALLPAPER_PALETTES[wid].b} 8px 16px)`,
                              }}
                            />
                          </ThumbTile>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="caps mb-2 text-[0.58rem] text-[#0369a1]">Snow outside the window</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(
                          [
                            { id: "none", label: "None", dots: 0 },
                            { id: "little", label: "A little", dots: 3 },
                            { id: "snowy", label: "Snowy", dots: 6 },
                            { id: "blizzard", label: "Blizzard", dots: 11 },
                          ] as const
                        ).map((ws) => (
                          <ThumbTile
                            key={ws.id}
                            label={ws.label}
                            active={current.opts.windowSnow === ws.id}
                            onClick={() => updateOpts({ windowSnow: ws.id })}
                          >
                            <svg viewBox="0 0 60 36" className="h-9 w-14 rounded bg-[#142d52]">
                              {Array.from({ length: ws.dots }, (_, i) => (
                                <circle
                                  key={i}
                                  cx={8 + ((i * 17) % 44)}
                                  cy={6 + ((i * 11) % 24)}
                                  r={i % 2 === 0 ? 2 : 1.3}
                                  fill="#ffffff"
                                />
                              ))}
                            </svg>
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
      <AnimatePresenceHolder show={showOff} onClose={() => setShowOff(false)} title={title} onDownload={handleDownload}>
        <TreeRoomSceneSvg opts={current.opts} items={current.items} />
      </AnimatePresenceHolder>
    </div>
  );
}

function AnimatePresenceHolder({
  show,
  onClose,
  title,
  onDownload,
  children,
}: {
  show: boolean;
  onClose: () => void;
  title: string;
  onDownload: () => void;
  children: React.ReactNode;
}) {
  if (!show) return null;
  return (
    <div
      className="frost-stripes-fjord fixed inset-0 z-[90] flex flex-col items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Show off Christmas tree"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close showcase"
        className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-snow text-glacier shadow-lg"
      >
        <X className="h-5 w-5" />
      </button>
      <p className="font-display mb-4 text-center text-4xl text-snow">
        {title || "The Twinkler"}
      </p>
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border-[8px] border-[#e6f0f9] shadow-2xl">
        {children}
      </div>
      <button
        type="button"
        onClick={onDownload}
        className="caps mt-6 inline-flex items-center gap-2 rounded-full bg-brass px-6 py-3 text-xs font-semibold text-glacier"
      >
        <Sparkles className="h-4 w-4" />
        Download PNG Keepsake
      </button>
    </div>
  );
}
