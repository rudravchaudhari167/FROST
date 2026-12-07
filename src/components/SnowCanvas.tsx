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

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let rafId = 0;
    let visible = true;
    let lastTime = performance.now();

    const makeFlake = (randomY = true): Flake => {
      const weight = Math.random();
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -8,
        r: 0.7 + weight * 2.4,
        speed: 16 + weight * 48,
        drift: (Math.random() - 0.5) * 16,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.4 + Math.random() * 1.1,
        alpha: 0.25 + weight * 0.65,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(
        Math.round(((width * height) / 9500) * density * (reducedMotion ? 0.25 : 1)),
        260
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
        f.x += (f.drift + Math.sin(f.wobble) * 12) * dt;
        if (f.y > height + 6) Object.assign(f, makeFlake(false));
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color}, ${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      cancelAnimationFrame(rafId);
      if (paused || reducedMotion || !visible || document.hidden) {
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
