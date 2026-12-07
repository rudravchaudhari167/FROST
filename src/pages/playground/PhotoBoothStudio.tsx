import React, { useEffect, useRef, useState } from "react";
import { Camera, Check, Download, ImagePlus, RotateCcw, Save, Trash2 } from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { ChallengePanel } from "../../components/ChallengePanel";
import { frostAudio } from "../../lib/audio";
import { triggerDownload } from "../../lib/exportCanvas";
import {
  ALL_CHALLENGES,
  completeChallenges,
  incrementPhotoSnapCount,
  listCompletedChallenges,
  saveCreation,
  uid,
  unlockSticker,
} from "../../lib/storage";

interface PlacedProp {
  id: string;
  key: string;
  emoji: string;
  label: string;
  x: number;
  y: number;
  scale: number;
}

const PROPS_CATALOG = [
  { key: "santa-hat", label: "Santa hat", emoji: "🎅" },
  { key: "elf-hat", label: "Elf hat", emoji: "🧝" },
  { key: "antlers", label: "Antlers", emoji: "🦌" },
  { key: "rudolph-nose", label: "Rudolph nose", emoji: "🔴" },
  { key: "glasses", label: "Glasses", emoji: "🕶️" },
  { key: "beard", label: "Santa beard", emoji: "🧔" },
  { key: "crown", label: "Crown", emoji: "👑" },
  { key: "cheek-stars", label: "Cheek stars", emoji: "✨" },
  { key: "rosy-blush", label: "Rosy cheeks", emoji: "🌸" },
  { key: "pip-friend", label: "Pip the elf", emoji: "🧝‍♂️" },
  { key: "snowman-friend", label: "Snowman", emoji: "⛄" },
  { key: "penguin-friend", label: "Penguin", emoji: "🐧" },
];

const FILTERS = [
  { id: "none", label: "Natural", css: "none" },
  { id: "frost", label: "Arctic Frost", css: "contrast(1.08) saturate(0.85) hue-rotate(10deg)" },
  { id: "warm", label: "Warm Hearth", css: "sepia(0.25) saturate(1.25) brightness(1.04)" },
  { id: "mono", label: "Vintage Silver", css: "grayscale(1) contrast(1.15)" },
];

export function PhotoBoothStudio() {
  const [mode, setMode] = useState<"portrait" | "camera" | "upload">("portrait");
  const [uploadedSrc, setUploadedSrc] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [filterId, setFilterId] = useState("none");
  const [caption, setCaption] = useState("FROST · Winter 2026");
  const [props, setProps] = useState<PlacedProp[]>([
    { id: "p1", key: "cheek-stars", emoji: "✨", label: "Cheek stars", x: 18, y: 18, scale: 1.3 },
    { id: "p2", key: "snowman-friend", emoji: "⛄", label: "Snowman", x: 82, y: 74, scale: 1.5 },
  ]);
  const [selectedId, setSelectedId] = useState<string | null>("p1");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const pbChallenges = ALL_CHALLENGES.filter((c) => c.workshop === "Photo Booth");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<string | null>(null);

  useEffect(() => {
    document.title = "Santa's Photo Booth · FROST";
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setMode("camera");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError("Camera unavailable or blocked — upload a photo or use the Winter Portrait backdrop!");
      setMode("portrait");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedSrc(String(reader.result));
      setMode("upload");
    };
    reader.readAsDataURL(file);
  };

  const checkBoothChallenges = (nextProps: PlacedProp[], snapsCount = 0) => {
    const earned: string[] = [];
    const hasAntlers = nextProps.some((p) => p.key === "antlers");
    const hasNose = nextProps.some((p) => p.key === "rudolph-nose");
    if (hasAntlers && hasNose) earned.push("reindeer");
    if (nextProps.length >= 5) earned.push("dressup");
    if (snapsCount >= 3) earned.push("three");
    if (earned.length > 0) {
      completeChallenges(earned);
      setCompletedChallenges(listCompletedChallenges());
    }
  };

  const addProp = (item: { key: string; label: string; emoji: string }) => {
    const created: PlacedProp = {
      id: uid("prop"),
      key: item.key,
      emoji: item.emoji,
      label: item.label,
      x: 50,
      y: 35,
      scale: 1.6,
    };
    const next = [...props, created];
    setProps(next);
    setSelectedId(created.id);
    checkBoothChallenges(next);
    frostAudio.playTone("pop");
  };

  const captureComposite = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 920;
    const ctx = canvas.getContext("2d")!;

    // Polaroid Frame
    ctx.fillStyle = "#f8fbff";
    ctx.fillRect(0, 0, 800, 920);

    const drawOverlayAndFinish = () => {
      ctx.filter = "none";
      // Draw props
      props.forEach((p) => {
        ctx.font = `${Math.round(48 * p.scale)}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.emoji, 40 + (p.x / 100) * 720, 40 + (p.y / 100) * 700);
      });

      // Frame caption
      ctx.fillStyle = "#060e1a";
      ctx.font = "italic 42px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(caption, 400, 835);

      const url = canvas.toDataURL("image/png");
      setSnapshotUrl(url);
      saveCreation({
        id: uid("photo"),
        kind: "photobooth",
        title: caption || "Photo Booth Polaroid",
        data: { filterId },
        thumbnail: url,
      });
      const unlocked = unlockSticker("made:photo");
      const totalSnaps = incrementPhotoSnapCount();
      checkBoothChallenges(props, totalSnaps);
      frostAudio.playTone("sparkle");
      setStatus(
        unlocked
          ? "Snapped & unlocked Photo Booth badge!"
          : "Polaroid saved to My Creations!"
      );
      window.setTimeout(() => setStatus(null), 3500);
    };

    const activeFilter = FILTERS.find((f) => f.id === filterId)?.css || "none";
    ctx.filter = activeFilter;

    if (mode === "camera" && videoRef.current) {
      ctx.save();
      ctx.translate(760, 40);
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, 0, 0, 720, 700);
      ctx.restore();
      drawOverlayAndFinish();
    } else if (mode === "upload" && uploadedSrc) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 40, 40, 720, 700);
        drawOverlayAndFinish();
      };
      img.src = uploadedSrc;
    } else {
      const grad = ctx.createLinearGradient(0, 40, 0, 740);
      grad.addColorStop(0, "#0b182b");
      grad.addColorStop(1, "#164e63");
      ctx.fillStyle = grad;
      ctx.fillRect(40, 40, 720, 700);
      // Festive portrait silhouette
      ctx.fillStyle = "#e8f4fc";
      ctx.beginPath();
      ctx.arc(400, 320, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(400, 580, 175, Math.PI, 0);
      ctx.fill();
      drawOverlayAndFinish();
    }
  };

  const triggerCountdownSnap = () => {
    setCountdown(3);
    frostAudio.playTone("pop");
    let c = 3;
    const id = window.setInterval(() => {
      c--;
      if (c > 0) {
        setCountdown(c);
        frostAudio.playTone("pop");
      } else {
        window.clearInterval(id);
        setCountdown(null);
        captureComposite();
      }
    }, 700);
  };

  const activeFilter = FILTERS.find((f) => f.id === filterId)?.css || "none";
  const selectedProp = props.find((p) => p.id === selectedId);

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader back="/playground" backLabel="Frost Village" title="Santa's Photo Booth" />

      <main className="mx-auto grid max-w-[1320px] gap-6 px-4 py-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:px-8">
        {/* Polaroid Stage */}
        <section className="frost-glass flex flex-col items-center rounded-3xl p-5 sm:p-6 lg:sticky lg:top-20">
          {cameraError && (
            <p role="alert" className="mb-3 rounded-xl border border-cranberry/50 bg-cranberry/20 px-4 py-2 text-xs text-snow">
              {cameraError}
            </p>
          )}
          {status && (
            <div role="status" className="mb-3 flex items-center gap-2 rounded-xl border border-brass/50 bg-brass/20 px-4 py-2 text-xs text-brass">
              <Check className="h-4 w-4" />
              {status}
            </div>
          )}

          {/* Polaroid Frame */}
          <div className="w-full max-w-[440px] rounded-lg bg-snow p-4 pb-6 text-glacier shadow-2xl">
            <div
              ref={stageRef}
              onPointerMove={(e) => {
                if (!draggingRef.current || !stageRef.current) return;
                const rect = stageRef.current.getBoundingClientRect();
                const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
                const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
                setProps((prev) =>
                  prev.map((p) => (p.id === draggingRef.current ? { ...p, x, y } : p))
                );
              }}
              onPointerUp={() => {
                draggingRef.current = null;
              }}
              className="relative aspect-square w-full overflow-hidden rounded bg-midnight select-none"
            >
              {mode === "camera" && (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ filter: activeFilter }}
                  className="h-full w-full -scale-x-100 object-cover"
                />
              )}
              {mode === "upload" && uploadedSrc && (
                <img
                  src={uploadedSrc}
                  alt="Uploaded portrait"
                  style={{ filter: activeFilter }}
                  className="h-full w-full object-cover"
                />
              )}
              {mode === "portrait" && (
                <div
                  style={{ filter: activeFilter }}
                  className="grid h-full w-full place-items-center bg-gradient-to-b from-midnight to-fjord"
                >
                  <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
                    <circle cx="120" cy="96" r="38" fill="#e8f4fc" />
                    <path d="M50 225 C50 155 190 155 190 225Z" fill="#e8f4fc" />
                  </svg>
                </div>
              )}

              {/* Placed Props */}
              {props.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Drag ${p.label}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    draggingRef.current = p.id;
                    setSelectedId(p.id);
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                  }}
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    transform: `translate(-50%, -50%) scale(${p.scale})`,
                  }}
                  className={`absolute cursor-move text-4xl leading-none ${
                    selectedId === p.id ? "ring-2 ring-brass rounded-full" : ""
                  }`}
                >
                  {p.emoji}
                </button>
              ))}

              {countdown !== null && (
                <div className="absolute inset-0 grid place-items-center bg-glacier/55 text-7xl font-bold text-brass">
                  {countdown}
                </div>
              )}
            </div>

            <p className="mt-4 text-center font-script text-3xl text-glacier">{caption}</p>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={triggerCountdownSnap}
              className="caps inline-flex min-h-[44px] items-center gap-2 rounded-full border border-brass bg-brass px-6 text-[0.65rem] text-glacier"
            >
              <Save className="h-4 w-4" />
              Snap &amp; Save Polaroid
            </button>
            {snapshotUrl && (
              <button
                type="button"
                onClick={() => triggerDownload(snapshotUrl, "frost-photobooth.png")}
                className="caps inline-flex min-h-[44px] items-center gap-2 rounded-full border border-aurora/40 bg-midnight px-5 text-[0.65rem] text-aurora"
              >
                <Download className="h-4 w-4" />
                Download Polaroid
              </button>
            )}
          </div>
        </section>

        {/* Controls */}
        <section className="frost-glass flex flex-col gap-5 rounded-3xl p-5 sm:p-6">
          <div>
            <p className="caps text-[0.6rem] text-aurora">1. Choose Portrait Source</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-aurora/30 bg-midnight px-3.5 text-xs text-snow hover:border-brass"
              >
                <Camera className="h-4 w-4 text-brass" />
                Use Camera
              </button>
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-aurora/30 bg-midnight px-3.5 text-xs text-snow hover:border-brass">
                <ImagePlus className="h-4 w-4 text-aurora" />
                Upload Photo
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setMode("portrait");
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-aurora/30 bg-midnight px-3.5 text-xs text-frost/80"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Silhouette
              </button>
            </div>
          </div>

          <div>
            <p className="caps text-[0.6rem] text-aurora">2. Add Props (Drag to position)</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {PROPS_CATALOG.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => addProp(item)}
                  className="flex flex-col items-center gap-1 rounded-xl border border-aurora/20 bg-glacier/70 p-2 text-xs text-snow hover:border-brass"
                >
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="truncate text-[0.68rem]">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {selectedProp && (
            <div className="rounded-xl border border-brass/35 bg-glacier/70 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brass">
                  Selected: {selectedProp.emoji} {selectedProp.label}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setProps((prev) => prev.filter((p) => p.id !== selectedProp.id));
                    setSelectedId(null);
                  }}
                  className="rounded p-1 text-cranberry hover:bg-cranberry/15"
                  aria-label="Remove selected prop"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <label className="mt-2 flex flex-col gap-1 text-xs text-frost/80">
                <span>Prop Size ({selectedProp.scale.toFixed(1)}×)</span>
                <input
                  type="range"
                  min="0.6"
                  max="3.2"
                  step="0.1"
                  value={selectedProp.scale}
                  onChange={(e) =>
                    setProps((prev) =>
                      prev.map((p) =>
                        p.id === selectedProp.id ? { ...p, scale: Number(e.target.value) } : p
                      )
                    )
                  }
                  className="accent-brass"
                />
              </label>
            </div>
          )}

          <div>
            <p className="caps text-[0.6rem] text-aurora">3. Filter</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filterId === f.id}
                  onClick={() => setFilterId(f.id)}
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    filterId === f.id
                      ? "border-brass bg-brass/20 text-brass"
                      : "border-aurora/20 bg-glacier/70 text-frost/85"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="pb-caption" className="caps block text-[0.6rem] text-aurora">
              4. Polaroid Caption
            </label>
            <input
              id="pb-caption"
              type="text"
              maxLength={36}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-2 w-full rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 py-2.5 text-sm text-snow"
            />
          </div>

          <ChallengePanel challenges={pbChallenges} completedIds={completedChallenges} />
        </section>
      </main>
    </div>
  );
}
