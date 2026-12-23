"use client";

import { useEffect, useRef } from "react";

export interface PixelFadeBackgroundProps {
  /** Width/height of each micro-square in CSS px (3–8 recommended) */
  squareSize?: number;
  /** Clean background gap between squares in CSS px (1–3 recommended) */
  gap?: number;
  /** Corner radius in CSS px (0 = sharp 90° micro-squares) */
  radius?: number;
  /** Edge where the mosaic anchors and fades out from */
  fadeFrom?: "top" | "bottom" | "both";
  /** Fraction of viewport height the ambient fade covers (0.35–1) */
  fadeSpan?: number;
  /** Overall contrast multiplier (0.7 = quieter, 1 = balanced, 1.3 = crisper) */
  intensity?: number;
  /** Tile ink color (defaults to a soft, airy light-mode zinc) */
  color?: string;
  /** Toggle quiet ambient micro-shimmer (respects prefers-reduced-motion) */
  animate?: boolean;
  /** Number of subtle ambient shimmer tiles active at once */
  shimmerCount?: number;
  /** Use "absolute" inside a relative section (default) or "fixed" for viewport-locked backdrops */
  position?: "absolute" | "fixed";
  className?: string;
}

interface Cell {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  baseAlpha: number;
  fadeWeight: number;
}

interface ShimmerSlot {
  cellIdx: number;
  age: number;
  duration: number;
  peak: number;
}

const DEFAULT_COLOR = "#a1a1aa";

function hash2D(x: number, y: number, seed: number): number {
  let h =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(seed, 1442695041);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  if (r <= 0.5) {
    ctx.fillRect(x, y, w, h);
    return;
  }
  const cr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, cr);
  ctx.fill();
}

export function PixelFadeBackground({
  squareSize = 5,
  gap = 2,
  radius = 0,
  fadeFrom = "top",
  fadeSpan = 0.68,
  intensity = 1,
  color = DEFAULT_COLOR,
  animate = true,
  shimmerCount = 48,
  position = "absolute",
  className = "",
}: PixelFadeBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const visualRef = useRef({ intensity, color, animate });
  const syncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    visualRef.current = { intensity, color, animate };
    syncRef.current?.();
  }, [intensity, color, animate]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Single offscreen cache for the static light mosaic (1 GPU blit per frame)
    const baseCanvas = document.createElement("canvas");
    const baseCtx = baseCanvas.getContext("2d", { alpha: true });
    if (!baseCtx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let canvasW = 1;
    let canvasH = 1;

    const tileSize = Math.max(2, squareSize);
    const tileGap = Math.max(1, gap);
    const pitch = tileSize + tileGap;
    const clampedSpan = Math.max(0.35, Math.min(1, fadeSpan));
    const smallBoost = tileSize <= 6 ? 1.15 : tileSize <= 10 ? 1.08 : 1;

    let cells: Cell[] = [];
    let shimmerCandidates: number[] = [];
    let shimmers: ShimmerSlot[] = [];

    let lastIntensity = -1;
    let lastColor = "";
    let rafId = 0;
    let isHidden = document.hidden;
    let isOffscreen = false;
    let prevNow = performance.now();

    const pickCandidate = (used: Set<number>): number => {
      const len = shimmerCandidates.length;
      if (len === 0) return -1;
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = shimmerCandidates[Math.floor(Math.random() * len)];
        if (!used.has(candidate)) return candidate;
      }
      return shimmerCandidates[Math.floor(Math.random() * len)];
    };

    const paintBase = (mult: number, inkColor: string) => {
      baseCtx.setTransform(1, 0, 0, 1, 0, 0);
      baseCtx.clearRect(0, 0, canvasW, canvasH);
      baseCtx.fillStyle = inkColor;

      const rDev = radius * dpr;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const a = Math.min(0.34, c.baseAlpha * mult);
        if (a < 0.004) continue;
        baseCtx.globalAlpha = a;
        drawTile(baseCtx, c.dx, c.dy, c.dw, c.dh, rDev);
      }

      baseCtx.globalAlpha = 1;
      lastIntensity = mult;
      lastColor = inkColor;
    };

    const blitBase = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.globalAlpha = 1;
      ctx.drawImage(baseCanvas, 0, 0);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const {
        intensity: curIntensity,
        color: curColor,
        animate: curAnimate,
      } = visualRef.current;

      if (
        isHidden ||
        isOffscreen ||
        !curAnimate ||
        prefersReducedMotion ||
        shimmers.length === 0
      ) {
        return;
      }

      const dt = Math.min(0.032, Math.max(0.004, (now - prevNow) * 0.001));
      prevNow = now;

      const mult = Math.max(0.3, Math.min(1.8, curIntensity));
      if (Math.abs(mult - lastIntensity) > 0.001 || curColor !== lastColor) {
        paintBase(mult, curColor);
      }

      blitBase();

      const rDev = radius * dpr;
      const used = new Set<number>();
      for (let s = 0; s < shimmers.length; s++) {
        used.add(shimmers[s].cellIdx);
      }

      ctx.fillStyle = curColor;

      for (let s = 0; s < shimmers.length; s++) {
        const slot = shimmers[s];
        slot.age += dt;

        if (slot.age >= slot.duration) {
          used.delete(slot.cellIdx);
          const nextIdx = pickCandidate(used);
          if (nextIdx !== -1) {
            slot.cellIdx = nextIdx;
            used.add(nextIdx);
          }
          slot.age = 0;
          slot.duration = 2.6 + Math.random() * 2.6;
          slot.peak = (0.04 + Math.random() * 0.045) * smallBoost;
          continue;
        }

        const cell = cells[slot.cellIdx];
        if (!cell) continue;

        const progress = slot.age / slot.duration;
        const sh = Math.sin(progress * Math.PI) * slot.peak * cell.fadeWeight;
        const totalAlpha = Math.min(0.38, (cell.baseAlpha + sh) * mult);

        ctx.clearRect(cell.dx, cell.dy, cell.dw, cell.dh);
        if (totalAlpha > 0.004) {
          ctx.globalAlpha = totalAlpha;
          drawTile(ctx, cell.dx, cell.dy, cell.dw, cell.dh, rDev);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      const {
        intensity: curIntensity,
        color: curColor,
        animate: curAnimate,
      } = visualRef.current;
      const mult = Math.max(0.3, Math.min(1.8, curIntensity));

      if (Math.abs(mult - lastIntensity) > 0.001 || curColor !== lastColor) {
        paintBase(mult, curColor);
      }

      const shouldRun =
        curAnimate &&
        !prefersReducedMotion &&
        !isHidden &&
        !isOffscreen &&
        shimmers.length > 0;

      if (!shouldRun) {
        stopLoop();
        blitBase();
        return;
      }

      if (!rafId) {
        prevNow = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    syncRef.current = syncLoop;

    const rebuild = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width || window.innerWidth));
      height = Math.max(320, Math.round(rect.height || window.innerHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 4);

      canvasW = Math.max(1, Math.round(width * dpr));
      canvasH = Math.max(1, Math.round(height * dpr));

      canvas.width = canvasW;
      canvas.height = canvasH;
      baseCanvas.width = canvasW;
      baseCanvas.height = canvasH;

      const cols = Math.ceil(width / pitch) + 1;
      const rows = Math.ceil(height / pitch) + 1;

      const nextCells: Cell[] = [];
      const nextCandidates: number[] = [];
      const dw = Math.max(1, Math.round(tileSize * dpr));
      const dh = dw;

      for (let row = 0; row < rows; row++) {
        const y = row * pitch;
        const ny = (y + tileSize * 0.5) / height;

        let verticalMask = 0;
        if (fadeFrom === "top") {
          verticalMask = Math.max(0, 1 - ny / clampedSpan);
        } else if (fadeFrom === "bottom") {
          verticalMask = Math.max(0, 1 - (1 - ny) / clampedSpan);
        } else {
          const topM = Math.max(0, 1 - ny / (clampedSpan * 0.55));
          const botM = Math.max(0, 1 - (1 - ny) / (clampedSpan * 0.55));
          verticalMask = Math.max(topM, botM);
        }

        if (verticalMask <= 0 && fadeFrom !== "both") {
          const distPast =
            fadeFrom === "top" ? ny - clampedSpan : 1 - ny - clampedSpan;
          if (distPast > 0.14) continue;
        }

        const dy = Math.round(y * dpr);

        for (let col = 0; col < cols; col++) {
          const x = col * pitch;
          const hCell = hash2D(col, row, 17);
          const hDetail = hash2D(col, row, 91);
          const hCluster = hash2D(col >> 1, row >> 1, 43);

          const jitteredMask = Math.max(
            0,
            Math.min(1, verticalMask + (hCell - 0.52) * 0.18),
          );
          const fadeWeight = Math.pow(jitteredMask, 1.52);
          if (fadeWeight < 0.008) continue;

          // Calibrated for light zinc ink (#a1a1aa): airy, gentle texture on white
          let rawAlpha = 0;
          if (hCell > 0.91 || (hCluster > 0.84 && hDetail > 0.62)) {
            rawAlpha = (0.14 + hDetail * 0.085) * smallBoost;
          } else if (hCell > 0.64 || (hCluster > 0.65 && hDetail > 0.45)) {
            rawAlpha = (0.068 + hDetail * 0.05) * smallBoost;
          } else if (hCell > 0.2) {
            rawAlpha = (0.026 + hDetail * 0.026) * smallBoost;
          }

          const baseAlpha = rawAlpha * fadeWeight;
          if (baseAlpha < 0.004) continue;

          const idx = nextCells.length;
          nextCells.push({
            dx: Math.round(x * dpr),
            dy,
            dw,
            dh,
            baseAlpha,
            fadeWeight,
          });

          if (fadeWeight > 0.15) nextCandidates.push(idx);
        }
      }

      cells = nextCells;
      shimmerCandidates = nextCandidates;

      const slotCount = Math.min(
        Math.max(0, shimmerCount),
        shimmerCandidates.length,
      );
      const used = new Set<number>();

      shimmers = Array.from({ length: slotCount }, (_, s) => {
        const idx = pickCandidate(used);
        used.add(idx);
        return {
          cellIdx: idx,
          age: Math.random() * 3.8,
          duration: 2.6 + Math.random() * 2.6,
          peak: (0.04 + (s % 3) * 0.018) * smallBoost,
        };
      });

      const { intensity: curIntensity, color: curColor } = visualRef.current;
      paintBase(Math.max(0.3, Math.min(1.8, curIntensity)), curColor);
      blitBase();
      syncLoop();
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      syncLoop();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      syncLoop();
    };

    let removeDprListener: (() => void) | null = null;
    const watchDpr = () => {
      removeDprListener?.();
      const mq = window.matchMedia(
        `(resolution: ${window.devicePixelRatio}dppx)`,
      );
      const onDprChange = () => {
        rebuild();
        watchDpr();
      };
      mq.addEventListener("change", onDprChange);
      removeDprListener = () => mq.removeEventListener("change", onDprChange);
    };

    rebuild();
    watchDpr();

    const resizeObserver = new ResizeObserver(rebuild);
    resizeObserver.observe(container);

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isOffscreen = !entry.isIntersecting;
          syncLoop();
        },
        { threshold: 0 },
      );
      intersectionObserver.observe(container);
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      syncRef.current = null;
      stopLoop();
      removeDprListener?.();
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [squareSize, gap, radius, fadeFrom, fadeSpan, shimmerCount]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none ${position === "fixed" ? "fixed inset-0" : "absolute inset-x-0 top-0 h-screen"} z-0 overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
