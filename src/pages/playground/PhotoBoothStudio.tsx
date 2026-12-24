import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, Check, Download, ImagePlus, RotateCcw, Save, Smile, Trash2 } from "lucide-react";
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
  const [mode, setMode] = useState<"intro" | "portrait" | "camera" | "upload">("intro");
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
    e.target.value = "";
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
      // Pip the Frost Elf portrait backdrop
      const grad = ctx.createLinearGradient(0, 40, 0, 740);
      grad.addColorStop(0, "#0b1d35");
      grad.addColorStop(1, "#164e63");
      ctx.fillStyle = grad;
      ctx.fillRect(40, 40, 720, 700);
      // Coat
      ctx.fillStyle = "#0f3d2e";
      ctx.beginPath();
      ctx.arc(400, 680, 210, Math.PI, 0);
      ctx.fill();
      // Ears
      ctx.fillStyle = "#f3cfb2";
      ctx.beginPath();
      ctx.moveTo(270, 360);
      ctx.lineTo(195, 315);
      ctx.lineTo(285, 405);
      ctx.closePath();
      ctx.moveTo(530, 360);
      ctx.lineTo(605, 315);
      ctx.lineTo(515, 405);
      ctx.closePath();
      ctx.fill();
      // Face
      ctx.beginPath();
      ctx.arc(400, 385, 130, 0, Math.PI * 2);
      ctx.fill();
      // Rosy cheeks
      ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
      ctx.beginPath();
      ctx.arc(335, 420, 24, 0, Math.PI * 2);
      ctx.arc(465, 420, 24, 0, Math.PI * 2);
      ctx.fill();
      // Eyes
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(355, 372, 13, 0, Math.PI * 2);
      ctx.arc(445, 372, 13, 0, Math.PI * 2);
      ctx.fill();
      // Smile
      ctx.strokeStyle = "#9f1239";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(400, 412, 38, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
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
    <div className="frost-stripes-fjord frost-grain min-h-[100dvh] text-snow">
      <StudioHeader back="/playground" backLabel="The village" title="Santa's Photo Booth" />

      {mode === "intro" ? (
        <main className="mx-auto flex min-h-[calc(100dvh-76px)] max-w-3xl flex-col items-center justify-center px-4 pb-16 pt-10 text-center sm:px-8">
          {cameraError && (
            <p role="alert" className="mb-5 rounded-xl border border-cranberry/50 bg-cranberry/20 px-4 py-2 text-xs text-snow">
              {cameraError}
            </p>
          )}

          <p className="caps text-[0.58rem] text-aurora">Santa&apos;s Photo Booth</p>

          {/* Illustrated Photo Booth Graphic */}
          <div className="my-7">
            <svg viewBox="0 0 260 220" className="mx-auto h-52 w-60 drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)]" aria-hidden="true">
              {/* Booth Frame */}
              <rect x="44" y="42" width="172" height="168" rx="4" fill="#6d0e14" />
              <rect x="64" y="46" width="132" height="164" fill="#2d090b" />
              {/* Velvet Curtains */}
              <path d="M44 42 H88 Q68 120 96 210 H44 Z" fill="#8b1218" />
              <path d="M216 42 H172 Q192 120 164 210 H216 Z" fill="#8b1218" />
              {/* Camera Lens */}
              <circle cx="130" cy="118" r="28" fill="#1e293b" />
              <circle cx="130" cy="118" r="19" fill="#334155" />
              <circle cx="130" cy="118" r="12" fill="#38bdf8" opacity="0.55" />
              <circle cx="123" cy="111" r="5" fill="#e0f2fe" opacity="0.65" />
              {/* Brass Marquee Sign */}
              <rect x="26" y="16" width="208" height="32" rx="5" fill="#e8b86d" />
              <text
                x="130"
                y="37"
                textAnchor="middle"
                fill="#0b182b"
                fontSize="14"
                fontWeight="700"
                letterSpacing="3"
                fontFamily="Cormorant Garamond, serif"
              >
                PHOTO BOOTH
              </text>
              {/* Glowing Fairy Lights under Sign */}
              {[
                [66, 52, "#fb7185"],
                [98, 56, "#2dd4bf"],
                [130, 56, "#fde047"],
                [162, 56, "#7dd3fc"],
                [194, 52, "#fb7185"],
              ].map(([lx, ly, col], i) => (
                <circle key={i} cx={Number(lx)} cy={Number(ly)} r="4" fill={String(col)} />
              ))}
            </svg>
          </div>

          <h1 className="font-display text-5xl font-normal text-snow sm:text-6xl">
            Say &ldquo;<span className="italic text-aurora">frost!</span>&rdquo;
          </h1>
          <p className="font-display mt-3 max-w-md text-lg italic leading-relaxed text-frost/80">
            Try on Santa hats, antlers, elf ears and a shiny red nose. The booth uses your camera to see where your face is.
          </p>

          <button
            type="button"
            onClick={startCamera}
            className="caps mt-7 inline-flex min-h-[50px] items-center gap-2.5 rounded bg-snow px-8 py-3 text-[0.64rem] font-semibold text-glacier shadow-xl transition-transform hover:-translate-y-0.5"
          >
            Turn on my camera
            <Camera className="h-4 w-4" />
          </button>

          <p className="mt-4 max-w-sm text-xs leading-relaxed text-frost/60">
            Your browser will ask first. Nothing is recorded or uploaded: pictures only leave your device if you save, download or share them.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <label className="caps inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded border border-aurora/35 bg-midnight/70 px-5 text-[0.58rem] text-snow transition-colors hover:border-brass hover:text-brass">
              <ImagePlus className="h-4 w-4" />
              Use a photo instead
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => {
                frostAudio.playTone("pop");
                setMode("portrait");
              }}
              className="caps inline-flex min-h-[44px] items-center gap-2 rounded border border-aurora/35 bg-midnight/70 px-5 text-[0.58rem] text-snow transition-colors hover:border-brass hover:text-brass"
            >
              <Smile className="h-4 w-4" />
              Dress up Pip instead
            </button>
          </div>
        </main>
      ) : (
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
                  className="grid h-full w-full place-items-center bg-gradient-to-b from-midnight to-[#164e63]"
                >
                  <svg viewBox="0 0 240 240" className="h-full w-full" aria-label="Pip the Frost Elf">
                    <path d="M40 240 A80 78 0 0 1 200 240Z" fill="#0f3d2e" />
                    <path d="M74 110 L46 92 L78 128z M166 110 L194 92 L162 128z" fill="#f3cfb2" />
                    <circle cx="120" cy="116" r="46" fill="#f3cfb2" />
                    <circle cx="96" cy="128" r="9" fill="#fb7185" opacity="0.45" />
                    <circle cx="144" cy="128" r="9" fill="#fb7185" opacity="0.45" />
                    <circle cx="104" cy="112" r="5" fill="#0f172a" />
                    <circle cx="136" cy="112" r="5" fill="#0f172a" />
                    <path d="M106 130 q14 12 28 0" stroke="#9f1239" strokeWidth="4" fill="none" strokeLinecap="round" />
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
            <div className="flex items-center justify-between">
              <p className="caps text-[0.6rem] text-aurora">1. Choose Portrait Source</p>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setMode("intro");
                }}
                className="inline-flex items-center gap-1 text-xs text-frost/75 hover:text-brass"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Booth entrance
              </button>
            </div>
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
      )}
    </div>
  );
}
