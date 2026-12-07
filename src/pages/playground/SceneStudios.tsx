import React, { useEffect, useRef, useState } from "react";
import { Check, Dices, Download, Save, Trash2, Undo2 } from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { SnowCanvas } from "../../components/SnowCanvas";
import { frostAudio } from "../../lib/audio";
import { svgElementToPngDataUrl, triggerDownload } from "../../lib/exportCanvas";
import {
  getCreation,
  saveCreation,
  uid,
  unlockSticker,
  type CreationKind,
} from "../../lib/storage";

const BACKGROUNDS = [
  { id: "midnight", label: "Midnight Stars", top: "#061428", bottom: "#164e63" },
  { id: "aurora", label: "Aurora Night", top: "#06202a", bottom: "#0d9488" },
  { id: "twilight", label: "Winter Twilight", top: "#1e1b4b", bottom: "#6d28d9" },
  { id: "hearth", label: "Cranberry Dusk", top: "#3b0a1a", bottom: "#9f1239" },
];

function StudioShell({
  kind,
  studioTitle,
  defaultName,
  stickerId,
  initialId,
  initialData,
  defaultData,
  onRandomize,
  renderSvg,
  renderControls,
}: {
  kind: CreationKind;
  studioTitle: string;
  defaultName: string;
  stickerId: string;
  initialId?: string;
  initialData?: Record<string, unknown>;
  defaultData: Record<string, unknown>;
  onRandomize: () => Record<string, unknown>;
  renderSvg: (data: Record<string, unknown>, svgRef: React.RefObject<SVGSVGElement>) => React.ReactNode;
  renderControls: (
    data: Record<string, unknown>,
    update: (patch: Record<string, unknown>) => void
  ) => React.ReactNode;
}) {
  const existing = initialId ? getCreation(initialId) : undefined;
  const [recordId, setRecordId] = useState(() => existing?.id || uid(kind));
  const [title, setTitle] = useState(() => existing?.title || defaultName);
  const [history, setHistory] = useState<Record<string, unknown>[]>([
    existing?.data || initialData || defaultData,
  ]);
  const [status, setStatus] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const current = history[history.length - 1];

  useEffect(() => {
    document.title = `${studioTitle} · FROST`;
  }, [studioTitle]);

  const update = (patch: Record<string, unknown>) => {
    setHistory((prev) => [...prev.slice(-24), { ...prev[prev.length - 1], ...patch }]);
    frostAudio.playTone("pop");
  };

  const undo = () => {
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
      frostAudio.playTone("pop");
    }
  };

  const handleSave = async () => {
    let thumb: string | undefined;
    if (svgRef.current) {
      try {
        thumb = await svgElementToPngDataUrl(svgRef.current, 800, 600);
      } catch {
        // ignore thumbnail failure
      }
    }
    const saved = saveCreation({
      id: recordId,
      kind,
      title: title.trim() || defaultName,
      data: current,
      thumbnail: thumb,
    });
    setRecordId(saved.id);
    const newlyUnlocked = unlockSticker(stickerId);
    frostAudio.playTone("sparkle");
    setStatus(
      newlyUnlocked
        ? "Saved & unlocked a new Sticker Book badge!"
        : "Saved to Cosy Cottage Mantelpiece!"
    );
    window.setTimeout(() => setStatus(null), 3500);
  };

  const handleExport = async () => {
    if (!svgRef.current) return;
    try {
      const png = await svgElementToPngDataUrl(svgRef.current, 1200, 900);
      triggerDownload(png, `${(title || kind).toLowerCase().replace(/\s+/g, "-")}.png`);
      frostAudio.playTone("chime");
    } catch {
      setStatus("Could not export image.");
    }
  };

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader
        back="/playground"
        backLabel="Frost Village"
        title={studioTitle}
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-brass/50 bg-brass/15 px-3.5 text-[0.58rem] text-brass hover:bg-brass hover:text-glacier"
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-aurora/40 bg-midnight px-3.5 text-[0.58rem] text-aurora hover:border-aurora"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PNG</span>
            </button>
          </div>
        }
      />

      <main className="mx-auto grid max-w-[1380px] gap-6 px-4 py-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
        {/* Preview Stage */}
        <section className="frost-glass relative flex flex-col justify-between overflow-hidden rounded-3xl p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              aria-label="Creation title"
              value={title}
              maxLength={40}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 py-2 font-display text-xl text-snow"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={undo}
                disabled={history.length <= 1}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-aurora/25 bg-midnight px-3 text-[0.58rem] text-frost/80 hover:border-brass disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo
              </button>
              <button
                type="button"
                onClick={() => {
                  setHistory((prev) => [...prev.slice(-24), onRandomize()]);
                  frostAudio.playTone("sparkle");
                }}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-brass/50 bg-brass/15 px-3 text-[0.58rem] text-brass hover:bg-brass hover:text-glacier"
              >
                <Dices className="h-3.5 w-3.5" />
                Surprise Me
              </button>
            </div>
          </div>

          {status && (
            <div
              role="status"
              className="mb-3 flex items-center gap-2 rounded-xl border border-brass/50 bg-brass/20 px-4 py-2 text-xs font-medium text-brass"
            >
              <Check className="h-4 w-4" />
              {status}
            </div>
          )}

          <div className="relative overflow-hidden rounded-2xl border border-aurora/25 bg-glacier">
            <SnowCanvas density={0.25} className="z-10" />
            {renderSvg(current, svgRef)}
          </div>
        </section>

        {/* Controls */}
        <section className="frost-glass flex max-h-[680px] flex-col gap-5 overflow-y-auto rounded-3xl p-5 sm:p-6">
          {renderControls(current, update)}
        </section>
      </main>
    </div>
  );
}

function OptionChips({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string; swatch?: string }[];
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <p className="caps text-[0.6rem] text-aurora">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={value === opt.id}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
              value === opt.id
                ? "border-brass bg-brass/20 text-brass"
                : "border-aurora/20 bg-glacier/70 text-frost/85 hover:border-aurora/50"
            }`}
          >
            {opt.swatch && (
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/30"
                style={{ backgroundColor: opt.swatch }}
              />
            )}
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================== 1. SNOWMAN STUDIO =========================== */
export function SnowmanStudio({ id }: { id?: string }) {
  const defaultData = {
    bg: "midnight",
    body: "classic",
    hat: "tophat",
    scarf: "#be123c",
    eyes: "coal",
    nose: "carrot",
    mouth: "smile",
    arms: "twig",
    accessory: "lantern",
  };

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return (
    <StudioShell
      kind="snowman"
      studioTitle="Snowy Park · Build a Snowman"
      defaultName="Frosty Companion"
      stickerId="first-snowman"
      initialId={id}
      defaultData={defaultData}
      onRandomize={() => ({
        bg: pick(["midnight", "aurora", "twilight", "hearth"]),
        body: pick(["classic", "chubby", "tiny", "tower"]),
        hat: pick(["tophat", "beanie", "santa", "crown"]),
        scarf: pick(["#be123c", "#0f766e", "#e8b86d", "#2563eb", "#7c3aed"]),
        eyes: pick(["coal", "happy", "wink", "starry"]),
        nose: pick(["carrot", "button", "long"]),
        mouth: pick(["smile", "grin", "surprised"]),
        arms: pick(["twig", "mittens", "wave"]),
        accessory: pick(["none", "lantern", "candy", "robin"]),
      })}
      renderSvg={(d, ref) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[0];
        const scarf = String(d.scarf || "#be123c");
        const rBase = d.body === "chubby" ? 72 : d.body === "tiny" ? 50 : 60;
        const rMid = d.body === "chubby" ? 52 : d.body === "tiny" ? 38 : 44;
        const rHead = d.body === "tiny" ? 28 : 34;
        const baseY = 390;
        const midY = baseY - rBase - rMid + 20;
        const headY = midY - rMid - rHead + 14;

        return (
          <svg ref={ref} viewBox="0 0 800 560" className="block h-auto w-full">
            <defs>
              <linearGradient id="smSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={bg.top} />
                <stop offset="100%" stopColor={bg.bottom} />
              </linearGradient>
              <radialGradient id="smBall" cx="35%" cy="30%" r="75%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="70%" stopColor="#e2effa" />
                <stop offset="100%" stopColor="#b8d4ea" />
              </radialGradient>
            </defs>
            <rect width="800" height="560" fill="url(#smSky)" />
            <circle cx="670" cy="95" r="36" fill="#fef3c7" opacity="0.88" />
            {/* Background Pines */}
            {[110, 180, 640, 710].map((px, i) => (
              <g key={px} transform={`translate(${px} 440) scale(${0.85 + (i % 2) * 0.25})`}>
                <polygon points="0,-130 -36,-40 36,-40" fill="#0f3d2e" />
                <polygon points="0,-90 -46,0 46,0" fill="#0b2c22" />
              </g>
            ))}
            {/* Snow Ground */}
            <path d="M0 430 Q400 390 800 430 L800 560 L0 560Z" fill="#eef6fc" />
            <ellipse cx="400" cy="455" rx="95" ry="16" fill="#cbd5e1" opacity="0.6" />

            {/* Snowman Body */}
            <circle cx="400" cy={baseY} r={rBase} fill="url(#smBall)" />
            <circle cx="400" cy={midY} r={rMid} fill="url(#smBall)" />
            {d.body === "tower" && (
              <circle cx="400" cy={midY - 38} r={34} fill="url(#smBall)" />
            )}
            {/* Buttons */}
            {[-12, 8, 28].map((dy) => (
              <circle key={dy} cx="400" cy={midY + dy} r="4.5" fill="#0f172a" />
            ))}

            {/* Arms */}
            <path
              d={`M${400 - rMid + 4} ${midY} L${400 - rMid - 64} ${midY - 26}`}
              stroke="#5c3422"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d={`M${400 + rMid - 4} ${midY} L${400 + rMid + 64} ${
                d.arms === "wave" ? midY - 46 : midY - 20
              }`}
              stroke="#5c3422"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {d.arms === "mittens" && (
              <>
                <circle cx={400 - rMid - 66} cy={midY - 28} r="12" fill={scarf} />
                <circle cx={400 + rMid + 66} cy={midY - 22} r="12" fill={scarf} />
              </>
            )}

            {/* Accessory */}
            {d.accessory === "lantern" && (
              <g transform={`translate(${400 + rMid + 66} ${midY - 12})`}>
                <rect x="-12" y="0" width="24" height="32" rx="4" fill="#1e293b" />
                <rect x="-7" y="6" width="14" height="20" rx="2" fill="#fbbf24" />
              </g>
            )}
            {d.accessory === "candy" && (
              <path
                d={`M${400 + rMid + 62} ${midY + 25} v-55 a12 12 0 0 1 24 0`}
                fill="none"
                stroke="#be123c"
                strokeWidth="9"
                strokeLinecap="round"
              />
            )}
            {d.accessory === "robin" && (
              <g transform={`translate(${400 - rMid - 50} ${midY - 30})`}>
                <ellipse cx="0" cy="0" rx="11" ry="8" fill="#78350f" />
                <circle cx="8" cy="-4" r="6" fill="#78350f" />
                <circle cx="5" cy="2" r="5" fill="#dc2626" />
              </g>
            )}

            {/* Head */}
            <circle cx="400" cy={headY} r={rHead} fill="url(#smBall)" />

            {/* Scarf */}
            <path
              d={`M${400 - rHead + 2} ${headY + rHead - 6} q${rHead - 2} 14 ${rHead * 2 - 4} 0 l4 14 q-${rHead} 12 -${rHead * 2 + 4} 0z`}
              fill={scarf}
            />
            <path
              d={`M${400 + 12} ${headY + rHead} l10 46 l18 -4 l-10 -44z`}
              fill={scarf}
            />

            {/* Eyes */}
            {d.eyes === "coal" && (
              <>
                <circle cx="387" cy={headY - 8} r="4" fill="#0f172a" />
                <circle cx="413" cy={headY - 8} r="4" fill="#0f172a" />
              </>
            )}
            {d.eyes === "happy" && (
              <>
                <path d={`M380 ${headY - 6} q7 -8 14 0`} stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d={`M406 ${headY - 6} q7 -8 14 0`} stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round" />
              </>
            )}
            {d.eyes === "wink" && (
              <>
                <circle cx="387" cy={headY - 8} r="4" fill="#0f172a" />
                <path d={`M406 ${headY - 7} q7 -7 14 0`} stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round" />
              </>
            )}
            {d.eyes === "starry" && (
              <>
                <circle cx="387" cy={headY - 8} r="5.5" fill="#e8b86d" />
                <circle cx="413" cy={headY - 8} r="5.5" fill="#e8b86d" />
              </>
            )}

            {/* Nose */}
            {d.nose === "button" ? (
              <circle cx="400" cy={headY + 2} r="5" fill="#f97316" />
            ) : (
              <polygon
                points={`400,${headY - 1} ${d.nose === "long" ? 442 : 426},${headY + 4} 400,${headY + 8}`}
                fill="#f97316"
              />
            )}

            {/* Mouth */}
            {d.mouth === "smile" && (
              <path d={`M386 ${headY + 13} q14 12 28 0`} stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round" />
            )}
            {d.mouth === "grin" && (
              <path d={`M384 ${headY + 11} q16 18 32 0 z`} fill="#0f172a" />
            )}
            {d.mouth === "surprised" && (
              <circle cx="400" cy={headY + 16} r="6" fill="#0f172a" />
            )}

            {/* Hat */}
            {d.hat === "tophat" && (
              <g transform={`translate(400 ${headY - rHead + 6})`}>
                <rect x="-36" y="-4" width="72" height="10" rx="4" fill="#0f172a" />
                <rect x="-24" y="-42" width="48" height="40" rx="4" fill="#0f172a" />
                <rect x="-24" y="-12" width="48" height="8" fill={scarf} />
              </g>
            )}
            {d.hat === "beanie" && (
              <g transform={`translate(400 ${headY - rHead + 8})`}>
                <path d="M-32 0 q0 -38 32 -38 q32 0 32 38z" fill={scarf} />
                <rect x="-35" y="-6" width="70" height="12" rx="6" fill="#f8fbff" />
                <circle cx="0" cy="-42" r="9" fill="#f8fbff" />
              </g>
            )}
            {d.hat === "santa" && (
              <g transform={`translate(400 ${headY - rHead + 8})`}>
                <path d="M-32 0 Q-18 -46 34 -34 Q24 -12 30 0Z" fill="#be123c" />
                <rect x="-34" y="-5" width="68" height="12" rx="6" fill="#f8fbff" />
                <circle cx="38" cy="-32" r="9" fill="#f8fbff" />
              </g>
            )}
            {d.hat === "crown" && (
              <polygon
                points={`372,${headY - rHead + 6} 376,${headY - rHead - 22} 390,${headY - rHead - 6} 400,${headY - rHead - 28} 410,${headY - rHead - 6} 424,${headY - rHead - 22} 428,${headY - rHead + 6}`}
                fill="#e8b86d"
              />
            )}
          </svg>
        );
      }}
      renderControls={(d, update) => (
        <>
          <OptionChips
            label="Winter Sky"
            value={String(d.bg)}
            onChange={(bg) => update({ bg })}
            options={BACKGROUNDS.map((b) => ({ id: b.id, label: b.label, swatch: b.bottom }))}
          />
          <OptionChips
            label="Snow Silhouette"
            value={String(d.body)}
            onChange={(body) => update({ body })}
            options={[
              { id: "classic", label: "Classic" },
              { id: "chubby", label: "Chubby" },
              { id: "tiny", label: "Tiny" },
              { id: "tower", label: "Tower" },
            ]}
          />
          <OptionChips
            label="Hat"
            value={String(d.hat)}
            onChange={(hat) => update({ hat })}
            options={[
              { id: "tophat", label: "Top Hat" },
              { id: "beanie", label: "Winter Beanie" },
              { id: "santa", label: "Santa Hat" },
              { id: "crown", label: "Gold Crown" },
            ]}
          />
          <OptionChips
            label="Scarf Colour"
            value={String(d.scarf)}
            onChange={(scarf) => update({ scarf })}
            options={[
              { id: "#be123c", label: "Cranberry", swatch: "#be123c" },
              { id: "#0f766e", label: "Spruce", swatch: "#0f766e" },
              { id: "#e8b86d", label: "Gold", swatch: "#e8b86d" },
              { id: "#2563eb", label: "Frost Blue", swatch: "#2563eb" },
              { id: "#7c3aed", label: "Plum", swatch: "#7c3aed" },
            ]}
          />
          <OptionChips
            label="Eyes & Expression"
            value={String(d.eyes)}
            onChange={(eyes) => update({ eyes })}
            options={[
              { id: "coal", label: "Coal" },
              { id: "happy", label: "Happy" },
              { id: "wink", label: "Wink" },
              { id: "starry", label: "Starry" },
            ]}
          />
          <OptionChips
            label="Nose"
            value={String(d.nose)}
            onChange={(nose) => update({ nose })}
            options={[
              { id: "carrot", label: "Carrot" },
              { id: "long", label: "Long Carrot" },
              { id: "button", label: "Button" },
            ]}
          />
          <OptionChips
            label="Smile"
            value={String(d.mouth)}
            onChange={(mouth) => update({ mouth })}
            options={[
              { id: "smile", label: "Warm Smile" },
              { id: "grin", label: "Big Grin" },
              { id: "surprised", label: "Oh!" },
            ]}
          />
          <OptionChips
            label="Arms & Accessory"
            value={String(d.accessory)}
            onChange={(accessory) => update({ accessory })}
            options={[
              { id: "lantern", label: "Lantern" },
              { id: "candy", label: "Candy Cane" },
              { id: "robin", label: "Snow Robin" },
              { id: "none", label: "None" },
            ]}
          />
        </>
      )}
    />
  );
}

/* =========================== 2. CHRISTMAS TREE STUDIO =========================== */
export function TreeStudio({ id }: { id?: string }) {
  const defaultData = {
    bg: "midnight",
    treeColor: "#0f3d2e",
    lights: "warm",
    garland: "gold",
    topper: "star",
    baubles: "classic",
    gifts: "yes",
  };

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return (
    <StudioShell
      kind="tree"
      studioTitle="Christmas Square · Design a Tree"
      defaultName="Starlight Spruce"
      stickerId="tree-trimmer"
      initialId={id}
      defaultData={defaultData}
      onRandomize={() => ({
        bg: pick(["midnight", "aurora", "twilight", "hearth"]),
        treeColor: pick(["#0f3d2e", "#166534", "#115e59", "#dbeafe"]),
        lights: pick(["warm", "rainbow", "ice", "none"]),
        garland: pick(["gold", "cranberry", "snow", "none"]),
        topper: pick(["star", "angel", "bow"]),
        baubles: pick(["classic", "gold", "frost"]),
        gifts: pick(["yes", "none"]),
      })}
      renderSvg={(d, ref) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[0];
        const treeColor = String(d.treeColor || "#0f3d2e");
        const baubleColors =
          d.baubles === "gold"
            ? ["#e8b86d", "#fef08a", "#f59e0b"]
            : d.baubles === "frost"
            ? ["#7dd3fc", "#f8fbff", "#38bdf8"]
            : ["#be123c", "#e8b86d", "#f8fbff"];

        const lightPalette =
          d.lights === "rainbow"
            ? ["#fb7185", "#fbbf24", "#38bdf8", "#34d399"]
            : d.lights === "ice"
            ? ["#e0f2fe", "#7dd3fc", "#38bdf8"]
            : ["#fef08a", "#fbbf24", "#f59e0b"];

        const ornamentCoords = [
          [400, 175], [372, 225], [428, 225], [350, 290], [402, 275], [452, 295],
          [325, 355], [380, 345], [435, 360], [478, 355], [305, 415], [365, 410], [430, 415], [492, 415],
        ];

        return (
          <svg ref={ref} viewBox="0 0 800 560" className="block h-auto w-full">
            <defs>
              <linearGradient id="trSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={bg.top} />
                <stop offset="100%" stopColor={bg.bottom} />
              </linearGradient>
            </defs>
            <rect width="800" height="560" fill="url(#trSky)" />
            <path d="M0 445 Q400 420 800 445 L800 560 L0 560Z" fill="#eef6fc" />

            {/* Trunk */}
            <rect x="380" y="425" width="40" height="55" rx="4" fill="#5c3422" />

            {/* Tree Tiers */}
            <polygon points="400,115 320,235 480,235" fill={treeColor} />
            <polygon points="400,175 290,315 510,315" fill={treeColor} />
            <polygon points="400,245 255,390 545,390" fill={treeColor} />
            <polygon points="400,315 225,445 575,445" fill={treeColor} />

            {/* Garland */}
            {d.garland !== "none" && (
              <g
                fill="none"
                stroke={d.garland === "gold" ? "#e8b86d" : d.garland === "cranberry" ? "#be123c" : "#f8fbff"}
                strokeWidth="5"
                strokeDasharray={d.garland === "cranberry" ? "2 10" : "none"}
                strokeLinecap="round"
              >
                <path d="M335 215 Q400 245 465 215" />
                <path d="M300 295 Q400 335 500 295" />
                <path d="M268 375 Q400 420 532 375" />
              </g>
            )}

            {/* Baubles */}
            {ornamentCoords.map(([ox, oy], idx) => (
              <g key={idx}>
                <circle cx={ox} cy={oy} r="10" fill={baubleColors[idx % baubleColors.length]} />
                <circle cx={ox - 3} cy={oy - 3} r="2.8" fill="#ffffff" opacity="0.65" />
              </g>
            ))}

            {/* Twinkling Lights */}
            {d.lights !== "none" &&
              ornamentCoords.map(([lx, ly], idx) => (
                <circle
                  key={`l-${idx}`}
                  cx={lx + (idx % 2 === 0 ? 16 : -16)}
                  cy={ly + 14}
                  r="4.2"
                  fill={lightPalette[idx % lightPalette.length]}
                  className="animate-frost-flicker"
                />
              ))}

            {/* Topper */}
            {d.topper === "star" && (
              <path
                d="M400 72 l8 20 22 2 -17 14 5 21 -18 -12 -18 12 5 -21 -17 -14 22 -2z"
                fill="#e8b86d"
              />
            )}
            {d.topper === "bow" && (
              <g transform="translate(400 112)">
                <path d="M0 0 C-28 -24 -42 10 -6 8 Z" fill="#be123c" />
                <path d="M0 0 C28 -24 42 10 6 8 Z" fill="#be123c" />
                <circle cx="0" cy="4" r="7" fill="#9f1239" />
              </g>
            )}
            {d.topper === "angel" && (
              <g transform="translate(400 102)">
                <path d="M-24 10 Q0 -12 24 10 L14 20 L-14 20Z" fill="#f8fbff" opacity="0.85" />
                <polygon points="0,-6 -14,22 14,22" fill="#e8b86d" />
                <circle cx="0" cy="-14" r="8" fill="#fef3c7" />
              </g>
            )}

            {/* Gifts under tree */}
            {d.gifts === "yes" && (
              <g>
                <rect x="265" y="438" width="52" height="44" rx="4" fill="#be123c" />
                <rect x="287" y="438" width="8" height="44" fill="#e8b86d" />
                <rect x="468" y="432" width="60" height="50" rx="4" fill="#1e3a8a" />
                <rect x="494" y="432" width="8" height="50" fill="#f8fbff" />
                <rect x="330" y="452" width="42" height="32" rx="4" fill="#e8b86d" />
                <rect x="348" y="452" width="6" height="32" fill="#be123c" />
              </g>
            )}
          </svg>
        );
      }}
      renderControls={(d, update) => (
        <>
          <OptionChips
            label="Winter Backdrop"
            value={String(d.bg)}
            onChange={(bg) => update({ bg })}
            options={BACKGROUNDS.map((b) => ({ id: b.id, label: b.label, swatch: b.bottom }))}
          />
          <OptionChips
            label="Pine Foliage"
            value={String(d.treeColor)}
            onChange={(treeColor) => update({ treeColor })}
            options={[
              { id: "#0f3d2e", label: "Nordic Spruce", swatch: "#0f3d2e" },
              { id: "#166534", label: "Evergreen", swatch: "#166534" },
              { id: "#115e59", label: "Blue Fir", swatch: "#115e59" },
              { id: "#dbeafe", label: "Frosted White", swatch: "#dbeafe" },
            ]}
          />
          <OptionChips
            label="Tree Topper"
            value={String(d.topper)}
            onChange={(topper) => update({ topper })}
            options={[
              { id: "star", label: "North Star" },
              { id: "angel", label: "Winter Angel" },
              { id: "bow", label: "Velvet Bow" },
            ]}
          />
          <OptionChips
            label="Fairy Lights"
            value={String(d.lights)}
            onChange={(lights) => update({ lights })}
            options={[
              { id: "warm", label: "Warm Gold" },
              { id: "ice", label: "Ice Blue" },
              { id: "rainbow", label: "Festive Multi" },
              { id: "none", label: "Off" },
            ]}
          />
          <OptionChips
            label="Garland"
            value={String(d.garland)}
            onChange={(garland) => update({ garland })}
            options={[
              { id: "gold", label: "Gold Tinsel" },
              { id: "cranberry", label: "Cranberry Beads" },
              { id: "snow", label: "Snow Ribbon" },
              { id: "none", label: "None" },
            ]}
          />
          <OptionChips
            label="Baubles"
            value={String(d.baubles)}
            onChange={(baubles) => update({ baubles })}
            options={[
              { id: "classic", label: "Cranberry & Gold" },
              { id: "gold", label: "All Brass" },
              { id: "frost", label: "Crystal Frost" },
            ]}
          />
          <OptionChips
            label="Presents Underneath"
            value={String(d.gifts)}
            onChange={(gifts) => update({ gifts })}
            options={[
              { id: "yes", label: "Wrapped Gifts" },
              { id: "none", label: "None" },
            ]}
          />
        </>
      )}
    />
  );
}

/* =========================== 3. GINGERBREAD CHALET STUDIO =========================== */
export function GingerbreadStudio({ id }: { id?: string }) {
  const defaultData = {
    bg: "hearth",
    style: "cottage",
    dough: "#b9733f",
    roof: "shingles",
    icing: "drips",
    sweets: "peppermint",
  };

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return (
    <StudioShell
      kind="gingerbread"
      studioTitle="Gingerbread Bakery · Ice a Chalet"
      defaultName="Sugarplum Chalet"
      stickerId="sugar-architect"
      initialId={id}
      defaultData={defaultData}
      onRandomize={() => ({
        bg: pick(["midnight", "aurora", "twilight", "hearth"]),
        style: pick(["cottage", "townhouse", "chalet"]),
        dough: pick(["#b9733f", "#8f5426", "#d49b6a"]),
        roof: pick(["plain", "shingles", "chocolate", "wafer"]),
        icing: pick(["drips", "scallops", "zigzag"]),
        sweets: pick(["peppermint", "gumdrops", "stars"]),
      })}
      renderSvg={(d, ref) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[3];
        const dough = String(d.dough || "#b9733f");
        const roofFill =
          d.roof === "chocolate" ? "#451a03" : d.roof === "wafer" ? "#d97706" : "#7c2d12";

        return (
          <svg ref={ref} viewBox="0 0 800 560" className="block h-auto w-full">
            <defs>
              <linearGradient id="gbSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={bg.top} />
                <stop offset="100%" stopColor={bg.bottom} />
              </linearGradient>
            </defs>
            <rect width="800" height="560" fill="url(#gbSky)" />
            <path d="M0 430 Q400 400 800 430 L800 560 L0 560Z" fill="#fffbf7" />

            {/* Chimney */}
            <rect x="495" y="135" width="46" height="80" fill="#9f1239" />
            <rect x="488" y="128" width="60" height="14" rx="6" fill="#fffbf7" />

            {/* Main Cookie House */}
            <rect
              x={d.style === "townhouse" ? 260 : 230}
              y={d.style === "townhouse" ? 210 : 240}
              width={d.style === "townhouse" ? 280 : 340}
              height={d.style === "townhouse" ? 230 : 200}
              rx="8"
              fill={dough}
              stroke="#5c3422"
              strokeWidth="4"
            />

            {/* Roof */}
            <polygon
              points={
                d.style === "townhouse"
                  ? "240,218 400,110 560,218"
                  : "205,248 400,122 595,248"
              }
              fill={roofFill}
            />

            {/* Roof texture */}
            {d.roof === "shingles" &&
              [175, 198, 222].map((ry, idx) => (
                <path
                  key={ry}
                  d={`M${310 - idx * 36} ${ry} Q400 ${ry + 18} ${490 + idx * 36} ${ry}`}
                  fill="none"
                  stroke="#fde68a"
                  strokeOpacity="0.45"
                  strokeWidth="4"
                  strokeDasharray="16 10"
                />
              ))}

            {/* Icing Roof Border */}
            <path
              d={
                d.style === "townhouse"
                  ? "M240 218 L400 110 L560 218"
                  : "M205 248 L400 122 L595 248"
              }
              fill="none"
              stroke="#fffbf7"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Eave Icing */}
            {d.icing === "drips" && (
              <path
                d="M210 250 q15 24 30 0 q15 16 30 0 q15 28 30 0 q15 14 30 0 q15 26 30 0 q15 16 30 0 q15 24 30 0 q15 16 30 0 q15 24 30 0 q15 14 30 0 q15 24 30 0"
                fill="#fffbf7"
              />
            )}
            {d.icing === "zigzag" && (
              <path
                d="M225 256 l25 14 25 -14 25 14 25 -14 25 14 25 -14 25 14 25 -14 25 14 25 -14 25 14 25 -14 25 14"
                fill="none"
                stroke="#fffbf7"
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}

            {/* Door */}
            <rect x="366" y="340" width="68" height="100" rx="34" fill="#7c2d12" stroke="#fffbf7" strokeWidth="6" />
            <circle cx="420" cy="395" r="5" fill="#e8b86d" />

            {/* Windows */}
            {[275, 475].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="295" width="54" height="54" rx="8" fill="#fbbf24" stroke="#fffbf7" strokeWidth="6" />
                <path d={`M${wx + 27} 295 v54 M${wx} 322 h54`} stroke="#fffbf7" strokeWidth="4" />
              </g>
            ))}

            {/* Sweets */}
            {d.sweets === "peppermint" &&
              [245, 315, 485, 555].map((sx, idx) => (
                <g key={sx} transform={`translate(${sx} 420)`}>
                  <circle r="16" fill="#fffbf7" stroke="#be123c" strokeWidth="5" />
                  <circle r="6" fill={idx % 2 === 0 ? "#be123c" : "#15803d"} />
                </g>
              ))}
            {d.sweets === "gumdrops" &&
              [250, 305, 495, 550].map((gx, idx) => (
                <path
                  key={gx}
                  d={`M${gx - 14} 440 q14 -34 28 0z`}
                  fill={["#be123c", "#16a34a", "#f59e0b", "#38bdf8"][idx]}
                />
              ))}
            {d.sweets === "stars" &&
              [260, 400, 540].map((sx, idx) => (
                <circle key={sx} cx={sx} cy={idx === 1 ? 170 : 272} r="10" fill="#fbbf24" />
              ))}
          </svg>
        );
      }}
      renderControls={(d, update) => (
        <>
          <OptionChips
            label="Sky"
            value={String(d.bg)}
            onChange={(bg) => update({ bg })}
            options={BACKGROUNDS.map((b) => ({ id: b.id, label: b.label, swatch: b.bottom }))}
          />
          <OptionChips
            label="Architecture"
            value={String(d.style)}
            onChange={(style) => update({ style })}
            options={[
              { id: "cottage", label: "Cottage" },
              { id: "townhouse", label: "Townhouse" },
              { id: "chalet", label: "Alpine Chalet" },
            ]}
          />
          <OptionChips
            label="Gingerbread Dough"
            value={String(d.dough)}
            onChange={(dough) => update({ dough })}
            options={[
              { id: "#b9733f", label: "Classic Honey", swatch: "#b9733f" },
              { id: "#8f5426", label: "Dark Molasses", swatch: "#8f5426" },
              { id: "#d49b6a", label: "Spiced Sugar", swatch: "#d49b6a" },
            ]}
          />
          <OptionChips
            label="Roof Baking"
            value={String(d.roof)}
            onChange={(roof) => update({ roof })}
            options={[
              { id: "shingles", label: "Shingles" },
              { id: "chocolate", label: "Dark Chocolate" },
              { id: "wafer", label: "Caramel Wafer" },
              { id: "plain", label: "Plain" },
            ]}
          />
          <OptionChips
            label="Icing Trim"
            value={String(d.icing)}
            onChange={(icing) => update({ icing })}
            options={[
              { id: "drips", label: "Snow Drips" },
              { id: "zigzag", label: "Zigzag Piping" },
              { id: "scallops", label: "Clean Frost" },
            ]}
          />
          <OptionChips
            label="Sweets & Candy"
            value={String(d.sweets)}
            onChange={(sweets) => update({ sweets })}
            options={[
              { id: "peppermint", label: "Peppermints" },
              { id: "gumdrops", label: "Gumdrops" },
              { id: "stars", label: "Sugar Stars" },
            ]}
          />
        </>
      )}
    />
  );
}

/* =========================== 4. MODEL VILLAGE STUDIO =========================== */
interface VillagePiece {
  id: string;
  kind: "cottage" | "church" | "pine" | "snowman" | "lamp" | "rink";
  x: number;
  y: number;
  scale: number;
}

export function VillageStudio({ id }: { id?: string }) {
  const defaultPieces: VillagePiece[] = [
    { id: "vp1", kind: "church", x: 400, y: 310, scale: 1.1 },
    { id: "vp2", kind: "cottage", x: 220, y: 340, scale: 1 },
    { id: "vp3", kind: "cottage", x: 580, y: 345, scale: 0.95 },
    { id: "vp4", kind: "pine", x: 130, y: 360, scale: 1 },
    { id: "vp5", kind: "pine", x: 685, y: 350, scale: 1.05 },
    { id: "vp6", kind: "snowman", x: 320, y: 420, scale: 1 },
    { id: "vp7", kind: "lamp", x: 485, y: 410, scale: 1 },
  ];

  return (
    <StudioShell
      kind="village"
      studioTitle="The Model Village · Town Builder"
      defaultName="Frost Hollow"
      stickerId="village-mayor"
      initialId={id}
      defaultData={{ bg: "midnight", pieces: defaultPieces }}
      onRandomize={() => ({
        bg: BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)].id,
        pieces: defaultPieces.map((p) => ({
          ...p,
          x: Math.max(90, Math.min(710, p.x + (Math.random() - 0.5) * 90)),
        })),
      })}
      renderSvg={(d, ref) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[0];
        const pieces = (d.pieces as VillagePiece[]) || defaultPieces;
        const sorted = [...pieces].sort((a, b) => a.y - b.y);

        return (
          <svg ref={ref} viewBox="0 0 800 560" className="block h-auto w-full">
            <defs>
              <linearGradient id="mvSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={bg.top} />
                <stop offset="100%" stopColor={bg.bottom} />
              </linearGradient>
            </defs>
            <rect width="800" height="560" fill="url(#mvSky)" />
            <circle cx="140" cy="95" r="34" fill="#fef3c7" opacity="0.9" />
            <path d="M0 290 L160 190 L310 270 L470 165 L640 265 L800 195 L800 560 L0 560Z" fill="#0b1f33" />
            <path d="M0 325 Q400 280 800 325 L800 560 L0 560Z" fill="#e8f4fc" />

            {sorted.map((p) => (
              <g key={p.id} transform={`translate(${p.x} ${p.y}) scale(${p.scale})`}>
                {p.kind === "cottage" && (
                  <g>
                    <rect x="-42" y="-56" width="84" height="56" fill="#7c3f26" />
                    <polygon points="-50,-54 0,-96 50,-54" fill="#9f1239" />
                    <polyline points="-52,-55 0,-98 52,-55" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
                    <rect x="-26" y="-40" width="16" height="18" fill="#fbbf24" />
                    <rect x="10" y="-40" width="16" height="18" fill="#fbbf24" />
                    <rect x="-9" y="-28" width="18" height="28" rx="9" fill="#0f172a" />
                  </g>
                )}
                {p.kind === "church" && (
                  <g>
                    <rect x="-36" y="-82" width="72" height="82" fill="#e2e8f0" />
                    <polygon points="-44,-80 0,-148 44,-80" fill="#0f3d2e" />
                    <circle cx="0" cy="-98" r="10" fill="#fbbf24" />
                    <rect x="-12" y="-36" width="24" height="36" rx="12" fill="#1e293b" />
                  </g>
                )}
                {p.kind === "pine" && (
                  <g>
                    <rect x="-5" y="-14" width="10" height="14" fill="#451a03" />
                    <polygon points="0,-105 -30,-48 30,-48" fill="#154e3a" />
                    <polygon points="0,-72 -38,-12 38,-12" fill="#0f3d2e" />
                  </g>
                )}
                {p.kind === "snowman" && (
                  <g>
                    <circle cx="0" cy="-14" r="16" fill="#fff" stroke="#bae6fd" />
                    <circle cx="0" cy="-36" r="12" fill="#fff" stroke="#bae6fd" />
                    <path d="M-9 -27 h18 v5 h-18z" fill="#be123c" />
                  </g>
                )}
                {p.kind === "lamp" && (
                  <g>
                    <rect x="-3" y="-65" width="6" height="65" fill="#0f172a" />
                    <circle cx="0" cy="-70" r="10" fill="#fbbf24" />
                  </g>
                )}
                {p.kind === "rink" && (
                  <ellipse cx="0" cy="0" rx="68" ry="24" fill="#7dd3fc" stroke="#f8fbff" strokeWidth="4" />
                )}
              </g>
            ))}
          </svg>
        );
      }}
      renderControls={(d, update) => {
        const pieces = (d.pieces as VillagePiece[]) || [];
        const addPiece = (kind: VillagePiece["kind"]) => {
          if (pieces.length >= 16) return;
          update({
            pieces: [
              ...pieces,
              {
                id: uid("vp"),
                kind,
                x: Math.round(140 + Math.random() * 520),
                y: Math.round(330 + Math.random() * 140),
                scale: 1,
              },
            ],
          });
        };

        return (
          <>
            <OptionChips
              label="Sky Theme"
              value={String(d.bg)}
              onChange={(bg) => update({ bg })}
              options={BACKGROUNDS.map((b) => ({ id: b.id, label: b.label, swatch: b.bottom }))}
            />

            <div>
              <p className="caps text-[0.6rem] text-aurora">Add Buildings &amp; Props</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { kind: "cottage", label: "Cottage", icon: "🏠" },
                    { kind: "church", label: "Chapel", icon: "⛪" },
                    { kind: "pine", label: "Pine", icon: "🌲" },
                    { kind: "snowman", label: "Snowman", icon: "⛄" },
                    { kind: "lamp", label: "Lantern", icon: "🏮" },
                    { kind: "rink", label: "Ice Rink", icon: "⛸️" },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.kind}
                    type="button"
                    onClick={() => addPiece(b.kind)}
                    className="flex flex-col items-center gap-1 rounded-xl border border-aurora/25 bg-glacier/70 p-2.5 text-xs text-snow hover:border-brass"
                  >
                    <span className="text-lg">{b.icon}</span>
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="caps text-[0.6rem] text-aurora">Arrange Town ({pieces.length}/16)</p>
              {pieces.map((p, idx) => (
                <div key={p.id} className="rounded-xl border border-aurora/20 bg-glacier/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-snow">
                      #{idx + 1} · {p.kind}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${p.kind}`}
                      onClick={() => update({ pieces: pieces.filter((x) => x.id !== p.id) })}
                      className="rounded-lg p-1 text-frost/60 hover:text-cranberry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-frost/75">
                    <label className="flex flex-col gap-1">
                      <span>Left/Right</span>
                      <input
                        type="range"
                        min="70"
                        max="730"
                        value={p.x}
                        onChange={(e) =>
                          update({
                            pieces: pieces.map((it) =>
                              it.id === p.id ? { ...it, x: Number(e.target.value) } : it
                            ),
                          })
                        }
                        className="accent-brass"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span>Depth (Front/Back)</span>
                      <input
                        type="range"
                        min="300"
                        max="510"
                        value={p.y}
                        onChange={(e) =>
                          update({
                            pieces: pieces.map((it) =>
                              it.id === p.id ? { ...it, y: Number(e.target.value) } : it
                            ),
                          })
                        }
                        className="accent-brass"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </>
        );
      }}
    />
  );
}
