import React, { useEffect, useRef, useState } from "react";
import { Dices, Download, FlipHorizontal2, Save, Star, Trash2, Undo2 } from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { SnowCanvas } from "../../components/SnowCanvas";
import { ChallengePanel } from "../../components/ChallengePanel";
import {
  GINGERBREAD_STICKERS,
  SNOWMAN_STICKERS,
  StickerGlyph,
  StickerPreviewIcon,
  TREE_BAUBLES,
  TREE_GIFTS,
  TREE_ORNAMENTS,
  VILLAGE_FOLK,
  VILLAGE_HOUSES,
  VILLAGE_NATURE,
  VILLAGE_STREET,
  type StickerCatalogItem,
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
  type CreationKind,
} from "../../lib/storage";

export interface PlacedSticker {
  id: string;
  type: string;
  x: number;
  y: number;
  scale: number;
  flip?: boolean;
}

const BACKGROUNDS = [
  { id: "midnight", label: "Midnight Stars", top: "#061428", bottom: "#164e63" },
  { id: "aurora", label: "Aurora Night", top: "#06202a", bottom: "#0d9488" },
  { id: "twilight", label: "Winter Twilight", top: "#1e1b4b", bottom: "#6d28d9" },
  { id: "hearth", label: "Cranberry Dusk", top: "#3b0a1a", bottom: "#9f1239" },
];

interface StudioChallengeRule {
  id: string;
  test: (data: Record<string, unknown>, title: string, stickers: PlacedSticker[]) => boolean;
}

function StickerPalette({
  title,
  items,
  onAdd,
}: {
  title: string;
  items: StickerCatalogItem[];
  onAdd: (type: string) => void;
}) {
  return (
    <div>
      <p className="caps text-[0.6rem] text-aurora">{title}</p>
      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onAdd(item.id)}
            className="flex flex-col items-center gap-1 rounded-xl border border-aurora/20 bg-glacier/70 p-2 text-center text-[0.68rem] text-snow transition-colors hover:border-brass hover:bg-brass/10"
          >
            <StickerPreviewIcon type={item.id} />
            <span className="line-clamp-1">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StudioShell({
  kind,
  studioTitle,
  defaultName,
  stickerBadgeId,
  workshopName,
  challengeRules,
  initialId,
  defaultData,
  defaultStickers = [],
  onRandomize,
  renderSvgScene,
  renderControls,
}: {
  kind: CreationKind;
  studioTitle: string;
  defaultName: string;
  stickerBadgeId: string;
  workshopName: string;
  challengeRules: StudioChallengeRule[];
  initialId?: string;
  defaultData: Record<string, unknown>;
  defaultStickers?: PlacedSticker[];
  onRandomize: () => { data: Record<string, unknown>; stickers: PlacedSticker[] };
  renderSvgScene: (data: Record<string, unknown>) => React.ReactNode;
  renderControls: (
    data: Record<string, unknown>,
    update: (patch: Record<string, unknown>) => void,
    addSticker: (type: string, x?: number, y?: number) => void,
    stickers: PlacedSticker[]
  ) => React.ReactNode;
}) {
  const existing = initialId ? getCreation(initialId) : undefined;
  const [recordId, setRecordId] = useState(() => existing?.id || uid(kind));
  const [title, setTitle] = useState(() => existing?.title || defaultName);

  const initialStickers =
    (existing?.data?.__stickers as PlacedSticker[] | undefined) || defaultStickers;

  const [history, setHistory] = useState<{ data: Record<string, unknown>; stickers: PlacedSticker[] }[]>([
    {
      data: existing?.data || defaultData,
      stickers: initialStickers,
    },
  ]);

  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef<{ id: string } | null>(null);

  const current = history[history.length - 1];
  const workshopChallenges = ALL_CHALLENGES.filter((c) => c.workshop === workshopName);

  useEffect(() => {
    document.title = `${studioTitle} · FROST`;
  }, [studioTitle]);

  const evaluateChallenges = (data: Record<string, unknown>, currentTitle: string, stickers: PlacedSticker[]) => {
    const passed = challengeRules
      .filter((r) => r.test(data, currentTitle, stickers))
      .map((r) => r.id);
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

  const pushState = (nextData: Record<string, unknown>, nextStickers: PlacedSticker[]) => {
    setHistory((prev) => [...prev.slice(-24), { data: nextData, stickers: nextStickers }]);
    evaluateChallenges(nextData, title, nextStickers);
  };

  const update = (patch: Record<string, unknown>) => {
    const nextData = { ...current.data, ...patch };
    pushState(nextData, current.stickers);
    frostAudio.playTone("pop");
  };

  const addSticker = (type: string, x?: number, y?: number) => {
    if (current.stickers.length >= 28) {
      setStatus("That's lots of decorations! Remove a few to add more.");
      return;
    }
    const created: PlacedSticker = {
      id: uid("st"),
      type,
      x: x ?? Math.round(280 + Math.random() * 240),
      y: y ?? Math.round(240 + Math.random() * 200),
      scale: 1,
      flip: false,
    };
    const nextStickers = [...current.stickers, created];
    setSelectedStickerId(created.id);
    pushState(current.data, nextStickers);
    frostAudio.playTone("pop");
  };

  const updateSticker = (id: string, patch: Partial<PlacedSticker>) => {
    const nextStickers = current.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s));
    pushState(current.data, nextStickers);
  };

  const removeSticker = (id: string) => {
    const nextStickers = current.stickers.filter((s) => s.id !== id);
    if (selectedStickerId === id) setSelectedStickerId(null);
    pushState(current.data, nextStickers);
  };

  const undo = () => {
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
      frostAudio.playTone("pop");
    }
  };

  const handleSave = async () => {
    setSelectedStickerId(null);
    await new Promise((r) => setTimeout(r, 20));
    let thumb: string | undefined;
    if (svgRef.current) {
      try {
        thumb = await svgElementToPngDataUrl(svgRef.current, 800, 600);
      } catch {
        // ignore thumbnail error
      }
    }
    const saved = saveCreation({
      id: recordId,
      kind,
      title: title.trim() || defaultName,
      data: { ...current.data, __stickers: current.stickers },
      thumbnail: thumb,
    });
    setRecordId(saved.id);
    const newlyUnlocked = unlockSticker(stickerBadgeId);
    evaluateChallenges(current.data, title, current.stickers);
    frostAudio.playTone("sparkle");
    setStatus(
      newlyUnlocked
        ? `Saved & unlocked the ${workshopName} badge!`
        : "Saved to Cosy Cottage Mantelpiece!"
    );
    window.setTimeout(() => setStatus(null), 3500);
  };

  const handleExport = async () => {
    if (!svgRef.current) return;
    setSelectedStickerId(null);
    await new Promise((r) => setTimeout(r, 20));
    try {
      const png = await svgElementToPngDataUrl(svgRef.current, 1200, 900);
      triggerDownload(png, `${(title || kind).toLowerCase().replace(/\s+/g, "-")}.png`);
      frostAudio.playTone("chime");
    } catch {
      setStatus("Could not export image.");
    }
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(30, Math.min(770, ((e.clientX - rect.left) / rect.width) * 800));
    const y = Math.max(30, Math.min(530, ((e.clientY - rect.top) / rect.height) * 560));
    const id = draggingRef.current.id;
    setHistory((prev) => {
      const copy = [...prev];
      const top = copy[copy.length - 1];
      copy[copy.length - 1] = {
        ...top,
        stickers: top.stickers.map((s) => (s.id === id ? { ...s, x, y } : s)),
      };
      return copy;
    });
  };

  const selectedSticker = current.stickers.find((s) => s.id === selectedStickerId);

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader
        back="/playground"
        backLabel="The village"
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

      <main className="mx-auto grid max-w-[1380px] gap-6 px-4 py-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:px-8">
        {/* Preview Stage */}
        <section className="frost-glass relative flex flex-col justify-between overflow-hidden rounded-3xl p-4 sm:p-6 lg:sticky lg:top-20">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              aria-label="Creation title"
              value={title}
              maxLength={40}
              onChange={(e) => {
                setTitle(e.target.value);
                evaluateChallenges(current.data, e.target.value, current.stickers);
              }}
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
                  const rand = onRandomize();
                  pushState(rand.data, rand.stickers);
                  frostAudio.playTone("sparkle");
                }}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-brass/50 bg-brass/15 px-3 text-[0.58rem] text-brass hover:bg-brass hover:text-glacier"
              >
                <Dices className="h-3.5 w-3.5" />
                Surprise
              </button>
            </div>
          </div>

          {status && (
            <div
              role="status"
              className="mb-3 flex items-center gap-2 rounded-xl border border-brass/50 bg-brass/20 px-4 py-2 text-xs font-medium text-brass"
            >
              <Star className="h-4 w-4 fill-brass" />
              {status}
            </div>
          )}

          <div className="relative overflow-hidden rounded-2xl border border-aurora/25 bg-glacier">
            <SnowCanvas density={0.25} className="z-10" />
            <svg
              ref={svgRef}
              viewBox="0 0 800 560"
              className="relative z-20 block h-auto w-full touch-none select-none"
              onPointerDown={() => setSelectedStickerId(null)}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={() => {
                draggingRef.current = null;
              }}
            >
              {renderSvgScene(current.data)}

              {/* Placed Stickers Layer (Draggable) */}
              {current.stickers.map((s) => {
                const isSel = selectedStickerId === s.id;
                return (
                  <g
                    key={s.id}
                    transform={`translate(${s.x} ${s.y}) scale(${s.flip ? -s.scale : s.scale} ${s.scale})`}
                    className="cursor-move"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      draggingRef.current = { id: s.id };
                      setSelectedStickerId(s.id);
                      e.currentTarget.setPointerCapture?.(e.pointerId);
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
                    <StickerGlyph type={s.type} />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Sticker Micro-Controls */}
          {selectedSticker && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brass/40 bg-midnight/90 px-4 py-2.5 text-xs">
              <span className="font-semibold text-brass">Selected sticker · drag on scene to move</span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2">
                  <span>Size</span>
                  <input
                    type="range"
                    min="0.6"
                    max="2.2"
                    step="0.1"
                    value={selectedSticker.scale}
                    onChange={(e) =>
                      updateSticker(selectedSticker.id, { scale: Number(e.target.value) })
                    }
                    className="w-24 accent-brass"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateSticker(selectedSticker.id, { flip: !selectedSticker.flip })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-aurora/30 px-2.5 py-1 hover:border-brass"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  Flip
                </button>
                <button
                  type="button"
                  onClick={() => removeSticker(selectedSticker.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-cranberry/50 px-2.5 py-1 text-rose-300 hover:bg-cranberry/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Controls + Stickers + Challenges */}
        <section className="frost-glass flex max-h-[720px] flex-col gap-5 overflow-y-auto rounded-3xl p-5 sm:p-6">
          {renderControls(current.data, update, addSticker, current.stickers)}
          <ChallengePanel challenges={workshopChallenges} completedIds={completedChallenges} />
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
    scarfStyle: "scarf",
    scarf: "#be123c",
    eyes: "coal",
    nose: "carrot",
    mouth: "smile",
    arms: "twig",
  };

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return (
    <StudioShell
      kind="snowman"
      studioTitle="Snowy Park · Build a Snowman"
      defaultName="Frosty"
      stickerBadgeId="made:snowman"
      workshopName="Snowy Park"
      challengeRules={[
        {
          id: "dapper",
          test: (d) => d.hat === "tophat" && d.scarfStyle === "bow",
        },
        {
          id: "friends",
          test: (_d, _t, st) => st.filter((s) => s.type === "robin" || s.type === "bunny").length >= 2,
        },
        {
          id: "name",
          test: (_d, t) => t.trim().length > 1 && t.trim() !== "Frosty",
        },
      ]}
      initialId={id}
      defaultData={defaultData}
      defaultStickers={[
        { id: "sm-st1", type: "robin", x: 250, y: 310, scale: 1 },
      ]}
      onRandomize={() => ({
        data: {
          bg: pick(["midnight", "aurora", "twilight", "hearth"]),
          body: pick(["classic", "chubby", "tiny", "tower"]),
          hat: pick(["tophat", "beanie", "santa", "crown"]),
          scarfStyle: pick(["scarf", "bow"]),
          scarf: pick(["#be123c", "#0f766e", "#e8b86d", "#2563eb", "#7c3aed"]),
          eyes: pick(["coal", "happy", "wink", "starry"]),
          nose: pick(["carrot", "button", "long"]),
          mouth: pick(["smile", "grin", "surprised"]),
          arms: pick(["twig", "mittens", "wave"]),
        },
        stickers: [
          { id: uid("st"), type: pick(SNOWMAN_STICKERS).id, x: 245, y: 325, scale: 1.1 },
          { id: uid("st"), type: pick(SNOWMAN_STICKERS).id, x: 560, y: 410, scale: 1.1 },
        ],
      })}
      renderSvgScene={(d) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[0];
        const scarf = String(d.scarf || "#be123c");
        const rBase = d.body === "chubby" ? 72 : d.body === "tiny" ? 50 : 60;
        const rMid = d.body === "chubby" ? 52 : d.body === "tiny" ? 38 : 44;
        const rHead = d.body === "tiny" ? 28 : 34;
        const baseY = 390;
        const midY = baseY - rBase - rMid + 20;
        const headY = midY - rMid - rHead + 14;

        return (
          <>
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
            {[110, 180, 640, 710].map((px, i) => (
              <g key={px} transform={`translate(${px} 440) scale(${0.85 + (i % 2) * 0.25})`}>
                <polygon points="0,-130 -36,-40 36,-40" fill="#0f3d2e" />
                <polygon points="0,-90 -46,0 46,0" fill="#0b2c22" />
              </g>
            ))}
            <path d="M0 430 Q400 390 800 430 L800 560 L0 560Z" fill="#eef6fc" />
            <ellipse cx="400" cy="455" rx="95" ry="16" fill="#cbd5e1" opacity="0.6" />

            <circle cx="400" cy={baseY} r={rBase} fill="url(#smBall)" />
            <circle cx="400" cy={midY} r={rMid} fill="url(#smBall)" />
            {d.body === "tower" && <circle cx="400" cy={midY - 38} r={34} fill="url(#smBall)" />}
            {[-12, 8, 28].map((dy) => (
              <circle key={dy} cx="400" cy={midY + dy} r="4.5" fill="#0f172a" />
            ))}

            <path
              d={`M${400 - rMid + 4} ${midY} L${400 - rMid - 64} ${midY - 26}`}
              stroke="#5c3422"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d={`M${400 + rMid - 4} ${midY} L${400 + rMid + 64} ${d.arms === "wave" ? midY - 46 : midY - 20}`}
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

            <circle cx="400" cy={headY} r={rHead} fill="url(#smBall)" />

            {d.scarfStyle === "bow" ? (
              <g transform={`translate(400 ${headY + rHead + 2})`}>
                <polygon points="0,0 -22,-11 -22,11" fill={scarf} />
                <polygon points="0,0 22,-11 22,11" fill={scarf} />
                <circle cx="0" cy="0" r="5" fill="#fffbf7" />
              </g>
            ) : (
              <>
                <path
                  d={`M${400 - rHead + 2} ${headY + rHead - 6} q${rHead - 2} 14 ${rHead * 2 - 4} 0 l4 14 q-${rHead} 12 -${rHead * 2 + 4} 0z`}
                  fill={scarf}
                />
                <path d={`M${400 + 12} ${headY + rHead} l10 46 l18 -4 l-10 -44z`} fill={scarf} />
              </>
            )}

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

            {d.nose === "button" ? (
              <circle cx="400" cy={headY + 2} r="5" fill="#f97316" />
            ) : (
              <polygon
                points={`400,${headY - 1} ${d.nose === "long" ? 442 : 426},${headY + 4} 400,${headY + 8}`}
                fill="#f97316"
              />
            )}

            {d.mouth === "smile" && (
              <path d={`M386 ${headY + 13} q14 12 28 0`} stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round" />
            )}
            {d.mouth === "grin" && <path d={`M384 ${headY + 11} q16 18 32 0 z`} fill="#0f172a" />}
            {d.mouth === "surprised" && <circle cx="400" cy={headY + 16} r="6" fill="#0f172a" />}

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
          </>
        );
      }}
      renderControls={(d, update, addSticker) => (
        <>
          <OptionChips
            label="Winter Sky"
            value={String(d.bg)}
            onChange={(bg) => update({ bg })}
            options={BACKGROUNDS.map((b) => ({ id: b.id, label: b.label, swatch: b.bottom }))}
          />
          <OptionChips
            label="Body Shape"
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
            label="Hat & Neckwear"
            value={String(d.hat)}
            onChange={(hat) => update({ hat })}
            options={[
              { id: "tophat", label: "Top Hat" },
              { id: "beanie", label: "Beanie" },
              { id: "santa", label: "Santa Hat" },
              { id: "crown", label: "Gold Crown" },
            ]}
          />
          <OptionChips
            label="Scarf or Bow Tie"
            value={String(d.scarfStyle || "scarf")}
            onChange={(scarfStyle) => update({ scarfStyle })}
            options={[
              { id: "scarf", label: "Warm Scarf" },
              { id: "bow", label: "Bow Tie" },
            ]}
          />
          <OptionChips
            label="Colour"
            value={String(d.scarf)}
            onChange={(scarf) => update({ scarf })}
            options={[
              { id: "#be123c", label: "Cranberry", swatch: "#be123c" },
              { id: "#0f766e", label: "Spruce", swatch: "#0f766e" },
              { id: "#e8b86d", label: "Gold", swatch: "#e8b86d" },
              { id: "#2563eb", label: "Frost Blue", swatch: "#2563eb" },
            ]}
          />
          <StickerPalette
            title="Extras Stickers (Click to place)"
            items={SNOWMAN_STICKERS}
            onAdd={(type) => addSticker(type)}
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
    lighting: "day",
    treeColor: "#0f3d2e",
    lights: "warm",
    garland: "gold",
    topper: "star",
  };

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return (
    <StudioShell
      kind="tree"
      studioTitle="Christmas Square · Design a Tree"
      defaultName="Starlight Spruce"
      stickerBadgeId="made:tree"
      workshopName="Christmas Square"
      challengeRules={[
        {
          id: "ten",
          test: (_d, _t, st) => st.filter((s) => s.type.startsWith("b-")).length >= 10,
        },
        {
          id: "glow",
          test: (d) => d.lighting === "night" && d.lights !== "none",
        },
        {
          id: "gifts",
          test: (_d, _t, st) => st.filter((s) => s.type.startsWith("g-")).length >= 3,
        },
      ]}
      initialId={id}
      defaultData={defaultData}
      defaultStickers={[
        { id: "tr1", type: "b-red", x: 375, y: 260, scale: 0.9 },
        { id: "tr2", type: "b-gold", x: 425, y: 310, scale: 0.9 },
        { id: "tr3", type: "g-red", x: 270, y: 458, scale: 1.1 },
      ]}
      onRandomize={() => ({
        data: {
          bg: pick(["midnight", "aurora", "twilight", "hearth"]),
          lighting: pick(["day", "night"]),
          treeColor: pick(["#0f3d2e", "#166534", "#115e59"]),
          lights: pick(["warm", "rainbow", "ice"]),
          garland: pick(["gold", "cranberry", "snow"]),
          topper: pick(["star", "angel", "bow"]),
        },
        stickers: Array.from({ length: 8 }, (_, i) => ({
          id: uid("tr"),
          type: pick(TREE_BAUBLES).id,
          x: 340 + ((i * 37) % 120),
          y: 210 + i * 24,
          scale: 0.85,
        })),
      })}
      renderSvgScene={(d) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[0];
        const treeColor = String(d.treeColor || "#0f3d2e");
        const isNight = d.lighting === "night";
        const lightPalette =
          d.lights === "rainbow"
            ? ["#fb7185", "#fbbf24", "#38bdf8", "#34d399"]
            : d.lights === "ice"
            ? ["#e0f2fe", "#7dd3fc", "#38bdf8"]
            : ["#fef08a", "#fbbf24", "#f59e0b"];

        const bulbCoords = [
          [400, 175], [372, 225], [428, 225], [350, 290], [402, 275], [452, 295],
          [325, 355], [380, 345], [435, 360], [478, 355], [305, 415], [365, 410], [430, 415], [492, 415],
        ];

        return (
          <>
            <defs>
              <linearGradient id="trSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={isNight ? "#020617" : bg.top} />
                <stop offset="100%" stopColor={isNight ? "#0b132b" : bg.bottom} />
              </linearGradient>
            </defs>
            <rect width="800" height="560" fill="url(#trSky)" />
            <path d="M0 445 Q400 420 800 445 L800 560 L0 560Z" fill={isNight ? "#cbd5e1" : "#eef6fc"} />

            <rect x="380" y="425" width="40" height="55" rx="4" fill="#5c3422" />
            <polygon points="400,115 320,235 480,235" fill={treeColor} />
            <polygon points="400,175 290,315 510,315" fill={treeColor} />
            <polygon points="400,245 255,390 545,390" fill={treeColor} />
            <polygon points="400,315 225,445 575,445" fill={treeColor} />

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

            {d.lights !== "none" &&
              bulbCoords.map(([lx, ly], idx) => (
                <g key={idx}>
                  {isNight && (
                    <circle
                      cx={lx}
                      cy={ly}
                      r="14"
                      fill={lightPalette[idx % lightPalette.length]}
                      opacity="0.28"
                    />
                  )}
                  <circle
                    cx={lx}
                    cy={ly}
                    r="4.5"
                    fill={lightPalette[idx % lightPalette.length]}
                    className="animate-frost-flicker"
                  />
                </g>
              ))}

            {d.topper === "star" && (
              <path d="M400 72 l8 20 22 2 -17 14 5 21 -18 -12 -18 12 5 -21 -17 -14 22 -2z" fill="#e8b86d" />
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
          </>
        );
      }}
      renderControls={(d, update, addSticker) => (
        <>
          <OptionChips
            label="Room Lighting"
            value={String(d.lighting || "day")}
            onChange={(lighting) => update({ lighting })}
            options={[
              { id: "day", label: "Daylight" },
              { id: "night", label: "Lights Off (Glow)" },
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
            label="Topper"
            value={String(d.topper)}
            onChange={(topper) => update({ topper })}
            options={[
              { id: "star", label: "Star" },
              { id: "angel", label: "Angel" },
              { id: "bow", label: "Bow" },
            ]}
          />
          <StickerPalette
            title="Baubles (Tap to hang, drag on tree)"
            items={TREE_BAUBLES}
            onAdd={(type) => addSticker(type, 320 + Math.random() * 160, 220 + Math.random() * 170)}
          />
          <StickerPalette
            title="Ornaments"
            items={TREE_ORNAMENTS}
            onAdd={(type) => addSticker(type, 320 + Math.random() * 160, 220 + Math.random() * 170)}
          />
          <StickerPalette
            title="Presents Under the Tree"
            items={TREE_GIFTS}
            onAdd={(type) => addSticker(type, 210 + Math.random() * 380, 455 + Math.random() * 25)}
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
    structure: "cottage",
    dough: "#b9733f",
    door: "arch",
    path: "snow",
    icing: "drips",
  };

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return (
    <StudioShell
      kind="gingerbread"
      studioTitle="Gingerbread Bakery · Ice a Chalet"
      defaultName="Sugarplum Chalet"
      stickerBadgeId="made:gingerbread"
      workshopName="Gingerbread Bakery"
      challengeRules={[
        {
          id: "sweet",
          test: (_d, _t, st) => st.length >= 12,
        },
        {
          id: "castle",
          test: (d) => d.structure === "castle" && d.door === "candycane",
        },
        {
          id: "path",
          test: (d) => d.path === "chocolate",
        },
      ]}
      initialId={id}
      defaultData={defaultData}
      defaultStickers={[
        { id: "gb1", type: "s-mint", x: 300, y: 280, scale: 0.95 },
        { id: "gb2", type: "s-gum-red", x: 400, y: 205, scale: 0.9 },
      ]}
      onRandomize={() => ({
        data: {
          bg: pick(["midnight", "aurora", "twilight", "hearth"]),
          structure: pick(["cottage", "townhouse", "castle"]),
          dough: pick(["#b9733f", "#8f5426", "#d49b6a"]),
          door: pick(["arch", "candycane"]),
          path: pick(["snow", "chocolate"]),
          icing: pick(["drips", "zigzag"]),
        },
        stickers: Array.from({ length: 8 }, (_, i) => ({
          id: uid("gb"),
          type: pick(GINGERBREAD_STICKERS).id,
          x: 250 + (i % 4) * 95,
          y: 230 + Math.floor(i / 4) * 120,
          scale: 0.9,
        })),
      })}
      renderSvgScene={(d) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[3];
        const dough = String(d.dough || "#b9733f");

        return (
          <>
            <defs>
              <linearGradient id="gbSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={bg.top} />
                <stop offset="100%" stopColor={bg.bottom} />
              </linearGradient>
            </defs>
            <rect width="800" height="560" fill="url(#gbSky)" />
            <path d="M0 430 Q400 400 800 430 L800 560 L0 560Z" fill="#fffbf7" />

            {/* Garden Path */}
            {d.path === "chocolate" && (
              <path d="M360 440 L310 560 H490 L440 440 Z" fill="#5c3422" />
            )}

            {/* Chimney */}
            <rect x="495" y="135" width="46" height="80" fill="#9f1239" />
            <rect x="488" y="128" width="60" height="14" rx="6" fill="#fffbf7" />

            {/* Castle Turrets if candy castle */}
            {d.structure === "castle" && (
              <>
                <rect x="195" y="210" width="54" height="230" fill={dough} stroke="#5c3422" strokeWidth="3" />
                <polygon points="188,212 222,145 256,212" fill="#be123c" />
                <rect x="551" y="210" width="54" height="230" fill={dough} stroke="#5c3422" strokeWidth="3" />
                <polygon points="544,212 578,145 612,212" fill="#be123c" />
              </>
            )}

            <rect
              x={d.structure === "townhouse" ? 260 : 230}
              y={d.structure === "townhouse" ? 210 : 240}
              width={d.structure === "townhouse" ? 280 : 340}
              height={d.structure === "townhouse" ? 230 : 200}
              rx="8"
              fill={dough}
              stroke="#5c3422"
              strokeWidth="4"
            />

            <polygon
              points={d.structure === "townhouse" ? "240,218 400,110 560,218" : "205,248 400,122 595,248"}
              fill="#7c2d12"
            />
            <path
              d={d.structure === "townhouse" ? "M240 218 L400 110 L560 218" : "M205 248 L400 122 L595 248"}
              fill="none"
              stroke="#fffbf7"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {d.icing === "drips" && (
              <path
                d="M210 250 q15 24 30 0 q15 16 30 0 q15 28 30 0 q15 14 30 0 q15 26 30 0 q15 16 30 0 q15 24 30 0 q15 16 30 0 q15 24 30 0 q15 14 30 0 q15 24 30 0"
                fill="#fffbf7"
              />
            )}

            {/* Door */}
            <rect
              x="366"
              y="340"
              width="68"
              height="100"
              rx="34"
              fill={d.door === "candycane" ? "#be123c" : "#7c2d12"}
              stroke="#fffbf7"
              strokeWidth={d.door === "candycane" ? "8" : "6"}
              strokeDasharray={d.door === "candycane" ? "10 8" : "none"}
            />

            {[275, 475].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="295" width="54" height="54" rx="8" fill="#fbbf24" stroke="#fffbf7" strokeWidth="6" />
                <path d={`M${wx + 27} 295 v54 M${wx} 322 h54`} stroke="#fffbf7" strokeWidth="4" />
              </g>
            ))}
          </>
        );
      }}
      renderControls={(d, update, addSticker) => (
        <>
          <OptionChips
            label="Structure"
            value={String(d.structure || "cottage")}
            onChange={(structure) => update({ structure })}
            options={[
              { id: "cottage", label: "Cottage" },
              { id: "townhouse", label: "Townhouse" },
              { id: "castle", label: "Candy Castle" },
            ]}
          />
          <OptionChips
            label="Door"
            value={String(d.door || "arch")}
            onChange={(door) => update({ door })}
            options={[
              { id: "arch", label: "Ginger Door" },
              { id: "candycane", label: "Candy Cane Door" },
            ]}
          />
          <OptionChips
            label="Garden Path"
            value={String(d.path || "snow")}
            onChange={(path) => update({ path })}
            options={[
              { id: "snow", label: "Snowy" },
              { id: "chocolate", label: "Chocolate Path" },
            ]}
          />
          <StickerPalette
            title="Sweetie Jar Stickers (Click to stick)"
            items={GINGERBREAD_STICKERS}
            onAdd={(type) => addSticker(type, 240 + Math.random() * 320, 200 + Math.random() * 210)}
          />
        </>
      )}
    />
  );
}

/* =========================== 4. MODEL VILLAGE STUDIO =========================== */
export function VillageStudio({ id }: { id?: string }) {
  return (
    <StudioShell
      kind="village"
      studioTitle="The Model Village · Town Builder"
      defaultName="Frost Hollow"
      stickerBadgeId="made:village"
      workshopName="Model Village"
      challengeRules={[
        {
          id: "high-street",
          test: (_d, _t, st) =>
            ["h-bakery", "h-toys", "h-cafe"].every((t) => st.some((s) => s.type === t)),
        },
        {
          id: "folk",
          test: (_d, _t, st) => st.filter((s) => s.type.startsWith("p-")).length >= 5,
        },
        {
          id: "lamps",
          test: (_d, _t, st) => st.filter((s) => s.type === "x-lamp").length >= 3,
        },
      ]}
      initialId={id}
      defaultData={{ bg: "midnight" }}
      defaultStickers={[
        { id: "mv1", type: "h-chapel", x: 400, y: 315, scale: 1.45 },
        { id: "mv2", type: "h-red", x: 240, y: 345, scale: 1.3 },
        { id: "mv3", type: "t-lit", x: 560, y: 350, scale: 1.35 },
        { id: "mv4", type: "p-snowman", x: 335, y: 420, scale: 1.1 },
        { id: "mv5", type: "x-lamp", x: 470, y: 405, scale: 1.1 },
      ]}
      onRandomize={() => ({
        data: { bg: BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)].id },
        stickers: [
          { id: uid("mv"), type: "h-bakery", x: 210, y: 330, scale: 1.3 },
          { id: uid("mv"), type: "h-toys", x: 395, y: 325, scale: 1.3 },
          { id: uid("mv"), type: "h-cafe", x: 580, y: 335, scale: 1.3 },
          { id: uid("mv"), type: "x-lamp", x: 300, y: 410, scale: 1.1 },
          { id: uid("mv"), type: "x-lamp", x: 495, y: 410, scale: 1.1 },
          { id: uid("mv"), type: "p-skater", x: 400, y: 455, scale: 1.1 },
        ],
      })}
      renderSvgScene={(d) => {
        const bg = BACKGROUNDS.find((b) => b.id === d.bg) || BACKGROUNDS[0];
        return (
          <>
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
          </>
        );
      }}
      renderControls={(d, update, addSticker) => (
        <>
          <OptionChips
            label="Sky Theme"
            value={String(d.bg)}
            onChange={(bg) => update({ bg })}
            options={BACKGROUNDS.map((b) => ({ id: b.id, label: b.label, swatch: b.bottom }))}
          />
          <StickerPalette
            title="Houses"
            items={VILLAGE_HOUSES}
            onAdd={(type) => addSticker(type, 130 + Math.random() * 540, 320 + Math.random() * 110)}
          />
          <StickerPalette
            title="Trees & Nature"
            items={VILLAGE_NATURE}
            onAdd={(type) => addSticker(type, 110 + Math.random() * 580, 330 + Math.random() * 140)}
          />
          <StickerPalette
            title="Villagers"
            items={VILLAGE_FOLK}
            onAdd={(type) => addSticker(type, 140 + Math.random() * 520, 380 + Math.random() * 110)}
          />
          <StickerPalette
            title="Street & Lights"
            items={VILLAGE_STREET}
            onAdd={(type) => addSticker(type, 130 + Math.random() * 540, 370 + Math.random() * 120)}
          />
        </>
      )}
    />
  );
}
