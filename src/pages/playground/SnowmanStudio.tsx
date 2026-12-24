import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Dices,
  Download,
  Eye,
  FlipHorizontal2,
  GitBranch,
  HardHat,
  Minus,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  Smile,
  Star,
  Trash2,
  Undo2,
  UserRound,
  X,
} from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { ChallengePanel } from "../../components/ChallengePanel";
import { FrostElf } from "../../components/FrostElf";
import { SNOWMAN_STICKERS, StickerGlyph } from "../../components/StickerArt";
import { frostAudio } from "../../lib/audio";
import { svgElementToPngDataUrl, triggerDownload } from "../../lib/exportCanvas";
import { navigate } from "../../lib/router";
import {
  ALL_CHALLENGES,
  completeChallenges,
  getCreation,
  listCompletedChallenges,
  trySaveCreation,
  uid,
  unlockSticker,
} from "../../lib/storage";

type SnowmanTab = "body" | "face" | "clothes" | "arms" | "extras";
type BodyShape = "classic" | "chubby" | "tall" | "tiny" | "wobbly" | "tower";
type BodySize = "small" | "medium" | "large";
type EyeStyle = "coal" | "sparkly" | "googly" | "happy" | "wink" | "sleepy" | "none";
type NoseStyle = "carrot" | "long" | "button" | "pinecone" | "heart" | "none";
type MouthStyle = "smile" | "grin" | "straight" | "surprised" | "none";
type HatStyle = "bobble" | "santa" | "tophat" | "earmuffs" | "crown" | "pot" | "none";
type ScarfStyle = "cosy" | "striped" | "long" | "bowtie" | "none";
type ArmStyle = "sticks" | "waving" | "branches" | "none";
type ButtonStyle = "coal" | "red" | "stars" | "hearts" | "none";

interface SnowmanOpts {
  shape: BodyShape;
  size: BodySize;
  eyes: EyeStyle;
  nose: NoseStyle;
  mouth: MouthStyle;
  hat: HatStyle;
  scarf: ScarfStyle;
  arms: ArmStyle;
  buttons: ButtonStyle;
}

interface PlacedExtra {
  id: string;
  type: string;
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  flip?: boolean;
}

interface HistorySnapshot {
  opts: SnowmanOpts;
  extras: PlacedExtra[];
}

interface BallSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

const DEFAULT_OPTS: SnowmanOpts = {
  shape: "classic",
  size: "medium",
  eyes: "wink",
  nose: "none",
  mouth: "none",
  hat: "none",
  scarf: "striped",
  arms: "none",
  buttons: "none",
};

const TIPS = [
  "Give your snowman a top hat and a bow tie for the dapper challenge!",
  "Add a Robin and Snow Bunny from Extras to keep your snowman company.",
  "Name your snowman above the tabs — Sir Frosty, Mr Carrot, Pebble...",
  "Click Surprise for a totally new snowman, outfit, and snowy extras!",
];

const SHAPE_OPTIONS: { id: BodyShape; label: string }[] = [
  { id: "classic", label: "Classic" },
  { id: "chubby", label: "Chubby" },
  { id: "tall", label: "Tall" },
  { id: "tiny", label: "Tiny" },
  { id: "wobbly", label: "Wobbly" },
  { id: "tower", label: "Tower" },
];

const SIZE_OPTIONS: { id: BodySize; label: string; scale: number; dot: number }[] = [
  { id: "small", label: "Small", scale: 0.84, dot: 20 },
  { id: "medium", label: "Medium", scale: 1.0, dot: 28 },
  { id: "large", label: "Large", scale: 1.13, dot: 36 },
];

const EYE_OPTIONS: { id: EyeStyle; label: string }[] = [
  { id: "coal", label: "Coal" },
  { id: "sparkly", label: "Sparkly" },
  { id: "googly", label: "Googly" },
  { id: "happy", label: "Happy" },
  { id: "wink", label: "Wink" },
  { id: "sleepy", label: "Sleepy" },
  { id: "none", label: "None" },
];

const NOSE_OPTIONS: { id: NoseStyle; label: string }[] = [
  { id: "carrot", label: "Carrot" },
  { id: "long", label: "Long carrot" },
  { id: "button", label: "Red button" },
  { id: "pinecone", label: "Pinecone" },
  { id: "heart", label: "Heart" },
  { id: "none", label: "None" },
];

const MOUTH_OPTIONS: { id: MouthStyle; label: string }[] = [
  { id: "smile", label: "Coal smile" },
  { id: "grin", label: "Grin" },
  { id: "straight", label: "Straight" },
  { id: "surprised", label: "Oh!" },
  { id: "none", label: "None" },
];

const HAT_OPTIONS: { id: HatStyle; label: string }[] = [
  { id: "bobble", label: "Bobble hat" },
  { id: "santa", label: "Santa hat" },
  { id: "tophat", label: "Top hat" },
  { id: "earmuffs", label: "Earmuffs" },
  { id: "crown", label: "Crown" },
  { id: "pot", label: "Flower pot" },
  { id: "none", label: "No hat" },
];

const SCARF_OPTIONS: { id: ScarfStyle; label: string }[] = [
  { id: "cosy", label: "Cosy" },
  { id: "striped", label: "Striped" },
  { id: "long", label: "Extra long" },
  { id: "bowtie", label: "Bow tie" },
  { id: "none", label: "None" },
];

const ARM_OPTIONS: { id: ArmStyle; label: string }[] = [
  { id: "sticks", label: "Sticks" },
  { id: "waving", label: "Waving" },
  { id: "branches", label: "Branches" },
  { id: "none", label: "No arms" },
];

const BUTTON_OPTIONS: { id: ButtonStyle; label: string }[] = [
  { id: "coal", label: "Coal" },
  { id: "red", label: "Red buttons" },
  { id: "stars", label: "Gold stars" },
  { id: "hearts", label: "Hearts" },
  { id: "none", label: "None" },
];

function getBalls(shape: BodyShape): { balls: BallSpec[]; head: BallSpec; torso: BallSpec } {
  switch (shape) {
    case "chubby": {
      const balls: BallSpec[] = [
        { cx: 0, cy: -84, rx: 100, ry: 90 },
        { cx: 0, cy: -214, rx: 58, ry: 54 },
      ];
      return { balls, torso: balls[0], head: balls[1] };
    }
    case "tall": {
      const balls: BallSpec[] = [
        { cx: 0, cy: -74, rx: 72, ry: 74 },
        { cx: 0, cy: -194, rx: 56, ry: 60 },
        { cx: 0, cy: -288, rx: 43, ry: 44 },
      ];
      return { balls, torso: balls[1], head: balls[2] };
    }
    case "tiny": {
      const balls: BallSpec[] = [
        { cx: 0, cy: -52, rx: 56, ry: 52 },
        { cx: 0, cy: -132, rx: 41, ry: 40 },
      ];
      return { balls, torso: balls[0], head: balls[1] };
    }
    case "wobbly": {
      const balls: BallSpec[] = [
        { cx: -6, cy: -74, rx: 86, ry: 74 },
        { cx: 11, cy: -178, rx: 60, ry: 54 },
        { cx: -9, cy: -264, rx: 46, ry: 44 },
      ];
      return { balls, torso: balls[1], head: balls[2] };
    }
    case "tower": {
      const balls: BallSpec[] = [
        { cx: 0, cy: -58, rx: 68, ry: 58 },
        { cx: 0, cy: -146, rx: 54, ry: 46 },
        { cx: 0, cy: -220, rx: 44, ry: 38 },
        { cx: 0, cy: -282, rx: 35, ry: 33 },
      ];
      return { balls, torso: balls[2], head: balls[3] };
    }
    case "classic":
    default: {
      const balls: BallSpec[] = [
        { cx: 0, cy: -80, rx: 94, ry: 82 },
        { cx: 0, cy: -192, rx: 66, ry: 60 },
        { cx: 0, cy: -278, rx: 49, ry: 46 },
      ];
      return { balls, torso: balls[1], head: balls[2] };
    }
  }
}

function renderEyes(style: EyeStyle, cx: number, cy: number, r: number) {
  const sep = r * 0.34;
  const ey = cy - r * 0.14;
  if (style === "none") return null;
  if (style === "coal") {
    return (
      <g fill="#111827">
        <circle cx={cx - sep} cy={ey} r={Math.max(3, r * 0.1)} />
        <circle cx={cx + sep} cy={ey} r={Math.max(3, r * 0.1)} />
      </g>
    );
  }
  if (style === "sparkly") {
    const er = Math.max(4, r * 0.13);
    return (
      <g>
        {[-sep, sep].map((dx) => (
          <g key={dx}>
            <circle cx={cx + dx} cy={ey} r={er} fill="#0f172a" />
            <circle cx={cx + dx - er * 0.32} cy={ey - er * 0.32} r={er * 0.36} fill="#ffffff" />
            <circle cx={cx + dx + er * 0.3} cy={ey + er * 0.3} r={er * 0.18} fill="#ffffff" />
          </g>
        ))}
      </g>
    );
  }
  if (style === "googly") {
    const er = Math.max(5, r * 0.16);
    return (
      <g>
        <circle cx={cx - sep} cy={ey} r={er} fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
        <circle cx={cx - sep + er * 0.25} cy={ey - er * 0.15} r={er * 0.48} fill="#0f172a" />
        <circle cx={cx + sep} cy={ey} r={er * 1.1} fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
        <circle cx={cx + sep - er * 0.22} cy={ey + er * 0.2} r={er * 0.45} fill="#0f172a" />
      </g>
    );
  }
  if (style === "happy") {
    const w = r * 0.16;
    return (
      <g fill="none" stroke="#111827" strokeWidth={Math.max(2.5, r * 0.068)} strokeLinecap="round">
        <path d={`M${cx - sep - w} ${ey + 2} Q${cx - sep} ${ey - w * 1.1} ${cx - sep + w} ${ey + 2}`} />
        <path d={`M${cx + sep - w} ${ey + 2} Q${cx + sep} ${ey - w * 1.1} ${cx + sep + w} ${ey + 2}`} />
      </g>
    );
  }
  if (style === "wink") {
    const w = r * 0.16;
    return (
      <g>
        <circle cx={cx - sep} cy={ey} r={Math.max(3, r * 0.105)} fill="#111827" />
        <path
          d={`M${cx + sep - w} ${ey + 2} Q${cx + sep} ${ey - w * 1.1} ${cx + sep + w} ${ey + 2}`}
          fill="none"
          stroke="#111827"
          strokeWidth={Math.max(2.6, r * 0.068)}
          strokeLinecap="round"
        />
      </g>
    );
  }
  // sleepy
  const w = r * 0.16;
  return (
    <g fill="none" stroke="#111827" strokeWidth={Math.max(2.4, r * 0.064)} strokeLinecap="round">
      <path d={`M${cx - sep - w} ${ey} Q${cx - sep} ${ey + w * 0.9} ${cx - sep + w} ${ey}`} />
      <path d={`M${cx + sep - w} ${ey} Q${cx + sep} ${ey + w * 0.9} ${cx + sep + w} ${ey}`} />
    </g>
  );
}

function renderNose(style: NoseStyle, cx: number, cy: number, r: number) {
  const ny = cy + r * 0.08;
  if (style === "none") return null;
  if (style === "carrot") {
    return (
      <polygon
        points={`${cx - r * 0.06},${ny - r * 0.09} ${cx + r * 0.56},${ny + r * 0.06} ${cx - r * 0.06},${ny + r * 0.11}`}
        fill="#f97316"
        stroke="#c2410c"
        strokeWidth="1.2"
      />
    );
  }
  if (style === "long") {
    return (
      <polygon
        points={`${cx - r * 0.06},${ny - r * 0.11} ${cx + r * 0.96},${ny + r * 0.08} ${cx - r * 0.06},${ny + r * 0.12}`}
        fill="#ea580c"
        stroke="#9a3412"
        strokeWidth="1.2"
      />
    );
  }
  if (style === "button") {
    return (
      <g>
        <circle cx={cx} cy={ny} r={Math.max(4, r * 0.13)} fill="#dc2626" />
        <circle cx={cx - r * 0.04} cy={ny - r * 0.04} r={Math.max(1.5, r * 0.035)} fill="#fecaca" />
      </g>
    );
  }
  if (style === "pinecone") {
    return (
      <ellipse cx={cx + r * 0.08} cy={ny} rx={r * 0.16} ry={r * 0.11} fill="#78350f" stroke="#451a03" strokeWidth="1.2" />
    );
  }
  // heart
  return (
    <path
      transform={`translate(${cx} ${ny}) scale(${r / 52})`}
      d="M0 7 C-9 1 -9 -7 -3.5 -7 C-1 -7 0 -4 0 -4 C0 -4 1 -7 3.5 -7 C9 -7 9 1 0 7Z"
      fill="#e11d48"
    />
  );
}

function renderMouth(style: MouthStyle, cx: number, cy: number, r: number) {
  const my = cy + r * 0.36;
  if (style === "none") return null;
  if (style === "smile") {
    return (
      <g fill="#111827">
        {[-0.3, -0.15, 0, 0.15, 0.3].map((ox, i) => (
          <circle key={i} cx={cx + ox * r} cy={my + Math.cos(ox * 4.5) * r * 0.08} r={Math.max(2, r * 0.052)} />
        ))}
      </g>
    );
  }
  if (style === "grin") {
    return (
      <path
        d={`M${cx - r * 0.32} ${my - 2} Q${cx} ${my + r * 0.28} ${cx + r * 0.32} ${my - 2}`}
        fill="none"
        stroke="#111827"
        strokeWidth={Math.max(2.4, r * 0.06)}
        strokeLinecap="round"
      />
    );
  }
  if (style === "straight") {
    return (
      <line
        x1={cx - r * 0.26}
        y1={my}
        x2={cx + r * 0.26}
        y2={my}
        stroke="#111827"
        strokeWidth={Math.max(2.4, r * 0.06)}
        strokeLinecap="round"
      />
    );
  }
  return <circle cx={cx} cy={my + 2} r={Math.max(3.5, r * 0.11)} fill="#111827" />;
}

function renderHat(style: HatStyle, cx: number, topY: number, r: number) {
  const s = r / 48;
  if (style === "none") return null;
  return (
    <g transform={`translate(${cx} ${topY}) scale(${s})`}>
      {style === "bobble" && (
        <g>
          <path d="M-40 12 Q-38 -36 0 -38 Q38 -36 40 12 Z" fill="#15603e" />
          <rect x="-44" y="4" width="88" height="16" rx="8" fill="#b91c1c" />
          <circle cx="0" cy="-42" r="11" fill="#f8fbff" />
        </g>
      )}
      {style === "santa" && (
        <g>
          <path d="M-42 12 Q-34 -42 14 -48 Q46 -46 58 -10 Q42 -18 32 -6 Q30 4 38 12 Z" fill="#b91c1c" />
          <rect x="-46" y="4" width="90" height="16" rx="8" fill="#f8fbff" />
          <circle cx="58" cy="-10" r="11" fill="#f8fbff" />
        </g>
      )}
      {style === "tophat" && (
        <g>
          <rect x="-32" y="-56" width="64" height="58" rx="4" fill="#111827" />
          <rect x="-32" y="-16" width="64" height="12" fill="#991b1b" />
          <rect x="-50" y="-2" width="100" height="13" rx="6" fill="#111827" />
        </g>
      )}
      {style === "earmuffs" && (
        <g>
          <path d="M-44 26 Q-44 -16 0 -16 Q44 -16 44 26" fill="none" stroke="#1e293b" strokeWidth="6" />
          <circle cx="-46" cy="30" r="15" fill="#dc2626" />
          <circle cx="46" cy="30" r="15" fill="#dc2626" />
        </g>
      )}
      {style === "crown" && (
        <g>
          <polygon points="-38,10 -44,-28 -18,-8 0,-42 18,-8 44,-28 38,10" fill="#eab308" stroke="#fef08a" strokeWidth="2.5" />
          <circle cx="0" cy="-6" r="5" fill="#38bdf8" />
          <circle cx="-20" cy="-2" r="3.5" fill="#e11d48" />
          <circle cx="20" cy="-2" r="3.5" fill="#e11d48" />
        </g>
      )}
      {style === "pot" && (
        <g>
          <path d="M0 -6 Q-12 -24 -22 -18 Q-10 -6 0 -6 Z M0 -6 Q12 -26 22 -18 Q10 -6 0 -6 Z" fill="#15803d" />
          <polygon points="-28,-38 28,-38 36,12 -36,12" fill="#b45309" />
          <rect x="-40" y="2" width="80" height="12" rx="3" fill="#92400e" />
        </g>
      )}
    </g>
  );
}

function renderScarf(style: ScarfStyle, cx: number, neckY: number, r: number) {
  const s = r / 48;
  if (style === "none") return null;
  return (
    <g transform={`translate(${cx} ${neckY}) scale(${s})`}>
      {style === "cosy" && (
        <g>
          <rect x="-42" y="-8" width="84" height="18" rx="8" fill="#14532d" />
          <rect x="14" y="4" width="18" height="44" rx="5" fill="#166534" />
        </g>
      )}
      {style === "striped" && (
        <g>
          <rect x="-42" y="-8" width="84" height="18" rx="8" fill="#14532d" />
          <rect x="-26" y="-8" width="8" height="18" fill="#f8fbff" />
          <rect x="-6" y="-8" width="8" height="18" fill="#f8fbff" />
          <rect x="14" y="-8" width="8" height="18" fill="#f8fbff" />
          <rect x="14" y="4" width="18" height="46" rx="4" fill="#14532d" />
          <rect x="14" y="16" width="18" height="6" fill="#f8fbff" />
          <rect x="14" y="30" width="18" height="6" fill="#f8fbff" />
          <path d="M16 50 v6 M21 50 v6 M26 50 v6 M30 50 v6" stroke="#14532d" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {style === "long" && (
        <g>
          <rect x="-42" y="-8" width="84" height="18" rx="8" fill="#14532d" />
          <rect x="12" y="4" width="18" height="84" rx="4" fill="#166534" />
          <rect x="12" y="70" width="18" height="6" fill="#fde047" />
        </g>
      )}
      {style === "bowtie" && (
        <g fill="#14532d">
          <polygon points="0,0 -22,-11 -22,11" />
          <polygon points="0,0 22,-11 22,11" />
          <rect x="-6" y="-6" width="12" height="12" rx="3" fill="#0f3d21" />
        </g>
      )}
    </g>
  );
}

function renderArms(style: ArmStyle, cx: number, cy: number, rx: number) {
  if (style === "none") return null;
  const col = "#6d4528";
  if (style === "sticks") {
    return (
      <g stroke={col} strokeWidth="6" strokeLinecap="round" fill="none">
        <path d={`M${cx - rx + 6} ${cy - 4} L${cx - rx - 66} ${cy - 34}`} />
        <path d={`M${cx - rx - 46} ${cy - 25} L${cx - rx - 58} ${cy - 46}`} strokeWidth="4" />
        <path d={`M${cx + rx - 6} ${cy - 4} L${cx + rx + 66} ${cy - 34}`} />
        <path d={`M${cx + rx + 46} ${cy - 25} L${cx + rx + 58} ${cy - 46}`} strokeWidth="4" />
      </g>
    );
  }
  if (style === "waving") {
    return (
      <g stroke={col} strokeWidth="6" strokeLinecap="round" fill="none">
        <path d={`M${cx - rx + 6} ${cy - 6} L${cx - rx - 56} ${cy - 64}`} />
        <path d={`M${cx - rx - 40} ${cy - 48} L${cx - rx - 58} ${cy - 42}`} strokeWidth="4" />
        <path d={`M${cx + rx - 6} ${cy} L${cx + rx + 58} ${cy + 20}`} />
      </g>
    );
  }
  // branches
  return (
    <g stroke={col} strokeWidth="6.5" strokeLinecap="round" fill="none">
      <path d={`M${cx - rx + 6} ${cy - 2} L${cx - rx - 72} ${cy - 28}`} />
      <path d={`M${cx - rx - 38} ${cy - 16} L${cx - rx - 48} ${cy - 42} M${cx - rx - 52} ${cy - 22} L${cx - rx - 70} ${cy - 10}`} strokeWidth="4" />
      <path d={`M${cx + rx - 6} ${cy - 2} L${cx + rx + 72} ${cy - 28}`} />
      <path d={`M${cx + rx + 38} ${cy - 16} L${cx + rx + 48} ${cy - 42} M${cx + rx + 52} ${cy - 22} L${cx + rx + 70} ${cy - 10}`} strokeWidth="4" />
    </g>
  );
}

function renderButtons(style: ButtonStyle, cx: number, cy: number, ry: number) {
  if (style === "none") return null;
  const ys = [cy - ry * 0.34, cy + ry * 0.04, cy + ry * 0.42];
  return (
    <g>
      {ys.map((by, i) => {
        if (style === "coal") return <circle key={i} cx={cx} cy={by} r="6.5" fill="#111827" />;
        if (style === "red") return <circle key={i} cx={cx} cy={by} r="7" fill="#dc2626" />;
        if (style === "stars") {
          return (
            <polygon
              key={i}
              transform={`translate(${cx} ${by})`}
              points="0,-9 2.6,-3 9,-3 3.8,1 5.6,7.5 0,3.5 -5.6,7.5 -3.8,1 -9,-3 -2.6,-3"
              fill="#eab308"
            />
          );
        }
        return (
          <path
            key={i}
            transform={`translate(${cx} ${by})`}
            d="M0 6 C-8 0 -8 -7 -3 -7 C-1 -7 0 -4 0 -4 C0 -4 1 -7 3 -7 C8 -7 8 0 0 6Z"
            fill="#e11d48"
          />
        );
      })}
    </g>
  );
}

function SnowmanPreviewSvg({
  shape = "classic",
  eyes = "coal",
  nose = "carrot",
  hat = "none",
  scarf = "none",
  arms = "none",
  buttons = "none",
  focus = "full",
}: {
  shape?: BodyShape;
  eyes?: EyeStyle;
  nose?: NoseStyle;
  hat?: HatStyle;
  scarf?: ScarfStyle;
  arms?: ArmStyle;
  buttons?: ButtonStyle;
  focus?: "full" | "head" | "torso";
}) {
  const { balls, head, torso } = getBalls(shape);
  const vb =
    focus === "head"
      ? `${head.cx - 72} ${head.cy - 98} 144 136`
      : focus === "torso"
      ? `${torso.cx - 105} ${torso.cy - 115} 210 190`
      : "-140 -375 280 390";
  return (
    <svg viewBox={vb} className="h-14 w-full" aria-hidden="true">
      <defs>
        <radialGradient id="smThumbBall" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#edf3f9" />
          <stop offset="100%" stopColor="#cfdce9" />
        </radialGradient>
      </defs>
      {renderArms(arms, torso.cx, torso.cy, torso.rx)}
      {balls.map((b, i) => (
        <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill="url(#smThumbBall)" />
      ))}
      {renderButtons(buttons, torso.cx, torso.cy, torso.ry)}
      {renderScarf(scarf, head.cx, head.cy + head.ry - 2, head.rx)}
      {renderEyes(eyes, head.cx, head.cy, head.rx)}
      {renderNose(nose, head.cx, head.cy, head.rx)}
      {renderHat(hat, head.cx, head.cy - head.ry + 6, head.rx)}
    </svg>
  );
}

function buildStars() {
  let seed = 88;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: 48 }, () => ({
    x: rand() * 600,
    y: 12 + rand() * 380,
    r: 1 + rand() * 2.2,
    o: 0.4 + rand() * 0.58,
  }));
}

function buildFlakes() {
  let seed = 314;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: 34 }, (_, idx) => ({
    id: idx,
    x: rand() * 600,
    y: rand() * 600,
    r: 1.5 + rand() * 2.8,
    o: 0.5 + rand() * 0.45,
    dur: 6 + rand() * 8,
    drift: (rand() - 0.5) * 40,
    begin: -rand() * 14,
  }));
}

const STARS = buildStars();
const FLAKES = buildFlakes();

export function SnowmanStudio({ id }: { id?: string }) {
  const existing = id ? getCreation(id) : undefined;
  const initialData = (existing?.data || {}) as Record<string, unknown>;

  const [recordId] = useState(() => existing?.id || uid("snowman"));
  const [snowmanName, setSnowmanName] = useState(() => existing?.title || "");
  const [tab, setTab] = useState<SnowmanTab>("body");

  const [opts, setOpts] = useState<SnowmanOpts>(() => ({
    shape: (initialData.shape as BodyShape) || DEFAULT_OPTS.shape,
    size: (initialData.size as BodySize) || DEFAULT_OPTS.size,
    eyes: (initialData.eyes as EyeStyle) || DEFAULT_OPTS.eyes,
    nose: (initialData.nose as NoseStyle) || DEFAULT_OPTS.nose,
    mouth: (initialData.mouth as MouthStyle) || DEFAULT_OPTS.mouth,
    hat: (initialData.hat as HatStyle) || DEFAULT_OPTS.hat,
    scarf: (initialData.scarf as ScarfStyle) || DEFAULT_OPTS.scarf,
    arms: (initialData.arms as ArmStyle) || DEFAULT_OPTS.arms,
    buttons: (initialData.buttons as ButtonStyle) || DEFAULT_OPTS.buttons,
  }));

  const [extras, setExtras] = useState<PlacedExtra[]>(() => {
    const saved = (initialData.__stickers || initialData.extras) as PlacedExtra[] | undefined;
    return Array.isArray(saved) ? saved : [];
  });

  const [past, setPast] = useState<HistorySnapshot[]>([]);
  const [future, setFuture] = useState<HistorySnapshot[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOff, setShowOff] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [elfCheer, setElfCheer] = useState(false);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    id: string;
    offsetX: number;
    offsetY: number;
    snapshotSaved: boolean;
  } | null>(null);

  const challenges = ALL_CHALLENGES.filter((c) => c.workshop === "Snowy Park");

  useEffect(() => {
    document.title = "Build a Snowman · FROST";
  }, []);

  const notify = (text: string, isError = false) => {
    setToast({ text, isError });
    window.setTimeout(() => setToast(null), 3600);
  };

  const evaluateChallenges = (nextOpts: SnowmanOpts, nextExtras: PlacedExtra[], nextName: string) => {
    const earned: string[] = [];
    if (nextOpts.hat === "tophat" && nextOpts.scarf === "bowtie") earned.push("dapper");
    if (nextExtras.filter((e) => e.type === "robin" || e.type === "bunny").length >= 2) earned.push("friends");
    if (nextName.trim().length > 1) earned.push("name");
    if (earned.length > 0) {
      const newly = completeChallenges(earned);
      setCompletedChallenges(listCompletedChallenges());
      if (newly.length > 0) {
        setElfCheer(true);
        window.setTimeout(() => setElfCheer(false), 1100);
        frostAudio.playTone("sparkle");
      }
    }
  };

  const pushHistory = (prevOpts: SnowmanOpts = opts, prevExtras: PlacedExtra[] = extras) => {
    setPast((p) => [...p.slice(-29), { opts: prevOpts, extras: prevExtras }]);
    setFuture([]);
  };

  const updateOpts = (patch: Partial<SnowmanOpts>) => {
    pushHistory();
    const next = { ...opts, ...patch };
    setOpts(next);
    evaluateChallenges(next, extras, snowmanName);
    frostAudio.playTone("pop");
  };

  const addExtra = (type: string) => {
    pushHistory();
    const item: PlacedExtra = {
      id: uid("sm"),
      type,
      x: 120 + Math.random() * 360,
      y: type === "snowflake" || type === "star" ? 120 + Math.random() * 180 : 380 + Math.random() * 120,
      scale: 1.25,
      rotation: 0,
      flip: false,
    };
    const next = [...extras, item];
    setExtras(next);
    setSelectedId(item.id);
    evaluateChallenges(opts, next, snowmanName);
    frostAudio.playTone("pop");
  };

  const updateSelected = (patch: Partial<PlacedExtra>) => {
    if (!selectedId) return;
    pushHistory();
    setExtras((prev) => prev.map((it) => (it.id === selectedId ? { ...it, ...patch } : it)));
  };

  const duplicateSelected = () => {
    const target = extras.find((it) => it.id === selectedId);
    if (!target) return;
    pushHistory();
    const copy: PlacedExtra = {
      ...target,
      id: uid("sm"),
      x: Math.min(550, target.x + 32),
      y: Math.min(545, target.y + 10),
    };
    const next = [...extras, copy];
    setExtras(next);
    setSelectedId(copy.id);
    evaluateChallenges(opts, next, snowmanName);
    frostAudio.playTone("pop");
  };

  const removeSelected = () => {
    if (!selectedId) return;
    pushHistory();
    const next = extras.filter((it) => it.id !== selectedId);
    setExtras(next);
    setSelectedId(null);
    evaluateChallenges(opts, next, snowmanName);
    frostAudio.playTone("pop");
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setFuture((f) => [{ opts, extras }, ...f.slice(0, 29)]);
    setPast((p) => p.slice(0, -1));
    setOpts(prev.opts);
    setExtras(prev.extras);
    setSelectedId(null);
    frostAudio.playTone("pop");
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setPast((p) => [...p.slice(-29), { opts, extras }]);
    setFuture((f) => f.slice(1));
    setOpts(next.opts);
    setExtras(next.extras);
    setSelectedId(null);
    frostAudio.playTone("pop");
  };

  const handleReset = () => {
    pushHistory();
    setOpts(DEFAULT_OPTS);
    setExtras([]);
    setSelectedId(null);
    frostAudio.playTone("pop");
  };

  const handleSurprise = () => {
    pushHistory();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const nextOpts: SnowmanOpts = {
      shape: pick(SHAPE_OPTIONS).id,
      size: pick(SIZE_OPTIONS).id,
      eyes: pick(EYE_OPTIONS.filter((e) => e.id !== "none")).id,
      nose: pick(NOSE_OPTIONS.filter((n) => n.id !== "none")).id,
      mouth: pick(MOUTH_OPTIONS).id,
      hat: pick(HAT_OPTIONS.filter((h) => h.id !== "none")).id,
      scarf: pick(SCARF_OPTIONS.filter((s) => s.id !== "none")).id,
      arms: pick(ARM_OPTIONS.filter((a) => a.id !== "none")).id,
      buttons: pick(BUTTON_OPTIONS.filter((b) => b.id !== "none")).id,
    };
    const count = 2 + Math.floor(Math.random() * 3);
    const nextExtras: PlacedExtra[] = Array.from({ length: count }, (_, i) => {
      const st = pick(SNOWMAN_STICKERS);
      const isLeft = i % 2 === 0;
      return {
        id: uid("sm"),
        type: st.id,
        x: isLeft ? 85 + Math.random() * 90 : 425 + Math.random() * 90,
        y: st.id === "star" || st.id === "snowflake" ? 110 + Math.random() * 140 : 410 + Math.random() * 105,
        scale: 1.2 + Math.random() * 0.35,
        rotation: 0,
        flip: Math.random() > 0.5,
      };
    });
    setOpts(nextOpts);
    setExtras(nextExtras);
    setSelectedId(null);
    evaluateChallenges(nextOpts, nextExtras, snowmanName);
    setElfCheer(true);
    window.setTimeout(() => setElfCheer(false), 1100);
    frostAudio.playTone("sparkle");
  };

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 300, y: 400 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 600,
      y: ((clientY - rect.top) / rect.height) * 600,
    };
  };

  const onExtraDown = (e: React.PointerEvent, item: PlacedExtra) => {
    e.stopPropagation();
    const p = toSvgCoords(e.clientX, e.clientY);
    dragRef.current = { id: item.id, offsetX: p.x - item.x, offsetY: p.y - item.y, snapshotSaved: false };
    setSelectedId(item.id);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const onSvgMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (!drag.snapshotSaved) {
      pushHistory();
      drag.snapshotSaved = true;
    }
    const p = toSvgCoords(e.clientX, e.clientY);
    setExtras((prev) =>
      prev.map((it) =>
        it.id === drag.id
          ? { ...it, x: Math.max(30, Math.min(570, p.x - drag.offsetX)), y: Math.max(30, Math.min(570, p.y - drag.offsetY)) }
          : it
      )
    );
  };

  const exportPng = async (scale = 2) => {
    if (!svgRef.current) return null;
    const prev = selectedId;
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 40));
    try {
      return await svgElementToPngDataUrl(svgRef.current, 1000, 1000, scale);
    } finally {
      setSelectedId(prev);
    }
  };

  const handleDownload = async () => {
    try {
      const png = await exportPng(2);
      if (!png) return;
      const slug = (snowmanName.trim() || "frost-snowman").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      triggerDownload(png, `${slug}.png`);
      frostAudio.playTone("sparkle");
      notify("Downloaded high-resolution PNG!");
    } catch {
      notify("Could not export PNG — please try again.", true);
    }
  };

  const handleShare = async () => {
    try {
      const png = await exportPng(2);
      if (!png) return;
      const slug = (snowmanName.trim() || "frost-snowman").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const res = await fetch(png);
      const blob = await res.blob();
      const file = new File([blob], `${slug}.png`, { type: "image/png" });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title: snowmanName.trim() || "My FROST Snowman", files: [file] });
        return;
      }
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        frostAudio.playTone("sparkle");
        notify("Snowman image copied to clipboard!");
        return;
      }
      triggerDownload(png, `${slug}.png`);
      notify("Image downloaded — ready to share!");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      notify("Could not share image right now.", true);
    }
  };

  const handleSave = async () => {
    try {
      let thumb: string | undefined;
      const png = await exportPng(1);
      if (png) {
        const img = new Image();
        thumb = await new Promise<string | undefined>((resolve) => {
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = 480;
            c.height = 480;
            c.getContext("2d")!.drawImage(img, 0, 0, 480, 480);
            resolve(c.toDataURL("image/jpeg", 0.72));
          };
          img.onerror = () => resolve(undefined);
          img.src = png;
        });
      }
      const { persisted } = trySaveCreation({
        id: recordId,
        kind: "snowman",
        title: snowmanName.trim() || "Sir Frosty",
        data: { ...opts, __stickers: extras },
        thumbnail: thumb,
      });
      if (persisted) {
        const badge = unlockSticker("made:snowman");
        evaluateChallenges(opts, extras, snowmanName);
        setElfCheer(true);
        window.setTimeout(() => setElfCheer(false), 1100);
        frostAudio.playTone("sparkle");
        notify(badge ? "Saved & unlocked Snowy Park badge!" : "Saved to My Creations!");
      } else {
        notify("Storage full — delete old creations in My Creations.", true);
      }
    } catch {
      notify("Could not save snowman — please try again.", true);
    }
  };

  const { balls, head, torso } = useMemo(() => getBalls(opts.shape), [opts.shape]);
  const sizeScale = SIZE_OPTIONS.find((s) => s.id === opts.size)?.scale || 1;
  const selectedItem = extras.find((e) => e.id === selectedId);

  const tabs: { id: SnowmanTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "body", label: "Body", Icon: UserRound },
    { id: "face", label: "Face", Icon: Smile },
    { id: "clothes", label: "Clothes", Icon: HardHat },
    { id: "arms", label: "Arms", Icon: GitBranch },
    { id: "extras", label: "Extras", Icon: Star },
  ];

  return (
    <div className="frost-stripes-fjord frost-grain min-h-[100dvh] text-snow">
      <StudioHeader back="/playground" backLabel="The village" title="Build a Snowman" />

      <main className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 lg:px-8">
        {/* Top Toolbar + Pip */}
        <div className="relative mb-5 flex flex-col items-center">
          <p className="caps text-[0.58rem] tracking-[0.26em] text-aurora/85">Snowy Park</p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {[
              { label: "Undo", Icon: Undo2, onClick: handleUndo, disabled: past.length === 0 },
              { label: "Redo", Icon: Redo2, onClick: handleRedo, disabled: future.length === 0 },
              { label: "Reset", Icon: RotateCcw, onClick: handleReset, disabled: false },
              { label: "Surprise", Icon: Dices, onClick: handleSurprise, disabled: false },
              { label: showOff ? "Edit" : "Show off", Icon: Eye, onClick: () => setShowOff((v) => !v), disabled: false },
              { label: "Download", Icon: Download, onClick: () => void handleDownload(), disabled: false },
              { label: "Share", Icon: Share2, onClick: () => void handleShare(), disabled: false },
            ].map(({ label, Icon, onClick, disabled }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                disabled={disabled}
                className="group flex flex-col items-center gap-1 disabled:opacity-35"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full border border-aurora/35 bg-midnight/85 text-snow transition-transform group-hover:-translate-y-0.5 group-hover:border-brass group-hover:text-brass">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="caps text-[0.46rem] text-frost/80">{label}</span>
              </button>
            ))}

            <button type="button" onClick={() => void handleSave()} className="group flex flex-col items-center gap-1">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-snow text-glacier shadow-lg transition-transform group-hover:-translate-y-0.5 group-hover:bg-brass">
                <Save className="h-4 w-4" />
              </span>
              <span className="caps text-[0.46rem] font-semibold text-snow">Save</span>
            </button>
          </div>

          {toast && (
            <div
              role="status"
              className={`mt-3 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium ${
                toast.isError ? "border-rose-400/50 bg-rose-900/40 text-rose-200" : "border-brass/50 bg-brass/20 text-brass"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              {toast.text}
              {!toast.isError && toast.text.includes("Saved") && (
                <button
                  type="button"
                  onClick={() => navigate("/playground/creations", { curtain: true, label: "my creations" })}
                  className="ml-1 underline underline-offset-2 hover:text-snow"
                >
                  View
                </button>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center justify-center lg:absolute lg:left-0 lg:top-0 lg:mt-0">
            <FrostElf
              size={62}
              cheer={elfCheer}
              message={TIPS[tipIndex]}
              bubbleSide="right"
              onClick={() => {
                setTipIndex((i) => (i + 1) % TIPS.length);
                frostAudio.playTone("pop");
              }}
            />
          </div>
        </div>

        {/* Main Studio Grid */}
        <div
          className={`grid gap-8 ${
            showOff ? "mx-auto max-w-xl grid-cols-1" : "lg:grid-cols-[1fr_0.82fr] lg:items-start"
          }`}
        >
          {/* Left Square Snowman Stage */}
          <section className="mx-auto flex w-full max-w-[540px] flex-col gap-3">
            <div className="overflow-hidden rounded-xl border-[6px] border-snow/90 bg-midnight shadow-[0_24px_56px_rgba(0,0,0,0.5)]">
              <svg
                ref={svgRef}
                viewBox="0 0 600 600"
                className="block h-auto w-full touch-none select-none"
                onPointerMove={onSvgMove}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerLeave={() => {
                  dragRef.current = null;
                }}
                onClick={() => setSelectedId(null)}
                aria-label="Interactive snowy park snowman scene"
              >
                <defs>
                  <linearGradient id="smSkyGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#0a162c" />
                    <stop offset="68%" stopColor="#263956" />
                    <stop offset="100%" stopColor="#5c6e85" />
                  </linearGradient>
                  <radialGradient id="smBallGrad" cx="36%" cy="28%" r="72%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="68%" stopColor="#f0f5fa" />
                    <stop offset="100%" stopColor="#ccdbe9" />
                  </radialGradient>
                </defs>

                <rect width="600" height="600" fill="url(#smSkyGrad)" />

                {/* Stars */}
                {STARS.map((s, i) => (
                  <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fffdf6" opacity={s.o} />
                ))}

                {/* Glowing Moon */}
                <circle cx="468" cy="112" r="68" fill="#fef3c7" opacity="0.12" />
                <circle cx="468" cy="112" r="42" fill="#f7eed1" />

                {/* Rolling Snow Hill */}
                <path d="M0 448 Q160 416 320 442 T600 434 V600 H0 Z" fill="#f7fbff" />
                <path d="M0 492 Q240 468 600 498 V600 H0 Z" fill="#e8f0f7" opacity="0.55" />

                {/* Ground Contact Shadow */}
                <ellipse cx="300" cy="488" rx={118 * sizeScale} ry="18" fill="#9fb2c7" opacity="0.4" />

                {/* Snowman */}
                <g transform={`translate(300 492) scale(${sizeScale})`}>
                  {renderArms(opts.arms, torso.cx, torso.cy, torso.rx)}
                  {balls.map((b, i) => (
                    <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill="url(#smBallGrad)" />
                  ))}
                  {renderButtons(opts.buttons, torso.cx, torso.cy, torso.ry)}
                  {renderScarf(opts.scarf, head.cx, head.cy + head.ry - 2, head.rx)}
                  {renderEyes(opts.eyes, head.cx, head.cy, head.rx)}
                  {renderNose(opts.nose, head.cx, head.cy, head.rx)}
                  {renderMouth(opts.mouth, head.cx, head.cy, head.rx)}
                  {renderHat(opts.hat, head.cx, head.cy - head.ry + 6, head.rx)}
                </g>

                {/* Draggable Extras */}
                {extras.map((item) => {
                  const isSel = item.id === selectedId && !showOff;
                  const sx = item.flip ? -item.scale : item.scale;
                  return (
                    <g
                      key={item.id}
                      transform={`translate(${item.x} ${item.y}) rotate(${item.rotation || 0}) scale(${sx} ${item.scale})`}
                      onPointerDown={(e) => onExtraDown(e, item)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(item.id);
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      {isSel && (
                        <circle
                          r="26"
                          fill="rgba(232,184,109,0.18)"
                          stroke="#e8b86d"
                          strokeWidth="2.2"
                          strokeDasharray="4 4"
                        />
                      )}
                      <StickerGlyph type={item.type} />
                    </g>
                  );
                })}

                {/* Optional Snowman Name Stamp */}
                {snowmanName.trim() && (
                  <text
                    x="300"
                    y="566"
                    textAnchor="middle"
                    fill="#0a1d36"
                    fontSize="28"
                    fontStyle="italic"
                    opacity="0.72"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    className="pointer-events-none"
                  >
                    {snowmanName.trim()}
                  </text>
                )}

                {/* Animated Falling Snow */}
                <g className="pointer-events-none">
                  {FLAKES.map((f) => (
                    <circle key={f.id} cx={f.x} cy={f.y} r={f.r} fill="#ffffff" opacity={f.o}>
                      <animateTransform
                        attributeName="transform"
                        type="translate"
                        values={`0 -20; ${f.drift} 620`}
                        dur={`${f.dur}s`}
                        begin={`${f.begin}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  ))}
                </g>
              </svg>
            </div>

            {selectedItem && !showOff && (
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-aurora/30 bg-midnight/90 px-3 py-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => updateSelected({ scale: Math.min(2.6, Number((selectedItem.scale + 0.16).toFixed(2))) })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2 py-1 text-xs hover:border-brass"
                >
                  <Plus className="h-3.5 w-3.5" /> Bigger
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ scale: Math.max(0.5, Number((selectedItem.scale - 0.16).toFixed(2))) })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2 py-1 text-xs hover:border-brass"
                >
                  <Minus className="h-3.5 w-3.5" /> Smaller
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ rotation: (selectedItem.rotation || 0) - 12 })}
                  className="rounded border border-aurora/30 bg-glacier p-1.5 hover:border-brass"
                  title="Turn left"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ rotation: (selectedItem.rotation || 0) + 12 })}
                  className="rounded border border-aurora/30 bg-glacier p-1.5 hover:border-brass"
                  title="Turn right"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ flip: !selectedItem.flip })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2 py-1 text-xs hover:border-brass"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip
                </button>
                <button
                  type="button"
                  onClick={duplicateSelected}
                  className="rounded border border-aurora/30 bg-glacier p-1.5 hover:border-brass"
                  title="Duplicate"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={removeSelected}
                  className="inline-flex items-center gap-1 rounded border border-rose-400/50 bg-rose-950/60 px-2 py-1 text-xs text-rose-200 hover:bg-rose-900"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="inline-flex items-center gap-1 rounded bg-snow px-2 py-1 text-xs font-semibold text-glacier"
                >
                  <X className="h-3.5 w-3.5" /> Done
                </button>
              </div>
            )}
          </section>

          {/* Right Frosted-Ice Customizer Panel */}
          {!showOff && (
            <div className="flex flex-col gap-5">
              <section className="rounded-xl bg-[#eef4fa] p-4 text-[#0a1d36] shadow-2xl sm:p-5">
                <label className="block">
                  <span className="caps text-[0.54rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    Name your snowman
                  </span>
                  <input
                    type="text"
                    value={snowmanName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSnowmanName(val);
                      evaluateChallenges(opts, extras, val);
                    }}
                    placeholder="Sir Frosty, Mr Carrot, Pebble..."
                    className="font-display mt-2 w-full rounded border border-[#0c4a6e]/20 bg-white px-3.5 py-2.5 text-lg text-[#0a1d36] placeholder:text-[#64748b]/70 focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                {/* 5 Icon Tabs */}
                <div className="mt-4 grid grid-cols-5 gap-1.5 border-b border-[#0c4a6e]/15 pb-3">
                  {tabs.map(({ id: tid, label, Icon }) => (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setTab(tid)}
                      className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2.5 text-center transition-all ${
                        tab === tid ? "bg-[#0369a1] text-white shadow" : "text-[#0a1d36]/75 hover:bg-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="caps text-[0.44rem] leading-none">{label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab Panels */}
                <div className="mt-4">
                  {tab === "body" && (
                    <div className="space-y-4">
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Shape</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {SHAPE_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ shape: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                opts.shape === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SnowmanPreviewSvg shape={opt.id} />
                              <span className="font-display text-[0.72rem] text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Size</p>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {SIZE_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ size: opt.id })}
                              className={`flex flex-col items-center justify-end gap-2 rounded-lg border-2 p-3 transition-all ${
                                opts.size === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <span
                                className="block rounded-full bg-white shadow-inner ring-1 ring-slate-200"
                                style={{ width: opt.dot, height: opt.dot }}
                              />
                              <span className="font-display text-[0.72rem] text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === "face" && (
                    <div className="space-y-4">
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Eyes</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {EYE_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ eyes: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                opts.eyes === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SnowmanPreviewSvg focus="head" eyes={opt.id} nose="none" />
                              <span className="font-display text-[0.72rem] text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Nose</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {NOSE_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ nose: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                opts.nose === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SnowmanPreviewSvg focus="head" eyes="coal" nose={opt.id} />
                              <span className="font-display text-[0.72rem] leading-tight text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Mouth</p>
                        <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                          {MOUTH_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ mouth: opt.id })}
                              className={`rounded-lg border-2 px-1 py-2 text-center font-display text-[0.7rem] transition-all ${
                                opts.mouth === opt.id
                                  ? "border-[#0369a1] bg-[#d7eaf9] text-[#0a1d36]"
                                  : "border-[#0c4a6e]/15 bg-white/80 text-[#334155] hover:bg-white"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === "clothes" && (
                    <div className="space-y-4">
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Hat</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {HAT_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ hat: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                opts.hat === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SnowmanPreviewSvg focus="head" hat={opt.id} eyes="coal" nose="carrot" />
                              <span className="font-display text-[0.72rem] leading-tight text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Scarf</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {SCARF_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ scarf: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                opts.scarf === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SnowmanPreviewSvg focus="torso" scarf={opt.id} />
                              <span className="font-display text-[0.72rem] leading-tight text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === "arms" && (
                    <div className="space-y-4">
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Arms</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {ARM_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ arms: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                opts.arms === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SnowmanPreviewSvg arms={opt.id} />
                              <span className="font-display text-[0.72rem] leading-tight text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Buttons</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {BUTTON_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ buttons: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                opts.buttons === opt.id ? "border-[#0369a1] bg-[#d7eaf9]" : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SnowmanPreviewSvg focus="torso" buttons={opt.id} />
                              <span className="font-display text-[0.72rem] leading-tight text-[#0a1d36]">{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === "extras" && (
                    <>
                      <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Friends &amp; Things</p>
                      <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-5">
                        {SNOWMAN_STICKERS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addExtra(item.id)}
                            className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-1.5 text-center transition-all hover:border-[#0369a1]/40 hover:bg-white"
                          >
                            <svg viewBox="-32 -32 64 64" className="h-11 w-11" aria-hidden="true">
                              <StickerGlyph type={item.id} />
                            </svg>
                            <span className="font-display text-[0.68rem] leading-tight text-[#1e293b]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="font-display mt-3 text-xs italic text-[#475569]">
                        Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                      </p>
                    </>
                  )}
                </div>
              </section>

              <ChallengePanel challenges={challenges} completedIds={completedChallenges} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
