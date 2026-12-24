"use client";

import { useEffect, useRef } from "react";

export interface SnowfallBackgroundProps {
  /** Adapts snowflake crystal & dot tones for light or dark pages */
  theme?: "light" | "dark";
  /** Enables cursor breeze, click burst, and hold-to-swirl vortex */
  interactive?: boolean;
  /** Softens flakes near the horizontal center so centered copy stays extra legible */
  fadeCenter?: boolean;
  /** Use "fixed" for full-viewport backdrops (default) or "absolute" to stay scoped inside a parent section */
  position?: "fixed" | "absolute";
  /** Extra classes for positioning/layering (defaults to fixed full-screen) */
  className?: string;
}

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number;
  baseOpacity: number;
  rotation: number;
  spin: number;
  flutterAmp: number;
  flutterFreq: number;
  flutterPhase: number;
  isCrystal: boolean;
  isWarm?: boolean;
  transient?: boolean;
};

const makeSnowflakeSvg = (stroke: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`;

const makeDotCanvas = (rgb: string) => {
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const cCtx = c.getContext("2d");
  if (cCtx) {
    const grad = cCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, `rgba(${rgb}, 0.95)`);
    grad.addColorStop(0.55, `rgba(${rgb}, 0.45)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 32, 32);
  }
  return c;
};

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const isInteractiveTarget = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("button, a, input, textarea, select, [data-interactive-ui]"),
  );
};

export function SnowfallBackground({
  theme = "light",
  interactive = true,
  fadeCenter = false,
  position = "fixed",
  className = "",
}: SnowfallBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  const fadeCenterRef = useRef(fadeCenter);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    fadeCenterRef.current = fadeCenter;
  }, [fadeCenter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const getTargetCount = () => {
      if (isMobile) {
        return Math.min(24, Math.max(14, Math.floor((width * height) / 18000)));
      }
      return Math.min(85, Math.max(40, Math.floor((width * height) / 19000)));
    };

    const lightSprite = new Image();
    lightSprite.src = `data:image/svg+xml;utf8,${encodeURIComponent(
      makeSnowflakeSvg("#94a3b8"),
    )}`;

    const darkSprite = new Image();
    darkSprite.src = `data:image/svg+xml;utf8,${encodeURIComponent(
      makeSnowflakeSvg("#FFFBF4"),
    )}`;

    const lightDot = makeDotCanvas("148, 163, 184");
    const darkDot = makeDotCanvas("255, 251, 244");
    const warmDot = makeDotCanvas("253, 230, 138");

    const spawnFlake = (randomY = false): Particle => {
      const r = Math.random();
      const depth = r * r * 0.65 + Math.random() * 0.35;
      const isCrystal = Math.random() < (isMobile ? 0.14 : 0.18);
      const isWarm = !isCrystal && Math.random() < 0.24;
      const sizeScale = isMobile ? 0.78 : 1;
      const size = (isCrystal ? 9 + depth * 8 : 3.5 + depth * 5.5) * sizeScale;
      const speedScale = isMobile ? 0.68 : 1;
      const terminalVy = (18 + depth * 42) * speedScale;

      return {
        x: Math.random() * (width + 120) - 60,
        y: randomY ? Math.random() * height : -size - Math.random() * 80,
        vx: (Math.random() - 0.5) * (isMobile ? 6 : 10),
        vy: terminalVy * (0.85 + Math.random() * 0.3),
        size,
        depth,
        baseOpacity: isCrystal
          ? (0.24 + depth * 0.28) * (isMobile ? 0.85 : 1)
          : (0.26 + depth * 0.36) * (isMobile ? 0.85 : 1),
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * (0.45 + depth * 0.8),
        flutterAmp: (8 + Math.random() * 18) * (isMobile ? 0.55 : 1),
        flutterFreq: 0.5 + Math.random() * 0.9,
        flutterPhase: Math.random() * Math.PI * 2,
        isCrystal,
        isWarm,
      };
    };

    const flakes: Particle[] = [];

    const syncFlakeCount = () => {
      const target = getTargetCount();
      const persistentCount = flakes.filter((f) => !f.transient).length;

      if (persistentCount < target) {
        for (let i = 0; i < target - persistentCount; i++) {
          flakes.push(spawnFlake(true));
        }
      } else if (persistentCount > target) {
        let toRemove = persistentCount - target;
        for (let i = flakes.length - 1; i >= 0 && toRemove > 0; i--) {
          if (!flakes[i].transient) {
            flakes.splice(i, 1);
            toRemove--;
          }
        }
      }
    };

    const resize = () => {
      const parent = position === "absolute" ? canvas.parentElement : null;
      width = parent ? Math.max(1, parent.clientWidth) : window.innerWidth;
      height = parent ? Math.max(1, parent.clientHeight) : window.innerHeight;
      isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncFlakeCount();
    };
    resize();

    let resizeObserver: ResizeObserver | undefined;
    if (
      position === "absolute" &&
      canvas.parentElement &&
      typeof ResizeObserver !== "undefined"
    ) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas.parentElement);
    }

    const spawnBurst = (x: number, y: number, amount = 8) => {
      const maxFlakes = isMobile ? 85 : 200;
      const sizeScale = isMobile ? 0.82 : 1;

      for (let i = 0; i < amount; i++) {
        if (flakes.length > maxFlakes) break;
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 95;
        const depth = 0.35 + Math.random() * 0.65;
        const isCrystal = Math.random() < 0.35;

        flakes.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          size: (isCrystal ? 9 + depth * 7 : 3.5 + depth * 5) * sizeScale,
          depth,
          baseOpacity: 0.35 + depth * 0.34,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 2.5,
          flutterAmp: (10 + Math.random() * 16) * (isMobile ? 0.6 : 1),
          flutterFreq: 0.6 + Math.random() * 1,
          flutterPhase: Math.random() * Math.PI * 2,
          isCrystal,
          isWarm: Math.random() < 0.4,
          transient: true,
        });
      }
    };

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      down: false,
      downTime: 0,
    };

    const toCanvasCoords = (clientX: number, clientY: number) => {
      if (position !== "absolute") return { x: clientX, y: clientY };
      const rect = canvas.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = toCanvasCoords(e.clientX, e.clientY);
      pointer.vx = pointer.active ? x - pointer.x : 0;
      pointer.vy = pointer.active ? y - pointer.y : 0;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isInteractiveTarget(e.target)) return;
      const { x, y } = toCanvasCoords(e.clientX, e.clientY);
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      pointer.down = true;
      pointer.downTime = performance.now();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointer.down) return;
      const heldMs = performance.now() - pointer.downTime;
      pointer.down = false;

      if (heldMs < 240) {
        // Quick click / tap: crisp radial snow burst
        const { x, y } = toCanvasCoords(e.clientX, e.clientY);
        spawnBurst(x, y, isMobile ? 6 : 8);
      } else {
        // Release after hold: outward snow wave push
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160 && dist > 1) {
            const push = (1 - dist / 160) * 140;
            f.vx += (dx / dist) * push;
            f.vy += (dy / dist) * push;
          }
        }
      }

      if (e.pointerType === "touch") {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.down = false;
    };

    window.addEventListener("resize", resize);
    if (interactive && !prefersReducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerLeave);
      window.addEventListener("pointerleave", onPointerLeave);
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const isDark = themeRef.current === "dark";
      const shouldFadeCenter = fadeCenterRef.current;
      const activeSprite = isDark ? darkSprite : lightSprite;

      ctx.clearRect(0, 0, width, height);

      const windScale = isMobile ? 0.55 : 1;
      const windGust =
        (Math.sin(elapsed * 0.17) * 14 +
          Math.sin(elapsed * 0.41 + 1.4) * 8 +
          Math.sin(elapsed * 0.83 + 2.8) * 4 +
          6) *
        windScale;

      const centerHalfWidth = Math.min(310, width * 0.38);
      const centerX = width / 2;
      const speedScale = isMobile ? 0.68 : 1;

      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];

        if (!prefersReducedMotion) {
          const flutter =
            Math.sin(elapsed * f.flutterFreq + f.flutterPhase) * f.flutterAmp;
          const targetVx = (windGust + flutter) * (0.45 + f.depth * 0.7);

          f.vx += (targetVx - f.vx) * Math.min(1, dt * 1.9);

          if (interactive && pointer.active) {
            const dx = f.x - pointer.x;
            const dy = f.y - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (pointer.down) {
              // Hold to pull flakes into a swirling vortex
              const vortexRadius = 180;
              if (distSq < vortexRadius * vortexRadius && distSq > 4) {
                const dist = Math.sqrt(distSq);
                const strength =
                  (1 - dist / vortexRadius) * (0.6 + f.depth * 0.6);
                const tx = -dy / dist;
                const ty = dx / dist;
                f.vx += (tx * 280 - (dx / dist) * 120) * strength * dt;
                f.vy += (ty * 280 - (dy / dist) * 120) * strength * dt;
                f.spin += strength * 0.12;
              }
            } else {
              // Gentle air cushion deflection around moving cursor
              const radius = 100;
              if (distSq < radius * radius && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const force = (1 - dist / radius) * (0.5 + f.depth * 0.7);
                f.vx +=
                  (dx / dist) * force * 34 * dt + pointer.vx * force * 0.06;
                f.vy += (dy / dist) * force * 14 * dt;
              }
            }
          }

          const terminalVy = (18 + f.depth * 42) * speedScale;
          f.vy += (terminalVy - f.vy) * Math.min(1, dt * 1.6);

          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.rotation += (f.spin + f.vx * 0.006) * dt;

          if (f.y > height + f.size + 20) {
            if (f.transient) {
              flakes.splice(i, 1);
            } else {
              flakes[i] = spawnFlake(false);
            }
            continue;
          }

          if (f.x > width + f.size + 40) f.x = -f.size - 20;
          if (f.x < -f.size - 40) f.x = width + f.size + 20;
        }

        const edgeFactor = shouldFadeCenter
          ? smoothstep(
              centerHalfWidth * 0.55,
              centerHalfWidth * 1.3,
              Math.abs(f.x - centerX),
            )
          : 1;

        const twinkle =
          isDark && f.isWarm
            ? 0.65 + 0.35 * Math.sin(elapsed * 2.4 + f.flutterPhase)
            : 1;

        const opacity =
          (f.transient
            ? f.baseOpacity * (0.76 + edgeFactor * 0.24)
            : isMobile
              ? f.baseOpacity * (0.2 + edgeFactor * 0.55)
              : f.baseOpacity * (0.3 + edgeFactor * 0.7)) * twinkle;

        const renderSize = f.size * (0.8 + edgeFactor * 0.2);

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.translate(f.x, f.y);

        if (
          f.isCrystal &&
          activeSprite.complete &&
          activeSprite.naturalWidth > 0
        ) {
          ctx.rotate(f.rotation);
          ctx.drawImage(
            activeSprite,
            -renderSize / 2,
            -renderSize / 2,
            renderSize,
            renderSize,
          );
        } else {
          const dotImg = isDark ? (f.isWarm ? warmDot : darkDot) : lightDot;
          ctx.drawImage(
            dotImg,
            -renderSize / 2,
            -renderSize / 2,
            renderSize,
            renderSize,
          );
        }
        ctx.restore();
      }

      // Smoothly decay pointer velocity between moves
      pointer.vx *= 0.85;
      pointer.vy *= 0.85;

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (prefersReducedMotion) {
      const renderStatic = () => draw(performance.now());
      lightSprite.onload = renderStatic;
      darkSprite.onload = renderStatic;
      renderStatic();
    } else {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerLeave);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [interactive, position]);

  const defaultBgClass =
    theme === "dark" && !/\bbg-/.test(className) ? "bg-neutral-950" : "";

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${position === "absolute" ? "absolute" : "fixed"} inset-0 z-0 select-none ${defaultBgClass} ${className}`.trim()}
    />
  );
}
