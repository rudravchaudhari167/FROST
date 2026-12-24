import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Eye,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { frostAudio } from "../lib/audio";
import { uid } from "../lib/storage";

export type ScrapbookLayout = "polaroid" | "feature" | "grid" | "note";
export type ScrapbookStickerId =
  | "star"
  | "heart"
  | "holly"
  | "flake"
  | "tree"
  | "bauble"
  | "cane"
  | "mitten";

export interface ScrapbookPhoto {
  id: string;
  dataUrl: string;
  caption: string;
}

export interface ScrapbookPage {
  id: string;
  layout: ScrapbookLayout;
  photos: ScrapbookPhoto[];
  memory: string;
  stickers: ScrapbookStickerId[];
  doodle?: string;
}

export interface ScrapbookData {
  kind: "scrapbook";
  scrapbookTitle: string;
  pages: ScrapbookPage[];
}

export const SCRAPBOOK_STICKERS: ReadonlyArray<{ id: ScrapbookStickerId; label: string }> = [
  { id: "star", label: "Star" },
  { id: "heart", label: "Heart" },
  { id: "holly", label: "Holly" },
  { id: "flake", label: "Snowflake" },
  { id: "tree", label: "Tree" },
  { id: "bauble", label: "Bauble" },
  { id: "cane", label: "Candy cane" },
  { id: "mitten", label: "Mitten" },
];

const DOODLE_COLORS = ["#7f1d1d", "#14532d", "#c8b498", "#1e293b", "#60a5fa"];

export function createDefaultScrapbook(): ScrapbookData {
  return {
    kind: "scrapbook",
    scrapbookTitle: "Our little memories",
    pages: [
      {
        id: uid("pg"),
        layout: "feature",
        photos: [],
        memory: "",
        stickers: ["star", "holly"],
      },
    ],
  };
}

export function isScrapbookVariant(variant?: string): boolean {
  if (!variant) return false;
  if (variant === "scrapbook") return true;
  if (!variant.startsWith("{")) return false;
  try {
    const parsed = JSON.parse(variant) as { kind?: string };
    return parsed.kind === "scrapbook";
  } catch {
    return false;
  }
}

export function readScrapbookData(variant?: string): ScrapbookData {
  if (!variant || !variant.startsWith("{")) return createDefaultScrapbook();
  try {
    const parsed = JSON.parse(variant) as Partial<ScrapbookData>;
    if (parsed.kind !== "scrapbook" || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
      return createDefaultScrapbook();
    }
    return {
      kind: "scrapbook",
      scrapbookTitle:
        typeof parsed.scrapbookTitle === "string"
          ? parsed.scrapbookTitle
          : "Our little memories",
      pages: parsed.pages,
    };
  } catch {
    return createDefaultScrapbook();
  }
}

export function StickerIcon({ id, className = "h-6 w-6" }: { id: ScrapbookStickerId; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {id === "star" && (
        <path
          d="M16 4 L19.5 11.8 L28 12.6 L21.6 18.2 L23.5 26.5 L16 22.1 L8.5 26.5 L10.4 18.2 L4 12.6 L12.5 11.8 Z"
          fill="#fbbf24"
          stroke="#92400e"
          strokeWidth="1.2"
        />
      )}
      {id === "heart" && (
        <path
          d="M16 26 C4 18 4 8 11 8 C14 8 16 11 16 11 C16 11 18 8 21 8 C28 8 28 18 16 26Z"
          fill="#be123c"
        />
      )}
      {id === "holly" && (
        <g>
          <path d="M16 16 Q7 10 5 18 Q10 23 16 16Z M16 16 Q25 10 27 18 Q22 23 16 16Z" fill="#14532d" />
          <circle cx="14" cy="17" r="3" fill="#dc2626" />
          <circle cx="18.5" cy="17" r="3" fill="#dc2626" />
        </g>
      )}
      {id === "flake" && (
        <g stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round">
          <line x1="16" y1="5" x2="16" y2="27" />
          <line x1="6.5" y1="10.5" x2="25.5" y2="21.5" />
          <line x1="25.5" y1="10.5" x2="6.5" y2="21.5" />
        </g>
      )}
      {id === "tree" && (
        <g>
          <rect x="13.5" y="22" width="5" height="6" fill="#78350f" />
          <polygon points="16,5 7,22 25,22" fill="#14532d" />
          <circle cx="16" cy="5" r="2.2" fill="#fbbf24" />
        </g>
      )}
      {id === "bauble" && (
        <g>
          <rect x="13" y="4" width="6" height="4" rx="1" fill="#d97706" />
          <circle cx="16" cy="17" r="10" fill="#b91c1c" />
          <circle cx="12.5" cy="13.5" r="2.5" fill="#ffffff" opacity="0.4" />
        </g>
      )}
      {id === "cane" && (
        <g fill="none" strokeLinecap="round">
          <path d="M12 26 V11 A5 5 0 0 1 22 11" stroke="#e2e8f0" strokeWidth="4.5" />
          <path d="M12 26 V11 A5 5 0 0 1 22 11" stroke="#dc2626" strokeWidth="4.5" strokeDasharray="4 4" />
        </g>
      )}
      {id === "mitten" && (
        <g>
          <rect x="10" y="6" width="13" height="17" rx="6" fill="#991b1b" />
          <ellipse cx="9" cy="16" rx="4" ry="5" fill="#991b1b" />
          <rect x="10" y="22" width="13" height="4.5" rx="2" fill="#f8fbff" />
        </g>
      )}
    </svg>
  );
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode image"));
      img.onload = () => {
        const maxDim = 760;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ScrapbookWorkbench({
  giftTitle,
  onGiftTitleChange,
  onRemoveItem,
  value,
  onChange,
}: {
  giftTitle: string;
  onGiftTitleChange: (title: string) => void;
  onRemoveItem?: () => void;
  value: ScrapbookData;
  onChange: (next: ScrapbookData) => void;
}) {
  const [pageIdx, setPageIdx] = useState(0);
  const [doodleColor, setDoodleColor] = useState(DOODLE_COLORS[0]);
  const [doodleSavedFlash, setDoodleSavedFlash] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const doodleRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const safeIdx = Math.min(pageIdx, Math.max(0, value.pages.length - 1));
  const page = value.pages[safeIdx];

  useEffect(() => {
    const c = doodleRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    if (page.doodle) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, c.width, c.height);
      img.src = page.doodle;
    }
  }, [page.id]);

  const updatePage = (patch: Partial<ScrapbookPage>) => {
    onChange({
      ...value,
      pages: value.pages.map((p, idx) => (idx === safeIdx ? { ...p, ...patch } : p)),
    });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const additions: ScrapbookPhoto[] = [];
    for (const file of Array.from(files).slice(0, 4)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const dataUrl = await compressImage(file);
        additions.push({ id: uid("ph"), dataUrl, caption: "" });
      } catch {
        // skip unreadable file
      }
    }
    if (additions.length > 0) {
      updatePage({ photos: [...page.photos, ...additions].slice(0, 4) });
      frostAudio.playTone("pop");
    }
  };

  const toggleSticker = (st: ScrapbookStickerId) => {
    const exists = page.stickers.includes(st);
    updatePage({
      stickers: exists ? page.stickers.filter((s) => s !== st) : [...page.stickers, st],
    });
    frostAudio.playTone("pop");
  };

  const addPage = () => {
    const nextPages: ScrapbookPage[] = [
      ...value.pages,
      { id: uid("pg"), layout: "feature", photos: [], memory: "", stickers: ["star"] },
    ];
    onChange({ ...value, pages: nextPages });
    setPageIdx(nextPages.length - 1);
    frostAudio.playTone("pop");
  };

  const getDoodlePos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = doodleRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  const handleDoodleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = doodleRef.current?.getContext("2d");
    if (!ctx) return;
    drawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getDoodlePos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleDoodleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = doodleRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getDoodlePos(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = doodleColor;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const clearDoodle = () => {
    const c = doodleRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    updatePage({ doodle: undefined });
  };

  const applyDoodle = () => {
    const c = doodleRef.current;
    if (!c) return;
    updatePage({ doodle: c.toDataURL("image/png") });
    setDoodleSavedFlash(true);
    frostAudio.playTone("sparkle");
    window.setTimeout(() => setDoodleSavedFlash(false), 1800);
  };

  const stickerPositions = [
    "left-2 top-2 -rotate-12",
    "right-2 top-2 rotate-12",
    "left-2 bottom-2 rotate-12",
    "right-2 bottom-2 -rotate-12",
    "left-1/2 -top-3 -translate-x-1/2",
    "left-1/2 -bottom-3 -translate-x-1/2",
    "-left-3 top-1/2 -translate-y-1/2 -rotate-6",
    "-right-3 top-1/2 -translate-y-1/2 rotate-6",
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-start">
      {/* Left Editor Card */}
      <section className="rounded-xl bg-[#e6f0f9] p-5 text-[#0a1d36] shadow-2xl sm:p-6">
        <div className="flex items-center justify-between">
          <label htmlFor="sb-gift-title" className="caps text-[0.56rem] text-[#0369a1]">
            Gift title (optional)
          </label>
          {onRemoveItem && (
            <button
              type="button"
              onClick={onRemoveItem}
              className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          )}
        </div>
        <input
          id="sb-gift-title"
          type="text"
          value={giftTitle}
          onChange={(e) => onGiftTitleChange(e.target.value)}
          placeholder="Memory scrapbook"
          className="mt-1.5 w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-4 py-2 text-sm text-[#0a1d36]"
        />

        <label htmlFor="sb-title" className="caps mt-4 block text-[0.56rem] text-[#0369a1]">
          Scrapbook title
        </label>
        <input
          id="sb-title"
          type="text"
          value={value.scrapbookTitle}
          onChange={(e) => onChange({ ...value, scrapbookTitle: e.target.value })}
          placeholder="Our little memories"
          className="mt-1.5 w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-4 py-2 text-sm text-[#0a1d36]"
        />

        {/* Active Page Heading */}
        <div className="mt-5 flex items-center justify-between border-t border-[#0c4a6e]/15 pt-4">
          <p className="font-display text-2xl text-[#0a1d36]">Page {safeIdx + 1}</p>
          {value.pages.length > 1 && (
            <button
              type="button"
              onClick={() => {
                const next = value.pages.filter((_, i) => i !== safeIdx);
                onChange({ ...value, pages: next });
                setPageIdx(Math.max(0, safeIdx - 1));
              }}
              className="text-xs text-rose-700 hover:underline"
            >
              Delete page
            </button>
          )}
        </div>

        {/* Layout Selector */}
        <div className="mt-3">
          <p className="caps mb-2 text-[0.56rem] text-[#0369a1]">Layout</p>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { id: "polaroid", label: "Polaroids" },
                { id: "feature", label: "Feature" },
                { id: "grid", label: "Collage" },
                { id: "note", label: "Note" },
              ] as const
            ).map((ly) => (
              <button
                key={ly.id}
                type="button"
                aria-label={`${ly.label} layout`}
                onClick={() => updatePage({ layout: ly.id })}
                className={`flex h-14 items-center justify-center rounded-lg border-2 transition-all ${
                  page.layout === ly.id
                    ? "border-[#0369a1] bg-[#d7eaf9]"
                    : "border-[#0c4a6e]/15 bg-white/75 hover:bg-white"
                }`}
              >
                {ly.id === "polaroid" && (
                  <div className="flex gap-1">
                    <span className="h-6 w-5 -rotate-6 rounded-[2px] border border-[#0c4a6e]/30 bg-white p-0.5"><span className="block h-3.5 w-full bg-[#94a3b8]/60" /></span>
                    <span className="h-6 w-5 rotate-6 rounded-[2px] border border-[#0c4a6e]/30 bg-white p-0.5"><span className="block h-3.5 w-full bg-[#d4a373]/70" /></span>
                  </div>
                )}
                {ly.id === "feature" && (
                  <div className="h-8 w-10 rounded-[2px] border border-[#0c4a6e]/30 bg-white p-1">
                    <span className="block h-full w-full bg-[#0f766e]/70" />
                  </div>
                )}
                {ly.id === "grid" && (
                  <div className="grid grid-cols-2 gap-0.5">
                    <span className="h-3.5 w-3.5 bg-[#0f766e]/70" />
                    <span className="h-3.5 w-3.5 bg-[#d4a373]/80" />
                    <span className="h-3.5 w-3.5 bg-[#d4a373]/80" />
                    <span className="h-3.5 w-3.5 bg-[#0f766e]/70" />
                  </div>
                )}
                {ly.id === "note" && (
                  <div className="flex h-8 w-8 flex-col justify-center gap-1 rounded-[2px] border border-[#0c4a6e]/30 bg-white p-1">
                    <span className="h-0.5 w-full bg-[#0369a1]" />
                    <span className="h-0.5 w-4/5 bg-[#94a3b8]" />
                    <span className="h-0.5 w-3/5 bg-[#94a3b8]" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Uploaded Photos + Captions */}
        {page.photos.length > 0 && (
          <div className="mt-4 space-y-2.5">
            {page.photos.map((ph) => (
              <div key={ph.id} className="flex items-center gap-3 rounded-lg bg-white/80 p-2 shadow-sm">
                <div className="relative h-14 w-14 shrink-0">
                  <img
                    src={ph.dataUrl}
                    alt={ph.caption || "Uploaded memory"}
                    className="h-full w-full rounded object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => updatePage({ photos: page.photos.filter((x) => x.id !== ph.id) })}
                    aria-label="Remove photo"
                    className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-rose-700 text-white shadow"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <div className="flex-1">
                  <label className="caps block text-[0.5rem] text-[#0369a1]">Caption</label>
                  <input
                    type="text"
                    value={ph.caption}
                    onChange={(e) =>
                      updatePage({
                        photos: page.photos.map((x) =>
                          x.id === ph.id ? { ...x, caption: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Add a caption..."
                    className="mt-1 w-full rounded border border-[#0c4a6e]/20 bg-white px-2.5 py-1.5 text-xs text-[#0a1d36]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Photo from Gallery Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileRef.current?.click();
            }
          }}
          className={`mt-4 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
            dragOver
              ? "border-[#0369a1] bg-[#d7eaf9]"
              : "border-[#0c4a6e]/25 bg-white/60 hover:border-[#0369a1] hover:bg-white"
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <Upload className="h-5 w-5 text-[#0369a1]" />
          <p className="font-display text-sm text-[#334155]">
            Add a photo from your gallery (or drop it here)
          </p>
        </div>

        {/* Memory Textarea */}
        <div className="mt-4">
          <label htmlFor="sb-memory" className="caps mb-1.5 block text-[0.56rem] text-[#0369a1]">
            Memory
          </label>
          <textarea
            id="sb-memory"
            rows={3}
            value={page.memory}
            onChange={(e) => updatePage({ memory: e.target.value })}
            placeholder="Write what happened in this moment..."
            className="w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-3.5 py-2.5 text-sm text-[#0a1d36]"
          />
        </div>

        {/* Stickers Toggle Row */}
        <div className="mt-4">
          <p className="caps mb-2 text-[0.56rem] text-[#0369a1]">Stickers</p>
          <div className="flex flex-wrap gap-1.5">
            {SCRAPBOOK_STICKERS.map((st) => {
              const active = page.stickers.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  title={st.label}
                  aria-pressed={active}
                  onClick={() => toggleSticker(st.id)}
                  className={`grid h-10 w-10 place-items-center rounded-lg border-2 transition-all ${
                    active
                      ? "border-[#0369a1] bg-[#d7eaf9] shadow-sm"
                      : "border-[#0c4a6e]/15 bg-white/75 hover:bg-white"
                  }`}
                >
                  <StickerIcon id={st.id} className="h-6 w-6" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Doodle Pad */}
        <div className="mt-4">
          <p className="caps mb-2 text-[0.56rem] text-[#0369a1]">Doodle</p>
          <canvas
            ref={doodleRef}
            width={440}
            height={170}
            onPointerDown={handleDoodleDown}
            onPointerMove={handleDoodleMove}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
            }}
            className="block h-40 w-full cursor-crosshair touch-none rounded-lg border-2 border-dashed border-[#0c4a6e]/25 bg-white"
          />
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            {DOODLE_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Doodle colour ${hex}`}
                onClick={() => setDoodleColor(hex)}
                className={`h-6 w-6 rounded-full border-2 transition-transform ${
                  doodleColor === hex ? "scale-115 border-[#0369a1] ring-2 ring-[#0369a1]/30" : "border-black/15"
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
            <button
              type="button"
              onClick={clearDoodle}
              className="ml-1 inline-flex items-center gap-1 text-xs text-[#334155] hover:text-rose-700"
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </button>
            <button
              type="button"
              onClick={applyDoodle}
              className="inline-flex items-center gap-1 rounded-md bg-[#0369a1] px-3 py-1.5 text-xs font-medium text-white shadow hover:bg-[#0284c7]"
            >
              <Check className="h-3.5 w-3.5" />
              {doodleSavedFlash ? "Added!" : "Use this doodle"}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={addPage}
          className="caps mt-5 inline-flex items-center gap-1 border-b border-[#0369a1]/50 pb-0.5 text-[0.58rem] text-[#0369a1] hover:border-[#0369a1]"
        >
          <Plus className="h-3.5 w-3.5" /> Add a page
        </button>
      </section>

      {/* Right Live Preview Card */}
      <section className="lg:sticky lg:top-20">
        <p className="caps mb-2.5 flex items-center justify-center gap-1.5 text-[0.56rem] text-aurora">
          <Eye className="h-3.5 w-3.5" />
          Live preview · What they will see
        </p>

        <div className="rounded-xl bg-[#dce9f5] p-6 text-center text-[#0a1d36] shadow-2xl">
          <h2 className="font-display text-3xl italic text-[#0369a1]">
            {value.scrapbookTitle}
          </h2>

          {/* Framed Scrapbook Page */}
          <div className="relative mt-4 rounded-xl border-[10px] border-[#0c4a6e] bg-[#f8fbff] p-5 shadow-xl">
            {/* Corner Stickers */}
            {page.stickers.slice(0, 8).map((sid, idx) => (
              <div
                key={sid}
                className={`pointer-events-none absolute z-20 ${stickerPositions[idx % stickerPositions.length]}`}
              >
                <StickerIcon id={sid} className="h-8 w-8 drop-shadow" />
              </div>
            ))}

            {/* Photos by Layout */}
            {page.photos.length === 0 ? (
              <div className="flex min-h-[210px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#0c4a6e]/20 bg-white/80 p-6 text-[#64748b]">
                <Upload className="mb-2 h-7 w-7 opacity-50" />
                <p className="font-display italic">Your gallery photo will appear here</p>
              </div>
            ) : page.layout === "grid" ? (
              <div className="grid grid-cols-2 gap-2.5">
                {page.photos.map((ph) => (
                  <figure key={ph.id} className="rounded bg-white p-1.5 shadow">
                    <img src={ph.dataUrl} alt={ph.caption} className="aspect-square w-full rounded object-cover" />
                    {ph.caption && (
                      <figcaption className="font-display mt-1 text-xs italic text-[#334155]">{ph.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>
            ) : page.layout === "polaroid" ? (
              <div className="flex flex-wrap items-center justify-center gap-4">
                {page.photos.map((ph, i) => (
                  <figure
                    key={ph.id}
                    className={`w-44 rounded-sm bg-white p-2 pb-5 shadow-lg ${
                      i % 2 === 0 ? "-rotate-2" : "rotate-2"
                    }`}
                  >
                    <img src={ph.dataUrl} alt={ph.caption} className="aspect-[4/3] w-full object-cover" />
                    {ph.caption && (
                      <figcaption className="font-display mt-2 text-xs italic text-[#334155]">{ph.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>
            ) : (
              <figure className="mx-auto max-w-md rounded bg-white p-2 shadow-md">
                <img
                  src={page.photos[0].dataUrl}
                  alt={page.photos[0].caption}
                  className="max-h-64 w-full rounded object-cover"
                />
                {page.photos[0].caption && (
                  <figcaption className="font-display mt-2 text-xs italic text-[#334155]">
                    {page.photos[0].caption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Embedded Doodle */}
            {page.doodle && (
              <div className="mt-3 flex justify-center">
                <img src={page.doodle} alt="Your doodle" className="max-h-24 rounded bg-white/70 px-2 py-1 shadow-sm" />
              </div>
            )}

            {/* Memory Text */}
            {page.memory && (
              <p className="font-display mt-4 whitespace-pre-line text-lg italic text-[#1e293b]">
                {page.memory}
              </p>
            )}
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-center gap-4 text-sm text-[#334155]">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
              aria-label="Previous scrapbook page"
              className="grid h-8 w-8 place-items-center rounded-full border border-[#0c4a6e]/20 bg-white disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-display italic">
              page {safeIdx + 1} of {value.pages.length}
            </span>
            <button
              type="button"
              disabled={safeIdx >= value.pages.length - 1}
              onClick={() => setPageIdx((i) => Math.min(value.pages.length - 1, i + 1))}
              aria-label="Next scrapbook page"
              className="grid h-8 w-8 place-items-center rounded-full border border-[#0c4a6e]/20 bg-white disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
