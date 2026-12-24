export interface FacePose {
  cx: number; // 0..1 mirrored screen X
  cy: number; // 0..1 screen Y
  faceW: number; // 0..1 normalized width
  faceH: number; // 0..1 normalized height
  tiltDeg: number; // degrees head roll
  foreheadY: number;
  eyeX: number;
  eyeY: number;
  noseX: number;
  noseY: number;
  mouthY: number;
  chinY: number;
  leftEarX: number;
  rightEarX: number;
  earY: number;
  cheekLeftX: number;
  cheekRightX: number;
  cheekY: number;
  engine: "mediapipe" | "local" | "default";
}

export const DEFAULT_FACE_POSE: FacePose = {
  cx: 0.5,
  cy: 0.44,
  faceW: 0.22,
  faceH: 0.36,
  tiltDeg: 0,
  foreheadY: 0.26,
  eyeX: 0.5,
  eyeY: 0.4,
  noseX: 0.5,
  noseY: 0.47,
  mouthY: 0.53,
  chinY: 0.62,
  leftEarX: 0.39,
  rightEarX: 0.61,
  earY: 0.43,
  cheekLeftX: 0.43,
  cheekRightX: 0.57,
  cheekY: 0.48,
  engine: "default",
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothPose(prev: FacePose, next: FacePose, alpha = 0.28): FacePose {
  return {
    cx: lerp(prev.cx, next.cx, alpha),
    cy: lerp(prev.cy, next.cy, alpha),
    faceW: lerp(prev.faceW, next.faceW, alpha),
    faceH: lerp(prev.faceH, next.faceH, alpha),
    tiltDeg: lerp(prev.tiltDeg, next.tiltDeg, alpha),
    foreheadY: lerp(prev.foreheadY, next.foreheadY, alpha),
    eyeX: lerp(prev.eyeX, next.eyeX, alpha),
    eyeY: lerp(prev.eyeY, next.eyeY, alpha),
    noseX: lerp(prev.noseX, next.noseX, alpha),
    noseY: lerp(prev.noseY, next.noseY, alpha),
    mouthY: lerp(prev.mouthY, next.mouthY, alpha),
    chinY: lerp(prev.chinY, next.chinY, alpha),
    leftEarX: lerp(prev.leftEarX, next.leftEarX, alpha),
    rightEarX: lerp(prev.rightEarX, next.rightEarX, alpha),
    earY: lerp(prev.earY, next.earY, alpha),
    cheekLeftX: lerp(prev.cheekLeftX, next.cheekLeftX, alpha),
    cheekRightX: lerp(prev.cheekRightX, next.cheekRightX, alpha),
    cheekY: lerp(prev.cheekY, next.cheekY, alpha),
    engine: next.engine,
  };
}

interface Landmark {
  x: number;
  y: number;
  z?: number;
}

interface MediaPipeLandmarker {
  detectForVideo(video: HTMLVideoElement, timestampMs: number): { faceLandmarks?: Landmark[][] };
  close(): void;
}

/**
 * Maps a normalized coordinate (0..1) from raw video pixels to the displayed
 * object-cover stage viewport so props match exact visible pixels even when
 * webcam aspect ratio (e.g. 16:9 / 4:3) differs from stage aspect ratio (16:10).
 */
export function makeCoverMapper(
  videoW: number,
  videoH: number,
  stageW: number,
  stageH: number
): { mx: (nx: number) => number; my: (ny: number) => number; scaleX: number; scaleY: number } {
  if (!videoW || !videoH || !stageW || !stageH) {
    return { mx: (nx) => 1 - nx, my: (ny) => ny, scaleX: 1, scaleY: 1 };
  }
  const srcRatio = videoW / videoH;
  const dstRatio = stageW / stageH;
  let cropW = 1;
  let cropH = 1;
  let offX = 0;
  let offY = 0;
  if (srcRatio > dstRatio) {
    cropW = dstRatio / srcRatio;
    offX = (1 - cropW) / 2;
  } else {
    cropH = srcRatio / dstRatio;
    offY = (1 - cropH) / 2;
  }
  return {
    mx: (nx: number) => (1 - nx - offX) / cropW,
    my: (ny: number) => (ny - offY) / cropH,
    scaleX: 1 / cropW,
    scaleY: 1 / cropH,
  };
}

export function landmarksToPose(
  lm: Landmark[],
  videoW = 1280,
  videoH = 720,
  stageW = 1280,
  stageH = 800
): FacePose {
  const mapper = makeCoverMapper(videoW, videoH, stageW, stageH);
  const mx = (i: number) => mapper.mx(lm[i].x);
  const my = (i: number) => mapper.my(lm[i].y);

  const topX = mx(10);
  const topY = my(10);
  const chinX = mx(152);
  const chinY = my(152);
  const lEarX = mx(234);
  const lEarY = my(234);
  const rEarX = mx(454);
  const rEarY = my(454);

  const lEyeX = (mx(33) + mx(133)) / 2;
  const lEyeY = (my(33) + my(133)) / 2;
  const rEyeX = (mx(362) + mx(263)) / 2;
  const rEyeY = (my(362) + my(263)) / 2;

  const minEarX = Math.min(lEarX, rEarX);
  const maxEarX = Math.max(lEarX, rEarX);
  const eyeLeftX = Math.min(lEyeX, rEyeX);
  const eyeLeftY = lEyeX < rEyeX ? lEyeY : rEyeY;
  const eyeRightX = Math.max(lEyeX, rEyeX);
  const eyeRightY = lEyeX < rEyeX ? rEyeY : lEyeY;

  // Correct tilt angle for viewport aspect ratio
  const aspect = stageW && stageH ? stageW / stageH : 1.6;
  const tiltDeg = (Math.atan2(eyeRightY - eyeLeftY, (eyeRightX - eyeLeftX) * aspect) * 180) / Math.PI;
  const faceW = Math.max(0.08, Math.min(0.7, maxEarX - minEarX));
  const faceH = Math.max(0.14, Math.min(0.9, Math.abs(chinY - topY)));
  // True center of the visible face oval (slightly above landmark midpoint to account for hair/brow)
  const cx = (lEarX + rEarX + topX + chinX) / 4;
  const cy = (topY + chinY) / 2 - faceH * 0.02;

  return {
    cx,
    cy,
    faceW,
    faceH,
    tiltDeg: Math.max(-35, Math.min(35, tiltDeg)),
    foreheadY: topY,
    eyeX: (lEyeX + rEyeX) / 2,
    eyeY: (lEyeY + rEyeY) / 2,
    noseX: mx(1),
    noseY: my(1),
    mouthY: my(13),
    chinY,
    leftEarX: minEarX,
    rightEarX: maxEarX,
    earY: (lEarY + rEarY) / 2,
    cheekLeftX: Math.min(mx(50), mx(280)),
    cheekRightX: Math.max(mx(50), mx(280)),
    cheekY: (my(50) + my(280)) / 2,
    engine: "mediapipe",
  };
}

let cachedPromise: Promise<MediaPipeLandmarker | null> | null = null;

export function loadMediaPipeFaceLandmarker(): Promise<MediaPipeLandmarker | null> {
  if (cachedPromise) return cachedPromise;
  cachedPromise = (async () => {
    try {
      const cdnUrl = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs";
      // Runtime CDN dynamic import intentionally bypasses Vite bundler
      const mod = (await import(/* @vite-ignore */ cdnUrl)) as {
        FilesetResolver: {
          forVisionTasks(base: string): Promise<unknown>;
        };
        FaceLandmarker: {
          createFromOptions(
            fileset: unknown,
            opts: Record<string, unknown>
          ): Promise<MediaPipeLandmarker>;
        };
      };
      const vision = await mod.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm"
      );
      return await mod.FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "GPU",
        },
        outputFaceBlendshapes: false,
        runningMode: "VIDEO",
        numFaces: 1,
      });
    } catch {
      return null;
    }
  })();
  return cachedPromise;
}

/**
 * Lightweight local skin-tone face centroid fallback so props still follow
 * movement offline or while MediaPipe loads.
 */
export function estimateFacePoseLocal(
  video: HTMLVideoElement,
  scratchCanvas: HTMLCanvasElement
): FacePose | null {
  if (!video.videoWidth || !video.videoHeight) return null;
  const sw = 96;
  const sh = 60;
  if (scratchCanvas.width !== sw) scratchCanvas.width = sw;
  if (scratchCanvas.height !== sh) scratchCanvas.height = sh;
  const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  // Mirror draw so coordinates match mirrored display
  ctx.save();
  ctx.translate(sw, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, sw, sh);
  ctx.restore();

  const img = ctx.getImageData(0, 0, sw, sh).data;
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  let minX = sw;
  let maxX = 0;
  let minY = sh;
  let maxY = 0;

  for (let y = 4; y < sh - 6; y++) {
    for (let x = 8; x < sw - 8; x++) {
      const i = (y * sw + x) * 4;
      const r = img[i];
      const g = img[i + 1];
      const b = img[i + 2];
      // Simple YCbCr skin-tone heuristic
      const cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
      if (r > 60 && g > 40 && b > 20 && cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173) {
        sumX += x;
        sumY += y;
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (count < 45) return null;
  const cx = sumX / count / sw;
  const cy = sumY / count / sh;
  const rawW = (maxX - minX) / sw;
  const rawH = (maxY - minY) / sh;
  const faceW = Math.max(0.14, Math.min(0.42, rawW * 0.72));
  const faceH = Math.max(0.22, Math.min(0.58, Math.max(rawH * 0.78, faceW * 1.4)));

  return {
    cx,
    cy,
    faceW,
    faceH,
    tiltDeg: 0,
    foreheadY: Math.max(0.08, cy - faceH * 0.48),
    eyeX: cx,
    eyeY: cy - faceH * 0.12,
    noseX: cx,
    noseY: cy + faceH * 0.05,
    mouthY: cy + faceH * 0.22,
    chinY: Math.min(0.95, cy + faceH * 0.52),
    leftEarX: Math.max(0.05, cx - faceW * 0.52),
    rightEarX: Math.min(0.95, cx + faceW * 0.52),
    earY: cy - faceH * 0.02,
    cheekLeftX: cx - faceW * 0.3,
    cheekRightX: cx + faceW * 0.3,
    cheekY: cy + faceH * 0.06,
    engine: "local",
  };
}
