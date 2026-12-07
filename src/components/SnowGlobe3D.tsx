import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useAnimationControls } from "framer-motion";
import type { SnowGlobeConfig } from "../lib/storage";
import { frostAudio } from "../lib/audio";

export const DEFAULT_HERO_GLOBE: SnowGlobeConfig = {
  id: "hero-frost",
  title: "Frost Atelier",
  plaque: "FROST · 2026",
  shape: "round",
  base: "brass",
  sky: "midnight",
  particle: "snow",
  weather: "gentle",
  lighting: "warm",
  terrain: "hills",
  tune: "silent",
  items: [
    { id: "h1", kind: "cabin", x: -0.15, y: 0, scale: 1 },
    { id: "h2", kind: "pine", x: 0.55, y: 0, scale: 1.05 },
    { id: "h3", kind: "pine", x: -0.62, y: 0, scale: 0.85 },
    { id: "h4", kind: "snowman", x: 0.28, y: 0, scale: 0.95 },
    { id: "h5", kind: "lamp", x: 0.08, y: 0, scale: 0.9 },
  ],
  createdAt: "",
  updatedAt: "",
};

const SKY_COLORS: Record<SnowGlobeConfig["sky"], { top: number; bottom: number; fog: number }> = {
  midnight: { top: 0x061428, bottom: 0x164e63, fog: 0x0b253e },
  aurora: { top: 0x06202a, bottom: 0x0d9488, fog: 0x0b3b44 },
  sunset: { top: 0x1f1135, bottom: 0xc2410c, fog: 0x4c1d3d },
  daytime: { top: 0x38bdf8, bottom: 0xe0f2fe, fog: 0xbae6fd },
  rose: { top: 0x3b0764, bottom: 0xf472b6, fog: 0x701a75 },
};

const BASE_COLORS: Record<SnowGlobeConfig["base"], { main: number; trim: number; rough: number; metal: number }> = {
  walnut: { main: 0x3e2416, trim: 0xe8b86d, rough: 0.55, metal: 0.25 },
  velvet: { main: 0x881337, trim: 0xfde68a, rough: 0.85, metal: 0.1 },
  marble: { main: 0xe2e8f0, trim: 0x94a3b8, rough: 0.28, metal: 0.15 },
  brass: { main: 0x1e293b, trim: 0xe8b86d, rough: 0.25, metal: 0.82 },
  ice: { main: 0x164e63, trim: 0x7dd3fc, rough: 0.18, metal: 0.5 },
};

const PARTICLE_COLORS: Record<SnowGlobeConfig["particle"], number> = {
  snow: 0xf8fbff,
  glitter: 0xbae6fd,
  gold: 0xfde68a,
  stars: 0xfef08a,
  confetti: 0xfb7185,
};

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class GlobeErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function SnowGlobeSvgFallback({
  config = DEFAULT_HERO_GLOBE,
  onShake,
  showBadge = false,
}: {
  config?: SnowGlobeConfig;
  onShake?: () => void;
  showBadge?: boolean;
}) {
  const [shakeCount, setShakeCount] = useState(0);
  const controls = useAnimationControls();

  const flakes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        x: 42 + ((i * 37) % 156),
        y: 30 + ((i * 53) % 140),
        r: 0.9 + (i % 3) * 0.7,
        dur: 3.5 + (i % 5),
      })),
    [shakeCount]
  );

  const handleShake = async () => {
    setShakeCount((c) => c + 1);
    frostAudio.playTone("shake");
    onShake?.();
    await controls.start({
      rotate: [0, -9, 8, -6, 4, 0],
      x: [0, -7, 7, -5, 3, 0],
      transition: { duration: 0.75, ease: "easeInOut" },
    });
  };

  return (
    <button
      type="button"
      onClick={handleShake}
      aria-label="Interactive winter snow globe. Tap to shake."
      className="group relative mx-auto block cursor-pointer"
    >
      <motion.svg
        animate={controls}
        viewBox="0 0 240 270"
        className="h-[250px] w-auto drop-shadow-[0_26px_36px_rgba(0,0,0,0.55)] sm:h-[290px]"
        style={{ originY: 0.85 }}
      >
        <defs>
          <radialGradient id="frostGlass" cx="36%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#060e1a" stopOpacity="0.55" />
          </radialGradient>
          <linearGradient id="frostSky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#061428" />
            <stop offset="100%" stopColor="#164e63" />
          </linearGradient>
          <linearGradient id="frostBase" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#e8b86d" />
            <stop offset="0.35" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090f1a" />
          </linearGradient>
          <clipPath id="frostGlobeClip">
            <circle cx="120" cy="115" r="98" />
          </clipPath>
        </defs>
        <g clipPath="url(#frostGlobeClip)">
          <rect x="0" y="0" width="240" height="240" fill="url(#frostSky)" />
          <circle cx="164" cy="58" r="11" fill="#fef3c7" opacity="0.9" />
          <ellipse cx="120" cy="202" rx="120" ry="44" fill="#f0f9ff" />
          {/* Nordic Cabin */}
          <polygon points="82,146 110,114 138,146" fill="#0f3d2e" />
          <rect x="88" y="145" width="44" height="30" fill="#7c2d12" />
          <polyline
            points="79,146 110,111 141,146"
            fill="none"
            stroke="#f8fbff"
            strokeWidth="5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <rect x="96" y="152" width="10" height="11" fill="#fbbf24" className="animate-frost-flicker" />
          <rect x="115" y="154" width="10" height="21" rx="5" fill="#1e293b" />
          {/* Pine */}
          <polygon points="164,106 146,144 182,144" fill="#154e3a" />
          <polygon points="164,124 142,164 186,164" fill="#0f3d2e" />
          <rect x="161" y="164" width="6" height="9" fill="#451a03" />
          {/* Snowman */}
          <circle cx="62" cy="168" r="11" fill="#ffffff" />
          <circle cx="62" cy="151" r="8" fill="#ffffff" />
          <path d="M55 156 q7 4 14 0" stroke="#be123c" strokeWidth="3" fill="none" />
          <rect x="56" y="137" width="12" height="7" fill="#0f172a" />
          <rect x="53" y="143" width="18" height="2.5" fill="#0f172a" />
          {flakes.map((f, idx) => (
            <motion.circle
              key={`${shakeCount}-${idx}`}
              r={f.r}
              fill="#f8fbff"
              initial={{ cx: f.x, cy: f.y, opacity: 0.9 }}
              animate={{ cy: [f.y, 212], cx: [f.x, f.x + ((idx % 2 === 0 ? 1 : -1) * 14)] }}
              transition={{ duration: f.dur, repeat: Infinity, ease: "linear" }}
            />
          ))}
        </g>
        <circle cx="120" cy="115" r="98" fill="url(#frostGlass)" />
        <circle cx="120" cy="115" r="98" fill="none" stroke="#bae6fd" strokeOpacity="0.5" strokeWidth="2" />
        <path
          d="M62 60 a80 80 0 0 1 50 -30"
          stroke="#ffffff"
          strokeOpacity="0.68"
          strokeWidth="4.5"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M44 200 h152 l16 50 h-184z" fill="url(#frostBase)" />
        <rect x="36" y="247" width="168" height="14" rx="5" fill="#060e1a" />
        <rect x="78" y="217" width="84" height="20" rx="3" fill="#e8b86d" />
        <text
          x="120"
          y="231"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="9.5"
          fontWeight="700"
          fill="#060e1a"
          letterSpacing="1.2"
        >
          {config.plaque.slice(0, 14)}
        </text>
      </motion.svg>
      {showBadge && (
        <span className="absolute -right-2 top-4 rotate-6 bg-[#fffbf7] px-3 pb-1 pt-0.5 font-script text-2xl leading-none text-[#7d0a00] shadow-md transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-110">
          shake me!
        </span>
      )}
    </button>
  );
}

function buildCabinMesh(x: number, scale: number, warmLight: number) {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x6b3a24, roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f3d2e, roughness: 0.7 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.5 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: warmLight,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.36), wallMat);
  body.position.y = 0.14;
  group.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.28, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.41;
  group.add(roof);

  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 4), snowMat);
  snowCap.rotation.y = Math.PI / 4;
  snowCap.position.y = 0.44;
  group.add(snowCap);

  const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.02), winMat);
  win1.position.set(-0.09, 0.15, 0.185);
  const win2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.02), winMat);
  win2.position.set(0.09, 0.15, 0.185);
  group.add(win1, win2);

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.18, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.8 })
  );
  chimney.position.set(0.12, 0.45, -0.05);
  group.add(chimney);

  group.position.set(x, -0.32, (Math.sin(x * 7) * 0.18));
  group.scale.setScalar(scale);
  return group;
}

function buildPineMesh(x: number, scale: number) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.04, 0.14, 8),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
  );
  trunk.position.y = 0.07;
  group.add(trunk);

  const greenMat = new THREE.MeshStandardMaterial({ color: 0x114b37, roughness: 0.75 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.5 });

  [0, 1, 2].forEach((tier) => {
    const r = 0.2 - tier * 0.045;
    const h = 0.22 - tier * 0.02;
    const y = 0.2 + tier * 0.13;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), greenMat);
    cone.position.y = y;
    group.add(cone);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.45, 8), snowMat);
    tip.position.y = y + h * 0.28;
    group.add(tip);
  });

  group.position.set(x, -0.32, Math.cos(x * 5) * 0.25);
  group.scale.setScalar(scale);
  return group;
}

function buildSnowmanMesh(x: number, scale: number) {
  const group = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.7 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });

  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), snowMat);
  b1.position.y = 0.1;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), snowMat);
  b2.position.y = 0.25;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), snowMat);
  b3.position.y = 0.36;

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.31;

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.015, 12), hatMat);
  brim.position.y = 0.41;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 12), hatMat);
  crown.position.y = 0.45;

  group.add(b1, b2, b3, scarf, brim, crown);
  group.position.set(x, -0.32, 0.28);
  group.scale.setScalar(scale);
  return group;
}

function buildLampMesh(x: number, scale: number) {
  const group = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 });
  const bulb = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.8,
  });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.42, 8), iron);
  post.position.y = 0.21;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), bulb);
  head.position.y = 0.44;
  group.add(post, head);
  group.position.set(x, -0.32, 0.34);
  group.scale.setScalar(scale);
  return group;
}

function buildGiftMesh(x: number, scale: number) {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.12, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.4 })
  );
  box.position.y = 0.06;
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.125, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xe8b86d, metalness: 0.5, roughness: 0.25 })
  );
  ribbon.position.y = 0.06;
  group.add(box, ribbon);
  group.position.set(x, -0.32, 0.32);
  group.scale.setScalar(scale);
  return group;
}

function ThreeSnowGlobe({
  config,
  shakeSignal,
  onShake,
}: {
  config: SnowGlobeConfig;
  shakeSignal?: number;
  onShake?: () => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const ctlRef = useRef({
    rotY: 0.4,
    targetY: 0.4,
    rotX: 0.1,
    targetX: 0.1,
    dragging: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
    shakeBoost: 0,
  });

  useEffect(() => {
    if (shakeSignal && shakeSignal > 0) {
      ctlRef.current.shakeBoost = 1.6;
    }
  }, [shakeSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    camera.position.set(0, 0.22, 4.15);

    // Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, config.lighting === "cool" ? 1.15 : 0.9);
    scene.add(ambient);

    const warmColor = config.lighting === "aurora" ? 0x2dd4bf : config.lighting === "golden" ? 0xfbbf24 : 0xffedd5;
    const keyLight = new THREE.DirectionalLight(warmColor, 1.5);
    keyLight.position.set(2.5, 3.2, 2.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.4, 8);
    rimLight.position.set(-2.2, 1.4, -1.5);
    scene.add(rimLight);

    const globeRoot = new THREE.Group();
    scene.add(globeRoot);

    const skyConf = SKY_COLORS[config.sky];
    const baseConf = BASE_COLORS[config.base];

    // Inner sky backdrop sphere
    const innerSky = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 32),
      new THREE.MeshBasicMaterial({
        color: skyConf.top,
        side: THREE.BackSide,
      })
    );
    innerSky.position.y = 0.18;
    globeRoot.add(innerSky);

    // Snow floor inside globe
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 0.62, 0.22, 36),
      new THREE.MeshStandardMaterial({ color: 0xf0f7ff, roughness: 0.65 })
    );
    floor.position.y = -0.43;
    globeRoot.add(floor);

    // Add winter miniatures inside globe
    const sceneGroup = new THREE.Group();
    sceneGroup.position.y = 0.12;
    globeRoot.add(sceneGroup);

    const warmGlow = config.lighting === "cool" ? 0x38bdf8 : 0xf59e0b;
    config.items.forEach((item, idx) => {
      const clampedX = Math.max(-0.62, Math.min(0.62, item.x));
      let mesh: THREE.Object3D;
      if (item.kind === "cabin" || item.kind === "church") {
        mesh = buildCabinMesh(clampedX, item.scale, warmGlow);
      } else if (item.kind === "snowman") {
        mesh = buildSnowmanMesh(clampedX, item.scale);
      } else if (item.kind === "lamp") {
        mesh = buildLampMesh(clampedX, item.scale);
      } else if (item.kind === "gift") {
        mesh = buildGiftMesh(clampedX, item.scale);
      } else {
        mesh = buildPineMesh(clampedX, item.scale);
      }
      if (item.y !== 0) mesh.position.z = Math.max(-0.45, Math.min(0.45, item.y));
      mesh.rotation.y = (idx * 0.4) % 0.8;
      sceneGroup.add(mesh);
    });

    // Outer Crystal Glass Dome
    const shapeScaleY = config.shape === "oval" ? 1.15 : config.shape === "vintage" ? 1.08 : 1;
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.05,
      reflectivity: 0.9,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    });
    const glassSphere = new THREE.Mesh(new THREE.SphereGeometry(1.02, 42, 42), glassMat);
    glassSphere.scale.y = shapeScaleY;
    glassSphere.position.y = 0.18;
    globeRoot.add(glassSphere);

    // Subtle glass rim highlight ring
    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.045, 16, 48),
      new THREE.MeshStandardMaterial({
        color: baseConf.trim,
        metalness: 0.75,
        roughness: 0.22,
      })
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = -0.54;
    globeRoot.add(trimRing);

    // Pedestal Base
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 1.02, 0.46, 40),
      new THREE.MeshStandardMaterial({
        color: baseConf.main,
        metalness: baseConf.metal,
        roughness: baseConf.rough,
      })
    );
    pedestal.position.y = -0.78;
    globeRoot.add(pedestal);

    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(1.04, 1.08, 0.08, 40),
      new THREE.MeshStandardMaterial({
        color: baseConf.trim,
        metalness: 0.65,
        roughness: 0.3,
      })
    );
    foot.position.y = -1.02;
    globeRoot.add(foot);

    // Engraved Plaque
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.16, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xe8b86d, metalness: 0.7, roughness: 0.28 })
    );
    plaque.position.set(0, -0.78, 0.93);
    globeRoot.add(plaque);

    // 3D Swirling Snow Particles inside dome
    const particleCount = config.weather === "blizzard" ? 600 : 380;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    const seedParticle = (idx: number, randomY: boolean) => {
      const angle = Math.random() * Math.PI * 2;
      const rad = Math.random() * 0.84;
      positions[idx * 3] = Math.cos(angle) * rad;
      positions[idx * 3 + 1] = randomY ? -0.3 + Math.random() * 1.25 : 0.92;
      positions[idx * 3 + 2] = Math.sin(angle) * rad;
      velocities[idx * 3] = (Math.random() - 0.5) * 0.15;
      velocities[idx * 3 + 1] = -(0.18 + Math.random() * 0.25);
      velocities[idx * 3 + 2] = (Math.random() - 0.5) * 0.15;
    };

    for (let i = 0; i < particleCount; i++) seedParticle(i, true);

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const flakeCanvas = document.createElement("canvas");
    flakeCanvas.width = 32;
    flakeCanvas.height = 32;
    const fctx = flakeCanvas.getContext("2d");
    if (fctx) {
      const grad = fctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(255,255,255,0.85)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      fctx.fillStyle = grad;
      fctx.fillRect(0, 0, 32, 32);
    }
    const flakeTex = new THREE.CanvasTexture(flakeCanvas);

    const particleMat = new THREE.PointsMaterial({
      color: PARTICLE_COLORS[config.particle],
      map: flakeTex,
      size: config.particle === "glitter" ? 0.048 : 0.056,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    globeRoot.add(particles);

    // ResizeObserver
    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const ctl = ctlRef.current;

      if (!ctl.dragging && !reducedMotion) {
        ctl.targetY += dt * 0.14;
      }
      ctl.rotY += (ctl.targetY - ctl.rotY) * 0.08;
      ctl.rotX += (ctl.targetX - ctl.rotX) * 0.08;

      if (ctl.shakeBoost > 0.01) {
        ctl.shakeBoost *= 0.96;
        globeRoot.rotation.z = Math.sin(now * 0.035) * 0.09 * ctl.shakeBoost;
      } else {
        ctl.shakeBoost = 0;
        globeRoot.rotation.z *= 0.85;
      }

      globeRoot.rotation.y = ctl.rotY;
      globeRoot.rotation.x = ctl.rotX;

      if (!reducedMotion) {
        const pos = particleGeo.attributes.position as THREE.BufferAttribute;
        const speedMult = (config.weather === "blizzard" ? 1.8 : 1) + ctl.shakeBoost * 2.4;
        for (let i = 0; i < particleCount; i++) {
          let px = pos.getX(i);
          let py = pos.getY(i);
          let pz = pos.getZ(i);

          if (ctl.shakeBoost > 0.2) {
            const swirl = ctl.shakeBoost * dt * 2.2;
            const nx = px * Math.cos(swirl) - pz * Math.sin(swirl);
            const nz = px * Math.sin(swirl) + pz * Math.cos(swirl);
            px = nx;
            pz = nz;
            py += (Math.random() - 0.35) * dt * ctl.shakeBoost * 1.4;
          } else {
            px += velocities[i * 3] * dt * speedMult;
            py += velocities[i * 3 + 1] * dt * speedMult;
            pz += velocities[i * 3 + 2] * dt * speedMult;
          }

          const distSq = px * px + (py - 0.18) * (py - 0.18) + pz * pz;
          if (py < -0.34 || distSq > 0.88) {
            seedParticle(i, ctl.shakeBoost > 0.2);
            px = positions[i * 3];
            py = positions[i * 3 + 1];
            pz = positions[i * 3 + 2];
          }
          pos.setXYZ(i, px, py, pz);
        }
        pos.needsUpdate = true;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      flakeTex.dispose();
      glassMat.dispose();
    };
  }, [config]);

  const triggerShake = () => {
    ctlRef.current.shakeBoost = 1.65;
    frostAudio.playTone("shake");
    onShake?.();
  };

  return (
    <div
      ref={mountRef}
      role="button"
      tabIndex={0}
      aria-label="Interactive 3D winter snow globe. Drag to turn it, press Enter or click to shake it."
      className="h-full w-full cursor-grab select-none outline-none [touch-action:pan-y] active:cursor-grabbing"
      onPointerDown={(e) => {
        const ctl = ctlRef.current;
        ctl.dragging = true;
        ctl.lastX = e.clientX;
        ctl.lastY = e.clientY;
        ctl.moved = 0;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        const ctl = ctlRef.current;
        if (!ctl.dragging) return;
        const dx = e.clientX - ctl.lastX;
        const dy = e.clientY - ctl.lastY;
        ctl.targetY += dx * 0.01;
        ctl.targetX = Math.max(-0.26, Math.min(0.42, ctl.targetX + dy * 0.005));
        ctl.moved += Math.abs(dx) + Math.abs(dy);
        ctl.lastX = e.clientX;
        ctl.lastY = e.clientY;
      }}
      onPointerUp={() => {
        const ctl = ctlRef.current;
        if (ctl.dragging && ctl.moved < 7) {
          triggerShake();
        }
        ctl.dragging = false;
      }}
      onPointerCancel={() => {
        ctlRef.current.dragging = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          ctlRef.current.targetY -= 0.45;
          e.preventDefault();
        } else if (e.key === "ArrowRight") {
          ctlRef.current.targetY += 0.45;
          e.preventDefault();
        } else if (e.key === "Enter" || e.key === " ") {
          triggerShake();
          e.preventDefault();
        }
      }}
    />
  );
}

export function SnowGlobe3D({
  config = DEFAULT_HERO_GLOBE,
  shakeSignal,
  onShake,
  className = "",
}: {
  config?: SnowGlobeConfig;
  shakeSignal?: number;
  onShake?: () => void;
  className?: string;
}) {
  const [webglOk] = useState(() => hasWebGL());

  if (!webglOk) {
    return (
      <div className={`grid place-items-center ${className}`}>
        <SnowGlobeSvgFallback config={config} onShake={onShake} />
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <GlobeErrorBoundary
        fallback={
          <div className="grid h-full place-items-center">
            <SnowGlobeSvgFallback config={config} onShake={onShake} />
          </div>
        }
      >
        <ThreeSnowGlobe config={config} shakeSignal={shakeSignal} onShake={onShake} />
      </GlobeErrorBoundary>
    </div>
  );
}
