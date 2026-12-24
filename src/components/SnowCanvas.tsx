import { useEffect, useRef } from "react";

interface SnowCanvasProps {
  density?: number;
  color?: string;
  paused?: boolean;
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  wobble: number;
  wobbleSpeed: number;
  alpha: number;
}

export function SnowCanvas({
  density = 0.8,
  color = "226, 242, 255",
  paused = false,
  className = "",
}: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionFactor = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.38 : 1;
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let rafId = 0;
    let visible = true;
    let lastTime = performance.now();

    const makeFlake = (randomY = true): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        r: 0.9 + depth * 2.5,
        speed: (18 + depth * 42) * motionFactor,
        drift: ((Math.random() - 0.5) * 14) * motionFactor,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: (0.45 + Math.random() * 0.95) * motionFactor,
        alpha: 0.3 + depth * 0.62,
      };
    };

    const resize = () => {
      const nextW = canvas.offsetWidth;
      const nextH = canvas.offsetHeight;
      if (Math.abs(nextW - width) < 3 && Math.abs(nextH - height) < 3 && flakes.length > 0) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = nextW;
      height = nextH;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(
        Math.round(((width * height) / 8500) * density * (motionFactor < 1 ? 0.5 : 1)),
        280
      );
      flakes = Array.from({ length: count }, () => makeFlake(true));
      drawStatic();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color}, ${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.wobble += f.wobbleSpeed * dt;
        f.y += f.speed * dt;
        f.x += (f.drift + Math.sin(f.wobble) * 14 * motionFactor) * dt;
        if (f.y > height + 8) Object.assign(f, makeFlake(false));
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color}, ${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      cancelAnimationFrame(rafId);
      if (paused || !visible || document.hidden) {
        drawStatic();
        return;
      }
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncLoop();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    resize();
    syncLoop();
    document.addEventListener("visibilitychange", syncLoop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, [density, color, paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
