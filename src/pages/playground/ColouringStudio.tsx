import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Brush,
  Check,
  Download,
  Eraser,
  PaintBucket,
  RotateCcw,
  Save,
  Undo2,
  WandSparkles,
} from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { ChallengePanel } from "../../components/ChallengePanel";
import { frostAudio } from "../../lib/audio";
import { triggerDownload } from "../../lib/exportCanvas";
import {
  ALL_CHALLENGES,
  completeChallenges,
  getCreation,
  listCompletedChallenges,
  saveCreation,
  uid,
  unlockSticker,
} from "../../lib/storage";

const PALETTE = [
  "#be123c", "#e11d48", "#f97316", "#eab308",
  "#15803d", "#0f3d2e", "#0d9488", "#0284c7",
  "#1d4ed8", "#7c3aed", "#92400e", "#e8b86d",
  "#f8fbff", "#cbd5e1", "#334155", "#0f172a",
];

type TemplateId = "snowman" | "tree" | "cottage" | "wreath";

function drawTemplate(ctx: CanvasRenderingContext2D, template: TemplateId) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 800, 600);
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (template === "snowman") {
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.quadraticCurveTo(400, 450, 800, 480);
    ctx.stroke();

    // Snowballs
    [
      [400, 415, 92],
      [400, 275, 65],
      [400, 175, 46],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Top hat
    ctx.beginPath();
    ctx.rect(352, 126, 96, 14);
    ctx.rect(368, 74, 64, 52);
    ctx.fill();
    ctx.stroke();

    // Scarf
    ctx.beginPath();
    ctx.rect(356, 214, 88, 22);
    ctx.moveTo(415, 236);
    ctx.lineTo(432, 305);
    ctx.lineTo(458, 298);
    ctx.lineTo(436, 236);
    ctx.fill();
    ctx.stroke();

    // Eyes & Carrot
    ctx.beginPath();
    ctx.arc(384, 165, 5, 0, Math.PI * 2);
    ctx.arc(416, 165, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(400, 175);
    ctx.lineTo(440, 182);
    ctx.lineTo(400, 189);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();
  } else if (template === "tree") {
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.lineTo(800, 500);
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(370, 440, 60, 60);
    ctx.stroke();

    // Tiers
    [
      [400, 110, 310, 230, 490, 230],
      [400, 190, 270, 330, 530, 330],
      [400, 280, 220, 440, 580, 440],
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Star
    ctx.beginPath();
    ctx.arc(400, 86, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Baubles
    [
      [400, 180], [345, 290], [450, 290], [305, 395], [400, 385], [495, 395],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Gifts
    ctx.beginPath();
    ctx.rect(190, 442, 70, 58);
    ctx.rect(545, 434, 80, 66);
    ctx.stroke();
  } else if (template === "cottage") {
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(800, 470);
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(230, 250, 340, 220);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(195, 250);
    ctx.lineTo(400, 110);
    ctx.lineTo(605, 250);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(365, 355, 70, 115);
    ctx.rect(265, 305, 65, 65);
    ctx.rect(470, 305, 65, 65);
    ctx.rect(495, 130, 44, 65);
    ctx.stroke();
  } else {
    // Winter Wreath
    ctx.beginPath();
    ctx.arc(400, 300, 175, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(400, 300, 92, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI * 2) / 12;
      const bx = 400 + Math.cos(ang) * 134;
      const by = 300 + Math.sin(ang) * 134;
      ctx.beginPath();
      ctx.arc(bx, by, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    }
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function floodFill(ctx: CanvasRenderingContext2D, startX: number, startY: number, fillHex: string) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return;

  const idx0 = (sy * w + sx) * 4;
  const sr = d[idx0];
  const sg = d[idx0 + 1];
  const sb = d[idx0 + 2];

  // Don't fill dark outlines
  if (sr < 55 && sg < 55 && sb < 55) return;

  const [fr, fg, fb] = hexToRgb(fillHex);
  if (Math.abs(sr - fr) < 8 && Math.abs(sg - fg) < 8 && Math.abs(sb - fb) < 8) return;

  const matchesStart = (i: number) =>
    Math.abs(d[i] - sr) < 38 && Math.abs(d[i + 1] - sg) < 38 && Math.abs(d[i + 2] - sb) < 38;

  const stack = [sx, sy];
  const visited = new Uint8Array(w * h);

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    const p = y * w + x;
    if (visited[p]) continue;
    const i = p * 4;
    if (!matchesStart(i)) continue;

    visited[p] = 1;
    d[i] = fr;
    d[i + 1] = fg;
    d[i + 2] = fb;
    d[i + 3] = 255;

    if (x > 0) stack.push(x - 1, y);
    if (x < w - 1) stack.push(x + 1, y);
    if (y > 0) stack.push(x, y - 1);
    if (y < h - 1) stack.push(x, y + 1);
  }
  ctx.putImageData(img, 0, 0);
}

export function ColouringStudio({ id }: { id?: string }) {
  const existing = id ? getCreation(id) : undefined;
  const [recordId, setRecordId] = useState(() => existing?.id || uid("colouring"));
  const [title, setTitle] = useState(() => existing?.title || "Winter Painting");
  const [template, setTemplate] = useState<TemplateId>(
    () => (existing?.data?.template as TemplateId) || "snowman"
  );
  const [tool, setTool] = useState<"bucket" | "brush" | "sparkle" | "eraser">("bucket");
  const [color, setColor] = useState("#be123c");
  const [brushSize, setBrushSize] = useState(14);
  const [status, setStatus] = useState<string | null>(null);
  const [usedColors, setUsedColors] = useState<string[]>([]);
  const [bucketCount, setBucketCount] = useState(0);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const undoStack = useRef<ImageData[]>([]);
  const drawing = useRef(false);

  const artChallenges = ALL_CHALLENGES.filter((c) => c.workshop === "Art Studio");

  useEffect(() => {
    document.title = "Art Studio · Colouring · FROST";
  }, []);

  const checkArtChallenges = (nextColors: string[], nextBucket: number, savedKeep = false) => {
    const earned: string[] = [];
    if (nextColors.length >= 6) earned.push("rainbow");
    if (nextBucket >= 15) earned.push("bucket");
    if (savedKeep) earned.push("keep");
    if (earned.length > 0) {
      const newly = completeChallenges(earned);
      setCompletedChallenges(listCompletedChallenges());
      if (newly.length > 0) {
        frostAudio.playTone("sparkle");
      }
    }
  };

  const pushUndo = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    undoStack.current = [...undoStack.current.slice(-14), ctx.getImageData(0, 0, 800, 600)];
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    if (existing?.thumbnail && existing.data?.template === template) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, 800, 600);
      img.src = existing.thumbnail;
    } else {
      drawTemplate(ctx, template);
    }
    undoStack.current = [];
  }, [template, existing]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    pushUndo();

    const nextColors = usedColors.includes(color) ? usedColors : [...usedColors, color];
    if (nextColors.length !== usedColors.length) setUsedColors(nextColors);

    if (tool === "bucket") {
      floodFill(ctx, x, y, color);
      const nextBucket = bucketCount + 1;
      setBucketCount(nextBucket);
      checkArtChallenges(nextColors, nextBucket);
      frostAudio.playTone("pop");
      return;
    }
    checkArtChallenges(nextColors, bucketCount);

    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);

    if (tool === "sparkle") {
      for (let i = 0; i < 4; i++) {
        const ox = x + (Math.random() - 0.5) * brushSize * 2.2;
        const oy = y + (Math.random() - 0.5) * brushSize * 2.2;
        ctx.fillStyle = PALETTE[Math.floor(Math.random() * 12)];
        ctx.beginPath();
        ctx.arc(ox, oy, 2 + Math.random() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    ctx.lineTo(x, y);
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawing.current = false;
  };

  const handleUndo = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || undoStack.current.length === 0) return;
    const prev = undoStack.current.pop()!;
    ctx.putImageData(prev, 0, 0);
  };

  const handleSave = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const saved = saveCreation({
      id: recordId,
      kind: "colouring",
      title: title.trim() || "Winter Painting",
      data: { template },
      thumbnail: dataUrl,
    });
    setRecordId(saved.id);
    const unlocked = unlockSticker("made:colouring");
    checkArtChallenges(usedColors, bucketCount, true);
    frostAudio.playTone("sparkle");
    setStatus(unlocked ? "Saved & unlocked Art Studio badge!" : "Saved to My Creations!");
    window.setTimeout(() => setStatus(null), 3200);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    triggerDownload(canvasRef.current.toDataURL("image/png"), `${title || "frost-art"}.png`);
    frostAudio.playTone("chime");
  };

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader
        back="/playground"
        backLabel="Frost Village"
        title="Art Studio · Colouring"
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-brass/50 bg-brass/15 px-3.5 text-[0.58rem] text-brass hover:bg-brass hover:text-glacier"
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-aurora/40 bg-midnight px-3.5 text-[0.58rem] text-aurora"
            >
              <Download className="h-3.5 w-3.5" />
              PNG
            </button>
          </div>
        }
      />

      <main className="mx-auto grid max-w-[1380px] gap-6 px-4 py-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start lg:px-8">
        <section className="frost-glass rounded-3xl p-4 sm:p-6 lg:sticky lg:top-20">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              aria-label="Painting title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 py-2 font-display text-xl text-snow"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleUndo}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-aurora/25 bg-midnight px-3 text-[0.58rem] text-frost/85 hover:border-brass"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo
              </button>
              <button
                type="button"
                onClick={() => {
                  const ctx = canvasRef.current?.getContext("2d");
                  if (ctx) {
                    pushUndo();
                    drawTemplate(ctx, template);
                  }
                }}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-cranberry/40 bg-midnight px-3 text-[0.58rem] text-frost/85 hover:border-cranberry"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {status && (
            <div role="status" className="mb-3 flex items-center gap-2 rounded-xl border border-brass/50 bg-brass/20 px-4 py-2 text-xs text-brass">
              <Check className="h-4 w-4" />
              {status}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-aurora/25 bg-white">
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="block h-auto w-full touch-none cursor-crosshair"
            />
          </div>
        </section>

        <section className="frost-glass flex flex-col gap-6 rounded-3xl p-5 sm:p-6">
          <div>
            <p className="caps text-[0.6rem] text-aurora">Picture Page</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { id: "snowman", label: "Snowman" },
                  { id: "tree", label: "Christmas Tree" },
                  { id: "cottage", label: "Snow Cottage" },
                  { id: "wreath", label: "Holly Wreath" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={template === t.id}
                  onClick={() => setTemplate(t.id)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
                    template === t.id
                      ? "border-brass bg-brass/20 text-brass"
                      : "border-aurora/20 bg-glacier/70 text-frost/85"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="caps text-[0.6rem] text-aurora">Tools</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { id: "bucket", label: "Paint Bucket", Icon: PaintBucket },
                  { id: "brush", label: "Brush", Icon: Brush },
                  { id: "sparkle", label: "Magic Sparkle", Icon: WandSparkles },
                  { id: "eraser", label: "Eraser", Icon: Eraser },
                ] as const
              ).map(({ id: tId, label, Icon }) => (
                <button
                  key={tId}
                  type="button"
                  aria-pressed={tool === tId}
                  onClick={() => setTool(tId)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                    tool === tId
                      ? "border-brass bg-brass/20 text-brass"
                      : "border-aurora/20 bg-glacier/70 text-frost/85"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {tool !== "bucket" && (
            <label className="flex flex-col gap-2 text-xs text-frost/85">
              <span className="caps text-[0.6rem] text-aurora">Brush Size ({brushSize}px)</span>
              <input
                type="range"
                min="4"
                max="40"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="accent-brass"
              />
            </label>
          )}

          <div>
            <p className="caps text-[0.6rem] text-aurora">Holiday Swatches</p>
            <div className="mt-2 grid grid-cols-8 gap-2">
              {PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select colour ${hex}`}
                  aria-pressed={color === hex}
                  onClick={() => setColor(hex)}
                  className={`h-9 w-full rounded-lg border-2 transition-transform ${
                    color === hex ? "scale-110 border-brass shadow-md" : "border-white/20"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <ChallengePanel challenges={artChallenges} completedIds={completedChallenges} />
        </section>
      </main>
    </div>
  );
}
