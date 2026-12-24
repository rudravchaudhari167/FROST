import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  Check,
  Dices,
  Download,
  Eraser,
  ImagePlus,
  LayoutGrid,
  RotateCcw,
  Save,
  Share2,
  SlidersHorizontal,
  Smile,
  Timer,
} from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { ChallengePanel } from "../../components/ChallengePanel";
import { SnowCanvas } from "../../components/SnowCanvas";
import {
  BACKDROP_ITEMS,
  BackdropSceneSvg,
  BEARD_ITEMS,
  BOOTH_TABS,
  type BoothTabId,
  BeardSvg,
  CHARACTER_ITEMS,
  CharacterOverlaySvg,
  CHEEK_ITEMS,
  CheekSvg,
  EAR_ITEMS,
  EARRING_ITEMS,
  EarringSvg,
  EarSvg,
  FRAME_ITEMS,
  FrameOverlaySvg,
  FRIEND_ITEMS,
  FriendSvg,
  GLASSES_ITEMS,
  GlassesSvg,
  HAT_ITEMS,
  HatSvg,
  NOSE_ITEMS,
  NoseSvg,
  SNOW_ITEMS,
} from "../../components/PhotoBoothPropsSvg";
import { frostAudio } from "../../lib/audio";
import { triggerDownload } from "../../lib/exportCanvas";
import {
  DEFAULT_FACE_POSE,
  estimateFacePoseLocal,
  type FacePose,
  landmarksToPose,
  loadMediaPipeFaceLandmarker,
  smoothPose,
} from "../../lib/faceTracker";
import { navigate } from "../../lib/router";
import {
  ALL_CHALLENGES,
  completeChallenges,
  incrementPhotoSnapCount,
  listCompletedChallenges,
  trySaveCreation,
  uid,
  unlockSticker,
} from "../../lib/storage";

interface BoothState {
  character: string | null;
  hat: string | null;
  glasses: string | null;
  nose: string | null;
  beard: string | null;
  ears: string | null;
  earrings: string | null;
  cheek: string | null;
  friend: string | null;
  snow: string | null;
  frame: string;
  backdrop: string;
}

const EMPTY_STATE: BoothState = {
  character: null,
  hat: null,
  glasses: null,
  nose: null,
  beard: null,
  ears: null,
  earrings: null,
  cheek: null,
  friend: null,
  snow: null,
  frame: "none",
  backdrop: "none",
};

function renderElementToImage(
  el: SVGSVGElement | null,
  targetW = 800,
  targetH = 800
): Promise<HTMLImageElement | null> {
  if (!el) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const cloned = el.cloneNode(true) as SVGSVGElement;
      if (!cloned.getAttribute("xmlns")) {
        cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      }
      cloned.setAttribute("width", String(Math.max(400, Math.round(targetW))));
      cloned.setAttribute("height", String(Math.max(400, Math.round(targetH))));
      cloned.setAttribute("shape-rendering", "geometricPrecision");
      const xml = new XMLSerializer().serializeToString(cloned);
      const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: HTMLVideoElement | HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  mirror = false
) {
  const sw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const sh = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
  if (!sw || !sh) return;
  const srcRatio = sw / sh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let cropW = sw;
  let cropH = sh;
  if (srcRatio > dstRatio) {
    cropW = sh * dstRatio;
    sx = (sw - cropW) / 2;
  } else {
    cropH = sw / dstRatio;
    sy = (sh - cropH) / 2;
  }
  ctx.save();
  if (mirror) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(source, sx, sy, cropW, cropH, 0, 0, dw, dh);
  } else {
    ctx.drawImage(source, sx, sy, cropW, cropH, dx, dy, dw, dh);
  }
  ctx.restore();
}

export function PhotoBoothStudio() {
  const [mode, setMode] = useState<"intro" | "camera" | "upload" | "portrait">("intro");
  const [tab, setTab] = useState<BoothTabId>("characters");
  const [booth, setBooth] = useState<BoothState>(EMPTY_STATE);
  const [uploadedSrc, setUploadedSrc] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [pose, setPose] = useState<FacePose>(DEFAULT_FACE_POSE);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustScale, setAdjustScale] = useState(1);
  const [adjustX, setAdjustX] = useState(0);
  const [adjustY, setAdjustY] = useState(0);
  const [stripMode, setStripMode] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [snapshotPreviewUrl, setSnapshotPreviewUrl] = useState<string | null>(null);
  const [snapshotThumb, setSnapshotThumb] = useState<string | null>(null);
  const [snapshotSaved, setSnapshotSaved] = useState(false);
  const [snapshotIsStrip, setSnapshotIsStrip] = useState(false);
  const [status, setStatus] = useState<{ text: string; isError?: boolean } | null>(null);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const pbChallenges = ALL_CHALLENGES.filter((c) => c.workshop === "Photo Booth");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const poseRef = useRef<FacePose>(DEFAULT_FACE_POSE);
  const overlayLayerRef = useRef<HTMLDivElement | null>(null);
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    document.title = "Santa's Photo Booth · FROST";
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Keep camera stream bound whenever <video> mounts
  useEffect(() => {
    if (mode === "camera" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [mode]);

  // Real-time Face Tracking loop (MediaPipe 478-landmark precision + local centroid fallback)
  useEffect(() => {
    if (mode !== "camera") {
      poseRef.current = DEFAULT_FACE_POSE;
      setPose(DEFAULT_FACE_POSE);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastLocalTime = 0;
    let landmarker: {
      detectForVideo(video: HTMLVideoElement, timestampMs: number): { faceLandmarks?: { x: number; y: number }[][] };
    } | null = null;

    if (!scratchCanvasRef.current) {
      scratchCanvasRef.current = document.createElement("canvas");
    }

    void loadMediaPipeFaceLandmarker().then((lm) => {
      if (!cancelled) landmarker = lm;
    });

    const tick = (now: number) => {
      if (cancelled) return;
      const v = videoRef.current;
      if (v && v.readyState >= 2 && v.videoWidth > 0) {
        let nextPose: FacePose | null = null;
        if (landmarker) {
          try {
            const res = landmarker.detectForVideo(v, now);
            const firstFace = res.faceLandmarks?.[0];
            if (firstFace && firstFace.length > 454) {
              const stageRect = overlayLayerRef.current?.getBoundingClientRect();
              nextPose = landmarksToPose(
                firstFace,
                v.videoWidth,
                v.videoHeight,
                stageRect?.width || 1280,
                stageRect?.height || 800
              );
            }
          } catch {
            // fallback below
          }
        }
        if (!nextPose && now - lastLocalTime > 65 && scratchCanvasRef.current) {
          lastLocalTime = now;
          nextPose = estimateFacePoseLocal(v, scratchCanvasRef.current);
        }
        if (nextPose) {
          const smoothed = smoothPose(poseRef.current, nextPose, nextPose.engine === "mediapipe" ? 0.36 : 0.22);
          poseRef.current = smoothed;
          setPose(smoothed);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [mode]);

  const clearSnapshot = () => {
    setSnapshotUrl(null);
    setSnapshotPreviewUrl(null);
    setSnapshotThumb(null);
    setSnapshotSaved(false);
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    clearSnapshot();
  };

  const startCamera = async () => {
    setCameraError(null);
    clearSnapshot();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setMode("camera");
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        void videoRef.current.play().catch(() => {});
      }
    } catch {
      setCameraError("Camera unavailable or blocked — upload a photo or dress up Pip instead!");
      setMode("portrait");
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    clearSnapshot();
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedSrc(String(reader.result));
      setMode("upload");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const wornCount = (s: BoothState) =>
    [s.character, s.hat, s.glasses, s.nose, s.beard, s.ears, s.earrings, s.cheek, s.friend].filter(
      Boolean
    ).length;

  const evaluateChallenges = (s: BoothState, snaps = 0) => {
    const earned: string[] = [];
    if (s.hat === "antlers" && s.nose === "rudolph") earned.push("reindeer");
    if (wornCount(s) >= 5) earned.push("dressup");
    if (snaps >= 3) earned.push("three");
    if (earned.length > 0) {
      const newly = completeChallenges(earned);
      setCompletedChallenges(listCompletedChallenges());
      if (newly.length > 0) frostAudio.playTone("sparkle");
    }
  };

  const updateBooth = (patch: Partial<BoothState>) => {
    const next = { ...booth, ...patch };
    setBooth(next);
    evaluateChallenges(next);
    frostAudio.playTone("pop");
  };

  const handleSurprise = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const next: BoothState = {
      character: null,
      hat: pick(HAT_ITEMS).id,
      glasses: pick(GLASSES_ITEMS).id,
      nose: pick(NOSE_ITEMS).id,
      beard: Math.random() > 0.5 ? pick(BEARD_ITEMS).id : null,
      ears: Math.random() > 0.4 ? "elf" : null,
      earrings: Math.random() > 0.5 ? pick(EARRING_ITEMS).id : null,
      cheek: pick(CHEEK_ITEMS).id,
      friend: Math.random() > 0.5 ? pick(FRIEND_ITEMS).id : null,
      snow: pick(SNOW_ITEMS).id,
      frame: pick(FRAME_ITEMS).id,
      backdrop: pick(BACKDROP_ITEMS).id,
    };
    setBooth(next);
    evaluateChallenges(next);
    frostAudio.playTone("sparkle");
  };

  const showToast = (text: string, isError = false) => {
    setStatus({ text, isError });
    window.setTimeout(() => setStatus(null), 4000);
  };

  const captureSingleFrame = async (width: number, height: number): Promise<HTMLCanvasElement> => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;

    // 1. Background frame + filter
    const activeFilter = BACKDROP_ITEMS.find((b) => b.id === booth.backdrop)?.css || "none";
    ctx.fillStyle = "#0b1d35";
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.filter = activeFilter;
    if (mode === "camera" && videoRef.current && videoRef.current.readyState >= 2) {
      drawCoverImage(ctx, videoRef.current, 0, 0, width, height, true);
    } else if (mode === "upload" && uploadedSrc) {
      const img = await new Promise<HTMLImageElement | null>((resolve) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => resolve(null);
        i.src = uploadedSrc;
      });
      if (img) drawCoverImage(ctx, img, 0, 0, width, height, false);
    } else {
      // Pip the Frost Elf backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, "#0b1d35");
      grad.addColorStop(1, "#164e63");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#0f3d2e";
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.96, width * 0.24, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#f3cfb2";
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.44, height * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(width * 0.46, height * 0.41, height * 0.022, 0, Math.PI * 2);
      ctx.arc(width * 0.54, height * 0.41, height * 0.022, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#9f1239";
      ctx.lineWidth = Math.max(4, height * 0.012);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.47, height * 0.06, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Render every active face-tracked SVG overlay onto canvas at live DOM positions
    const layer = overlayLayerRef.current;
    if (layer) {
      const layerRect = layer.getBoundingClientRect();
      const nodes = Array.from(layer.querySelectorAll("[data-booth-prop]")) as HTMLElement[];
      for (const node of nodes) {
        const svgEl = node.querySelector("svg");
        const rect = node.getBoundingClientRect();
        const dw = (rect.width / layerRect.width) * width;
        const dh = (rect.height / layerRect.height) * height;
        const img = await renderElementToImage(svgEl, dw * 2, dh * 2);
        if (img && layerRect.width > 0 && layerRect.height > 0) {
          const cx = ((rect.left + rect.width / 2 - layerRect.left) / layerRect.width) * width;
          const cy = ((rect.top + rect.height / 2 - layerRect.top) / layerRect.height) * height;
          const tilt = Number(node.dataset.tilt || "0");
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.translate(cx, cy);
          ctx.rotate((tilt * Math.PI) / 180);
          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
          ctx.restore();
        } else if (node.dataset.emoji) {
          const cx = ((rect.left + rect.width / 2 - layerRect.left) / layerRect.width) * width;
          const cy = ((rect.top + rect.height / 2 - layerRect.top) / layerRect.height) * height;
          const fontSize = Math.round(((rect.height / layerRect.height) * height) * 0.85);
          ctx.font = `${fontSize}px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(node.dataset.emoji, cx, cy);
        }
      }
    }

    // 3. The gold frame border matches the live booth viewport; custom frames are rendered via FrameOverlaySvg above.
    return canvas;
  };

  const captureComposite = async () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);
    frostAudio.playTone("sparkle");

    // Ensure website fonts (Cormorant Garamond / Great Vibes) are loaded before drawing caption
    try {
      if (document.fonts?.load) {
        await Promise.all([
          document.fonts.load('italic 64px "Cormorant Garamond"'),
          document.fonts.ready,
        ]);
      }
    } catch {
      // continue with fallback font
    }

    let finalCanvas: HTMLCanvasElement;
    let previewUrl: string;
    if (stripMode) {
      // Crisp 2x HiDPI 3-frame vertical photo strip
      const fW = 1080;
      const fH = 680;
      finalCanvas = document.createElement("canvas");
      finalCanvas.width = 1200;
      finalCanvas.height = 2320;
      const ctx = finalCanvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#f8fbff";
      ctx.fillRect(0, 0, 1200, 2320);
      for (let i = 0; i < 3; i++) {
        const frame = await captureSingleFrame(fW, fH);
        ctx.drawImage(frame, 60, 60 + i * (fH + 44));
      }
      ctx.fillStyle = "#0a1d36";
      ctx.font = 'italic 68px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText("FROST · Photo Booth", 600, 2266);
      previewUrl = finalCanvas.toDataURL("image/jpeg", 0.9);
    } else {
      // Crisp 2x HiDPI single frame snapshot
      const frame = await captureSingleFrame(1920, 1200);
      previewUrl = frame.toDataURL("image/jpeg", 0.92);
      finalCanvas = document.createElement("canvas");
      finalCanvas.width = 2040;
      finalCanvas.height = 1400;
      const ctx = finalCanvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#f8fbff";
      ctx.fillRect(0, 0, 2040, 1400);
      ctx.drawImage(frame, 60, 60);
      ctx.fillStyle = "#0a1d36";
      ctx.font = 'italic 64px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText("FROST · Santa's Photo Booth", 1020, 1336);
    }

    // High-res PNG for download & share
    const pngUrl = finalCanvas.toDataURL("image/png");

    // Lightweight compressed JPEG thumbnail (~65KB) so localStorage NEVER overflows!
    const thumbCanvas = document.createElement("canvas");
    const scale = Math.min(1, 640 / finalCanvas.width);
    thumbCanvas.width = Math.round(finalCanvas.width * scale);
    thumbCanvas.height = Math.round(finalCanvas.height * scale);
    thumbCanvas.getContext("2d")!.drawImage(finalCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
    const thumbJpeg = thumbCanvas.toDataURL("image/jpeg", 0.72);

    setSnapshotUrl(pngUrl);
    setSnapshotPreviewUrl(previewUrl);
    setSnapshotThumb(thumbJpeg);
    setSnapshotSaved(false);
    setSnapshotIsStrip(stripMode);
  };

  const handleRetake = () => {
    frostAudio.playTone("pop");
    clearSnapshot();
  };

  const handleDownloadSnapshot = () => {
    if (!snapshotUrl) return;
    frostAudio.playTone("sparkle");
    triggerDownload(snapshotUrl, snapshotIsStrip ? "frost-strip.png" : "frost-photo.png");
    showToast("Downloaded high-resolution PNG!");
  };

  const handleSaveSnapshot = () => {
    if (!snapshotThumb) return;
    if (snapshotSaved) {
      showToast("Already saved to My Creations!");
      return;
    }
    const { persisted } = trySaveCreation({
      id: uid("photo"),
      kind: "photobooth",
      title: snapshotIsStrip ? "Photo Booth Strip" : "Santa's Photo Booth",
      data: { frame: booth.frame, backdrop: booth.backdrop },
      thumbnail: snapshotThumb,
    });

    if (persisted) {
      setSnapshotSaved(true);
      const unlocked = unlockSticker("made:photo");
      const totalSnaps = incrementPhotoSnapCount();
      evaluateChallenges(booth, totalSnaps);
      frostAudio.playTone("sparkle");
      showToast(unlocked ? "Saved & unlocked Photo Booth badge!" : "Photo saved to My Creations!");
    } else {
      showToast("Storage full — download PNG or delete old creations in My Creations.", true);
    }
  };

  const handleShareSnapshot = async () => {
    if (!snapshotUrl) return;
    const filename = snapshotIsStrip ? "frost-strip.png" : "frost-photo.png";
    try {
      const res = await fetch(snapshotUrl);
      const blob = await res.blob();
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({
          title: "FROST · Santa's Photo Booth",
          text: "Made in Santa's Photo Booth at FROST!",
          files: [file],
        });
        return;
      }
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        frostAudio.playTone("sparkle");
        showToast("Photo copied to clipboard — ready to share!");
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
    triggerDownload(snapshotUrl, filename);
    showToast("Photo downloaded — ready to share!");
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
        void captureComposite();
      }
    }, 750);
  };

  const activeFilterCss = BACKDROP_ITEMS.find((b) => b.id === booth.backdrop)?.css || "none";
  const px = (v: number) => `${(v + adjustX) * 100}%`;
  const py = (v: number) => `${(v + adjustY) * 100}%`;
  const fwPct = pose.faceW * 100 * adjustScale;

  const renderTabGrid = () => {
    const noneTile = (active: boolean, onClick: () => void) => (
      <button
        type="button"
        onClick={onClick}
        className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 p-2.5 text-center transition-all ${
          active
            ? "border-[#0369a1] bg-[#d7eaf9] text-[#0369a1]"
            : "border-[#0c4a6e]/15 bg-white/80 text-[#334155] hover:bg-white"
        }`}
      >
        <span className="text-2xl opacity-60">⊘</span>
        <span className="font-display text-xs">None</span>
      </button>
    );

    if (tab === "characters") {
      return (
        <div>
          <p className="font-display mb-3 text-xs italic text-[#334155]">
            Become a felt Christmas ornament: your face goes in the opening. Use Adjust to fine-tune the fit.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {noneTile(!booth.character, () => updateBooth({ character: null }))}
            {CHARACTER_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateBooth({ character: item.id })}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                  booth.character === item.id
                    ? "border-[#0369a1] bg-[#d7eaf9]"
                    : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
                }`}
              >
                <CharacterOverlaySvg id={item.id} className="h-14 w-12" />
                <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (tab === "hats") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.hat, () => updateBooth({ hat: null }))}
          {HAT_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ hat: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.hat === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <HatSvg id={item.id} className="h-12 w-16" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "glasses") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.glasses, () => updateBooth({ glasses: null }))}
          {GLASSES_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ glasses: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.glasses === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <GlassesSvg id={item.id} className="h-10 w-16" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "noses") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.nose, () => updateBooth({ nose: null }))}
          {NOSE_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ nose: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.nose === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <NoseSvg id={item.id} className="h-11 w-14" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "beards") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.beard, () => updateBooth({ beard: null }))}
          {BEARD_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ beard: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.beard === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <BeardSvg id={item.id} className="h-12 w-14" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "ears") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.ears, () => updateBooth({ ears: null }))}
          {EAR_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ ears: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.ears === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <EarSvg side="right" className="h-12 w-12" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "earrings") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.earrings, () => updateBooth({ earrings: null }))}
          {EARRING_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ earrings: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2.5 text-center transition-all ${
                booth.earrings === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <EarringSvg id={item.id} className="h-12 w-10" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "cheeks") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.cheek, () => updateBooth({ cheek: null }))}
          {CHEEK_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ cheek: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2.5 text-center transition-all ${
                booth.cheek === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <CheekSvg id={item.id} className="h-10 w-12" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "friends") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.friend, () => updateBooth({ friend: null }))}
          {FRIEND_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ friend: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.friend === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <FriendSvg id={item.id} className="h-16 w-12" />
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "snow") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {noneTile(!booth.snow, () => updateBooth({ snow: null }))}
          {SNOW_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ snow: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2.5 text-center transition-all ${
                booth.snow === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <span className="text-2xl">{item.id === "gentle" ? "❄️" : "✨"}</span>
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    if (tab === "frames") {
      return (
        <div className="grid grid-cols-3 gap-2">
          {FRAME_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ frame: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.frame === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <div className="relative h-10 w-16 overflow-hidden rounded bg-[#94a3b8]/45">
                {item.id === "none" ? (
                  <span className="grid h-full w-full place-items-center text-sm text-white">✕</span>
                ) : (
                  <FrameOverlaySvg id={item.id} className="h-full w-full" />
                )}
              </div>
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
      );
    }

    return (
      <div>
        <div className="grid grid-cols-3 gap-2">
          {BACKDROP_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateBooth({ backdrop: item.id })}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 text-center transition-all ${
                booth.backdrop === item.id
                  ? "border-[#0369a1] bg-[#d7eaf9]"
                  : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
              }`}
            >
              <div className="grid h-10 w-16 place-items-center overflow-hidden rounded bg-slate-100">
                {item.id === "none" ? (
                  <Camera className="h-4 w-4 text-slate-500" />
                ) : (
                  <BackdropSceneSvg id={item.id} className="h-full w-full" />
                )}
              </div>
              <span className="font-display text-[0.7rem] leading-tight text-[#0a1d36]">{item.label}</span>
            </button>
          ))}
        </div>
        <p className="font-display mt-3 text-xs italic text-[#334155]">
          Adds a festive winter scene atmosphere behind your portrait. Works best with good light.
        </p>
      </div>
    );
  };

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

          <div className="my-7">
            <svg viewBox="0 0 260 220" className="mx-auto h-52 w-60 drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)]" aria-hidden="true">
              <rect x="44" y="42" width="172" height="168" rx="4" fill="#6d0e14" />
              <rect x="64" y="46" width="132" height="164" fill="#2d090b" />
              <path d="M44 42 H88 Q68 120 96 210 H44 Z" fill="#8b1218" />
              <path d="M216 42 H172 Q192 120 164 210 H216 Z" fill="#8b1218" />
              <circle cx="130" cy="118" r="28" fill="#1e293b" />
              <circle cx="130" cy="118" r="19" fill="#334155" />
              <circle cx="130" cy="118" r="12" fill="#38bdf8" opacity="0.55" />
              <circle cx="123" cy="111" r="5" fill="#e0f2fe" opacity="0.65" />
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
            Try on Santa hats, antlers, elf ears and a shiny red nose. The booth tracks your face in real time.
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
        <main className="mx-auto grid max-w-[1380px] gap-6 px-4 pb-16 pt-6 lg:grid-cols-[1.45fr_0.55fr] lg:items-start lg:px-8">
          {/* Left Camera / Viewport Column */}
          <section className="flex flex-col items-center">
            {cameraError && (
              <p role="alert" className="mb-3 rounded-xl border border-cranberry/50 bg-cranberry/20 px-4 py-2 text-xs text-snow">
                {cameraError}
              </p>
            )}

            {status && (
              <div
                role="status"
                className={`mb-3 flex flex-wrap items-center justify-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium ${
                  status.isError
                    ? "border-rose-400/50 bg-rose-900/40 text-rose-200"
                    : "border-brass/50 bg-brass/20 text-brass"
                }`}
              >
                <Check className="h-4 w-4" />
                {status.text}
                {!status.isError && (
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

            {/* Wide Framed Booth Camera Stage */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border-[8px] border-[#e8b86d] bg-midnight shadow-[0_0_32px_rgba(232,184,109,0.28)]">
              {booth.backdrop !== "none" && mode === "portrait" && (
                <BackdropSceneSvg
                  id={booth.backdrop}
                  className="pointer-events-none absolute inset-0 z-0 h-full w-full"
                />
              )}
              {mode === "camera" && (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ filter: activeFilterCss }}
                  className="h-full w-full -scale-x-100 object-cover"
                />
              )}
              {booth.backdrop !== "none" && mode !== "portrait" && (
                <BackdropSceneSvg
                  id={booth.backdrop}
                  className="pointer-events-none absolute inset-0 z-[5] h-full w-full opacity-35 mix-blend-screen"
                />
              )}
              {mode === "upload" && uploadedSrc && (
                <img
                  src={uploadedSrc}
                  alt="Uploaded portrait"
                  style={{ filter: activeFilterCss }}
                  className="h-full w-full object-cover"
                />
              )}
              {mode === "portrait" && (
                <div
                  style={{ filter: activeFilterCss }}
                  className="grid h-full w-full place-items-center bg-gradient-to-b from-midnight to-[#164e63]"
                >
                  <svg viewBox="0 0 320 200" className="h-full w-full" aria-label="Pip the Frost Elf">
                    <path d="M96 200 A64 62 0 0 1 224 200Z" fill="#0f3d2e" />
                    <path d="M124 88 L100 72 L126 102z M196 88 L220 72 L194 102z" fill="#f3cfb2" />
                    <circle cx="160" cy="92" r="36" fill="#f3cfb2" />
                    <circle cx="141" cy="100" r="7" fill="#fb7185" opacity="0.45" />
                    <circle cx="179" cy="100" r="7" fill="#fb7185" opacity="0.45" />
                    <circle cx="148" cy="88" r="4" fill="#0f172a" />
                    <circle cx="172" cy="88" r="4" fill="#0f172a" />
                    <path d="M148 103 q12 10 24 0" stroke="#9f1239" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                  </svg>
                </div>
              )}

              {/* Snow / Sparkle Overlay */}
              {booth.snow && (
                <SnowCanvas
                  density={booth.snow === "blizzard" ? 1.8 : booth.snow === "sparkle" ? 1.1 : 0.7}
                  color={booth.snow === "sparkle" ? "254, 240, 138" : "235, 245, 255"}
                  className="z-10"
                />
              )}

              {/* Live Face-Tracked Props Overlay */}
              <div ref={overlayLayerRef} className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
                {booth.character && (
                  <div
                    data-booth-prop="character"
                    data-tilt={pose.tiltDeg}
                    style={{
                      left: px(pose.cx),
                      top: py(pose.cy),
                      width: `${fwPct * 2.55}%`,
                      transformOrigin: "50% 43.55%",
                      transform: `translate(-50%, -43.55%) rotate(${pose.tiltDeg}deg)`,
                    }}
                    className="absolute"
                  >
                    <CharacterOverlaySvg id={booth.character} className="block h-auto w-full" />
                  </div>
                )}

                {booth.ears && (
                  <>
                    <div
                      data-booth-prop="ear-l"
                      data-tilt={pose.tiltDeg}
                      style={{
                        left: px(pose.leftEarX - pose.faceW * 0.09),
                        top: py(pose.earY),
                        width: `${fwPct * 0.34}%`,
                        transform: `translate(-50%, -50%) rotate(${pose.tiltDeg}deg)`,
                      }}
                      className="absolute"
                    >
                      <EarSvg side="left" className="h-auto w-full" />
                    </div>
                    <div
                      data-booth-prop="ear-r"
                      data-tilt={pose.tiltDeg}
                      style={{
                        left: px(pose.rightEarX + pose.faceW * 0.09),
                        top: py(pose.earY),
                        width: `${fwPct * 0.34}%`,
                        transform: `translate(-50%, -50%) rotate(${pose.tiltDeg}deg)`,
                      }}
                      className="absolute"
                    >
                      <EarSvg side="right" className="h-auto w-full" />
                    </div>
                  </>
                )}

                {booth.hat && (
                  <div
                    data-booth-prop="hat"
                    data-tilt={pose.tiltDeg}
                    style={{
                      left: px(pose.cx),
                      top: py(pose.foreheadY - pose.faceH * 0.16),
                      width: `${fwPct * 1.62}%`,
                      transformOrigin: "50% 82%",
                      transform: `translate(-50%, -82%) rotate(${pose.tiltDeg}deg)`,
                    }}
                    className="absolute"
                  >
                    <HatSvg id={booth.hat} className="h-auto w-full" />
                  </div>
                )}

                {booth.beard && (
                  <div
                    data-booth-prop="beard"
                    data-tilt={pose.tiltDeg}
                    style={{
                      left: px(pose.cx),
                      top: py(
                        booth.beard === "moustache"
                          ? (pose.noseY + pose.mouthY) / 2
                          : pose.mouthY + pose.faceH * 0.03
                      ),
                      width: `${fwPct * (booth.beard === "moustache" ? 0.86 : 1.32)}%`,
                      transform: `translate(-50%, ${booth.beard === "moustache" ? "-45%" : "-20%"}) rotate(${pose.tiltDeg}deg)`,
                    }}
                    className="absolute"
                  >
                    <BeardSvg id={booth.beard} className="h-auto w-full" />
                  </div>
                )}

                {booth.glasses && (
                  <div
                    data-booth-prop="glasses"
                    data-tilt={pose.tiltDeg}
                    style={{
                      left: px(pose.eyeX),
                      top: py(pose.eyeY),
                      width: `${fwPct * 1.24}%`,
                      transform: `translate(-50%, -50%) rotate(${pose.tiltDeg}deg)`,
                    }}
                    className="absolute"
                  >
                    <GlassesSvg id={booth.glasses} className="h-auto w-full" />
                  </div>
                )}

                {booth.nose && (
                  <div
                    data-booth-prop="nose"
                    data-tilt={pose.tiltDeg}
                    style={{
                      left: px(pose.noseX),
                      top: py(pose.noseY),
                      width: `${fwPct * 0.34}%`,
                      transform: `translate(-50%, -50%) rotate(${pose.tiltDeg}deg)`,
                    }}
                    className="absolute"
                  >
                    <NoseSvg id={booth.nose} className="h-auto w-full" />
                  </div>
                )}

                {booth.earrings && (
                  <>
                    <div
                      data-booth-prop="earring-l"
                      data-tilt={pose.tiltDeg}
                      style={{
                        left: px(pose.leftEarX - pose.faceW * 0.02),
                        top: py(pose.earY + pose.faceH * 0.14),
                        width: `${fwPct * 0.22}%`,
                        transform: `translate(-50%, -10%) rotate(${pose.tiltDeg * 0.4}deg)`,
                      }}
                      className="absolute"
                    >
                      <EarringSvg id={booth.earrings} className="h-auto w-full drop-shadow" />
                    </div>
                    <div
                      data-booth-prop="earring-r"
                      data-tilt={pose.tiltDeg}
                      style={{
                        left: px(pose.rightEarX + pose.faceW * 0.02),
                        top: py(pose.earY + pose.faceH * 0.14),
                        width: `${fwPct * 0.22}%`,
                        transform: `translate(-50%, -10%) rotate(${pose.tiltDeg * 0.4}deg)`,
                      }}
                      className="absolute"
                    >
                      <EarringSvg id={booth.earrings} className="h-auto w-full drop-shadow" />
                    </div>
                  </>
                )}

                {booth.cheek && (
                  <>
                    <div
                      data-booth-prop="cheek-l"
                      data-tilt={pose.tiltDeg}
                      style={{
                        left: px(pose.cheekLeftX),
                        top: py(pose.cheekY),
                        width: `${fwPct * 0.26}%`,
                        transform: `translate(-50%, -50%) rotate(${pose.tiltDeg}deg)`,
                      }}
                      className="absolute"
                    >
                      <CheekSvg id={booth.cheek} className="h-auto w-full" />
                    </div>
                    <div
                      data-booth-prop="cheek-r"
                      data-tilt={pose.tiltDeg}
                      style={{
                        left: px(pose.cheekRightX),
                        top: py(pose.cheekY),
                        width: `${fwPct * 0.26}%`,
                        transform: `translate(-50%, -50%) rotate(${pose.tiltDeg}deg)`,
                      }}
                      className="absolute"
                    >
                      <CheekSvg id={booth.cheek} className="h-auto w-full" />
                    </div>
                  </>
                )}

                {booth.friend && (
                  <div
                    data-booth-prop="friend"
                    style={{ right: "8%", bottom: "0%", width: "22%" }}
                    className="absolute drop-shadow-2xl"
                  >
                    <FriendSvg id={booth.friend} className="block h-auto w-full" />
                  </div>
                )}

                {booth.frame !== "none" && (
                  <div
                    data-booth-prop="frame"
                    className="pointer-events-none absolute inset-0"
                  >
                    <FrameOverlaySvg id={booth.frame} className="block h-full w-full" />
                  </div>
                )}
              </div>

              {/* Tracking Engine Badge */}
              {mode === "camera" && (
                <div className="pointer-events-none absolute left-3 top-3 z-30 rounded-full bg-black/55 px-2.5 py-1 text-[0.6rem] text-aurora backdrop-blur">
                  {pose.engine === "mediapipe" ? "Face tracking: HD" : "Face tracking: active"}
                </div>
              )}

              {countdown !== null && (
                <div className="absolute inset-0 z-40 grid place-items-center bg-glacier/50 text-8xl font-bold text-brass">
                  {countdown}
                </div>
              )}
              {snapshotPreviewUrl && (
                <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-2 bg-[#061326]/90 p-2 backdrop-blur-sm sm:gap-4 sm:p-5">
                  <img
                    src={snapshotPreviewUrl}
                    alt="Captured photo preview"
                    className="min-h-0 max-h-[58%] max-w-[88%] rounded border border-snow/15 object-contain shadow-2xl sm:max-h-[72%] sm:max-w-[84%]"
                  />
                  <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
                    <button
                      type="button"
                      onClick={handleRetake}
                      className="caps inline-flex min-h-[30px] items-center gap-1 rounded border border-snow/45 bg-midnight/75 px-2.5 text-[0.46rem] text-snow transition-colors hover:border-brass hover:text-brass sm:min-h-[40px] sm:gap-2 sm:px-5 sm:text-[0.58rem]"
                    >
                      Retake
                      <RotateCcw className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSnapshot}
                      className="caps inline-flex min-h-[30px] items-center gap-1 rounded bg-snow px-3 text-[0.46rem] font-semibold text-glacier shadow-lg transition-colors hover:bg-frost sm:min-h-[40px] sm:gap-2 sm:px-6 sm:text-[0.58rem]"
                    >
                      Download
                      <Download className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShareSnapshot()}
                      className="caps inline-flex min-h-[30px] items-center gap-1 rounded border border-snow/45 bg-midnight/75 px-2.5 text-[0.46rem] text-snow transition-colors hover:border-brass hover:text-brass sm:min-h-[40px] sm:gap-2 sm:px-5 sm:text-[0.58rem]"
                    >
                      Share
                      <Share2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveSnapshot}
                      className={`caps inline-flex min-h-[30px] items-center gap-1 rounded border px-2.5 text-[0.46rem] transition-colors sm:min-h-[40px] sm:gap-2 sm:px-5 sm:text-[0.58rem] ${
                        snapshotSaved
                          ? "border-brass/75 bg-brass/25 text-brass"
                          : "border-snow/45 bg-midnight/75 text-snow hover:border-brass hover:text-brass"
                      }`}
                    >
                      {snapshotSaved ? "Saved" : "Save"}
                      {snapshotSaved ? <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <Save className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
                    </button>
                  </div>
                </div>
              )}
              {flash && <div className="pointer-events-none absolute inset-0 z-50 bg-white/90" />}
            </div>

            {/* Action Icon Bar beneath Camera matching screenshots */}
            <div
              className={`mt-4 flex flex-wrap items-center justify-center gap-2.5 transition-opacity sm:mt-5 sm:gap-5 ${
                snapshotPreviewUrl ? "pointer-events-none opacity-45" : ""
              }`}
            >
              <button
                type="button"
                onClick={handleSurprise}
                className="group flex flex-col items-center gap-1"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full border border-aurora/35 bg-midnight/85 text-snow transition-transform group-hover:-translate-y-0.5 group-hover:border-brass">
                  <Dices className="h-4 w-4" />
                </span>
                <span className="caps text-[0.48rem] text-frost/80">Surprise</span>
              </button>

              <button
                type="button"
                onClick={() => setBooth(EMPTY_STATE)}
                className="group flex flex-col items-center gap-1"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full border border-aurora/35 bg-midnight/85 text-snow transition-transform group-hover:-translate-y-0.5 group-hover:border-brass">
                  <Eraser className="h-4 w-4" />
                </span>
                <span className="caps text-[0.48rem] text-frost/80">Clear all</span>
              </button>

              <button
                type="button"
                onClick={() => setAdjustOpen((v) => !v)}
                className="group flex flex-col items-center gap-1"
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-full border transition-transform group-hover:-translate-y-0.5 ${
                    adjustOpen
                      ? "border-brass bg-brass text-glacier"
                      : "border-aurora/35 bg-midnight/85 text-snow group-hover:border-brass"
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </span>
                <span className="caps text-[0.48rem] text-frost/80">Adjust</span>
              </button>

              <button
                type="button"
                onClick={() => setStripMode((v) => !v)}
                className="group flex flex-col items-center gap-1"
              >
                <span
                  className={`grid h-11 w-11 place-items-center rounded-full border transition-transform group-hover:-translate-y-0.5 ${
                    stripMode
                      ? "border-brass bg-brass text-glacier"
                      : "border-aurora/35 bg-midnight/85 text-snow group-hover:border-brass"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </span>
                <span className="caps text-[0.48rem] text-frost/80">Photo strip</span>
              </button>

              {/* Main Camera Shutter */}
              <button
                type="button"
                onClick={() => void captureComposite()}
                aria-label="Take and save photo"
                className="grid h-16 w-16 place-items-center rounded-full border-4 border-snow bg-[#be123c] text-white shadow-xl transition-transform hover:scale-105 active:scale-95"
              >
                <Camera className="h-7 w-7" />
              </button>

              <button
                type="button"
                onClick={triggerCountdownSnap}
                className="group flex flex-col items-center gap-1"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full border border-aurora/35 bg-midnight/85 text-snow transition-transform group-hover:-translate-y-0.5 group-hover:border-brass">
                  <Timer className="h-4 w-4" />
                </span>
                <span className="caps text-[0.48rem] text-frost/80">3 2 1</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setMode("intro");
                }}
                className="group flex flex-col items-center gap-1"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full border border-aurora/35 bg-midnight/85 text-snow transition-transform group-hover:-translate-y-0.5 group-hover:border-brass">
                  <CameraOff className="h-4 w-4" />
                </span>
                <span className="caps text-[0.48rem] text-frost/80">Camera off</span>
              </button>

              <label className="group flex cursor-pointer flex-col items-center gap-1">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-aurora/35 bg-midnight/85 text-snow transition-transform group-hover:-translate-y-0.5 group-hover:border-brass">
                  <ImagePlus className="h-4 w-4" />
                </span>
                <span className="caps text-[0.48rem] text-frost/80">Photo</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>

            {/* Fine-tune Sliders (when Adjust toggled) */}
            {adjustOpen && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-5 rounded-xl border border-aurora/25 bg-midnight/90 px-5 py-3 text-xs">
                <label className="flex items-center gap-2">
                  <span className="text-aurora">Size</span>
                  <input
                    type="range"
                    min="0.6"
                    max="1.6"
                    step="0.05"
                    value={adjustScale}
                    onChange={(e) => setAdjustScale(Number(e.target.value))}
                    className="w-24 accent-brass"
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-aurora">Left/Right</span>
                  <input
                    type="range"
                    min="-0.2"
                    max="0.2"
                    step="0.01"
                    value={adjustX}
                    onChange={(e) => setAdjustX(Number(e.target.value))}
                    className="w-24 accent-brass"
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-aurora">Up/Down</span>
                  <input
                    type="range"
                    min="-0.2"
                    max="0.2"
                    step="0.01"
                    value={adjustY}
                    onChange={(e) => setAdjustY(Number(e.target.value))}
                    className="w-24 accent-brass"
                  />
                </label>
              </div>
            )}
          </section>

          {/* Right Frosted Ice 12-Tab Customizer Panel */}
          <div className="flex flex-col gap-5">
            <section className="rounded-xl bg-[#e6f0f9] p-4 text-[#0a1d36] shadow-2xl sm:p-5">
              {/* Tab Pills */}
              <div className="flex flex-wrap gap-1 border-b border-[#0c4a6e]/15 pb-3">
                {BOOTH_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`caps rounded-full px-2.5 py-1.5 text-[0.48rem] transition-colors ${
                      tab === t.id
                        ? "bg-[#0369a1] text-white shadow"
                        : "text-[#0a1d36]/70 hover:bg-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="mt-4">{renderTabGrid()}</div>
            </section>

            <ChallengePanel challenges={pbChallenges} completedIds={completedChallenges} />

            <p className="font-display text-center text-xs italic text-frost/60">
              Nothing from your camera is recorded or uploaded. Photos only leave this device if you save, download or share them.
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
