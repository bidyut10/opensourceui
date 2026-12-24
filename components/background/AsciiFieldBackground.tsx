"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { useMotionValue, useSpring } from "motion/react";

export type AsciiFieldTheme = "dark" | "light" | "auto";
export type AsciiFieldAccent =
  "blue" | "cyan" | "violet" | "emerald" | "amber" | "neutral";

export interface AsciiFieldBackgroundProps extends Omit<
  ComponentPropsWithoutRef<"canvas">,
  "children"
> {
  /** Color mode: obsidian dark, soft paper light, or auto-detect from `.dark` / system preference */
  theme?: AsciiFieldTheme;
  /** Enable or disable the interactive cursor wake without changing base styling */
  enableHover?: boolean;
  /** Enable or disable ambient fold drift (still respects `prefers-reduced-motion`) */
  animate?: boolean;
  /** Column pitch in CSS pixels (9–11 reproduces the dense reference columns) */
  cellSize?: number;
  /** Organic reach of the spring-driven wake along folds in CSS pixels */
  hoverReach?: number;
  /** Softens contrast behind centered foreground content without erasing the pattern */
  quietCenter?: boolean;
  /** Strength of the center softening when `quietCenter` is enabled (0 = none, 1 = full clear) */
  quietCenterStrength?: number;
  /** Fine-tune overall ink strength (0.6 = ultra-subtle, 1 = balanced, 1.4 = bolder) */
  opacity?: number;
  /** Ambient motion speed multiplier (0.5 = slower, 1 = default, 2 = faster) */
  speed?: number;
  /** Custom darkest-to-brightest ASCII character progression */
  glyphs?: readonly string[];
  /** Accent color palette for the interactive hover wake */
  accentColor?: AsciiFieldAccent;
  /** Canvas positioning strategy (`fixed` for viewport background, `absolute` for section-scoped) */
  position?: "fixed" | "absolute";
  /** Optional frame rate cap for battery efficiency on high-refresh displays */
  fpsCap?: number;
  /** Maximum device pixel ratio for canvas backing store */
  maxDpr?: number;
  /** Automatically pause rendering when scrolled outside the viewport */
  pauseOffscreen?: boolean;
}

const DEFAULT_GLYPHS = ["#", "S", "%", "?", "0", "u", "i"] as const;
const AMBIENT_LEVELS = 10;
const ACCENT_LEVELS = 8;

type RgbTriplet = readonly [number, number, number];

interface AccentStopSpec {
  readonly low: RgbTriplet;
  readonly mid: RgbTriplet;
  readonly high: RgbTriplet;
  readonly peak: RgbTriplet;
  readonly glow: RgbTriplet;
}

const ACCENT_PRESETS: Record<
  AsciiFieldAccent,
  { dark: AccentStopSpec; light: AccentStopSpec }
> = {
  blue: {
    dark: {
      low: [59, 130, 246],
      mid: [96, 165, 250],
      high: [147, 197, 253],
      peak: [219, 234, 254],
      glow: [56, 189, 248],
    },
    light: {
      low: [96, 165, 250],
      mid: [37, 99, 235],
      high: [29, 78, 216],
      peak: [3, 105, 161],
      glow: [59, 130, 246],
    },
  },
  cyan: {
    dark: {
      low: [6, 182, 212],
      mid: [34, 211, 238],
      high: [103, 232, 249],
      peak: [207, 250, 254],
      glow: [34, 211, 238],
    },
    light: {
      low: [34, 211, 238],
      mid: [8, 145, 178],
      high: [14, 116, 144],
      peak: [21, 94, 117],
      glow: [6, 182, 212],
    },
  },
  violet: {
    dark: {
      low: [139, 92, 246],
      mid: [167, 139, 250],
      high: [196, 181, 253],
      peak: [237, 233, 254],
      glow: [167, 139, 250],
    },
    light: {
      low: [167, 139, 250],
      mid: [124, 58, 237],
      high: [109, 40, 217],
      peak: [91, 33, 182],
      glow: [139, 92, 246],
    },
  },
  emerald: {
    dark: {
      low: [16, 185, 129],
      mid: [52, 211, 153],
      high: [110, 231, 183],
      peak: [209, 250, 229],
      glow: [52, 211, 153],
    },
    light: {
      low: [52, 211, 153],
      mid: [5, 150, 105],
      high: [4, 120, 87],
      peak: [6, 95, 70],
      glow: [16, 185, 129],
    },
  },
  amber: {
    dark: {
      low: [245, 158, 11],
      mid: [251, 191, 36],
      high: [252, 211, 77],
      peak: [254, 243, 199],
      glow: [251, 191, 36],
    },
    light: {
      low: [251, 191, 36],
      mid: [217, 119, 6],
      high: [180, 83, 9],
      peak: [146, 64, 14],
      glow: [245, 158, 11],
    },
  },
  neutral: {
    dark: {
      low: [161, 161, 170],
      mid: [212, 212, 216],
      high: [228, 228, 231],
      peak: [244, 244, 245],
      glow: [212, 212, 216],
    },
    light: {
      low: [113, 113, 122],
      mid: [63, 63, 70],
      high: [39, 39, 42],
      peak: [24, 24, 27],
      glow: [82, 82, 91],
    },
  },
};

// Deterministic 2D permutation table (zero per-frame allocations)
const PERM = new Uint8Array(512);
(() => {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let seed = 7331;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
})();

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function noise2D(x: number, y: number): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const aa = PERM[PERM[xi] + yi] / 255;
  const ba = PERM[PERM[xi + 1] + yi] / 255;
  const ab = PERM[PERM[xi] + yi + 1] / 255;
  const bb = PERM[PERM[xi + 1] + yi + 1] / 255;

  return aa + u * (ba - aa) + v * (ab + u * (bb - ab) - (aa + u * (ba - aa)));
}

function fbm2(x: number, y: number): number {
  return noise2D(x, y) * 0.65 + noise2D(x * 2.04 + 17.3, y * 2.04 - 9.2) * 0.35;
}

function mixRgb(a: RgbTriplet, b: RgbTriplet, t: number): RgbTriplet {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function sampleAccentRgb(spec: AccentStopSpec, t: number): RgbTriplet {
  if (t <= 0.33) return mixRgb(spec.low, spec.mid, t / 0.33);
  if (t <= 0.72) return mixRgb(spec.mid, spec.high, (t - 0.33) / 0.39);
  return mixRgb(spec.high, spec.peak, (t - 0.72) / 0.28);
}

function detectDocumentTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  const root = document.documentElement;
  const dataTheme = root.getAttribute("data-theme");
  if (dataTheme === "dark") return "dark";
  if (dataTheme === "light") return "light";
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  tileW: number;
  tileH: number;
  pad: number;
  dpr: number;
  glyphCount: number;
}

/**
 * Pre-renders every glyph x tone tier (subtle ambient + refined interactive accent) once.
 * Calibrated so foreground copy and UI cards remain clearly readable in both themes.
 */
function buildGlyphAtlas(
  theme: "dark" | "light",
  glyphs: readonly string[],
  accentColor: AsciiFieldAccent,
  cellW: number,
  cellH: number,
  opacityScale: number,
  dpr: number,
): GlyphAtlas {
  const safeGlyphs = glyphs.length > 0 ? glyphs : DEFAULT_GLYPHS;
  const pad = 6;
  const tileW = cellW + pad * 2;
  const tileH = cellH + pad * 2;
  const totalRows = AMBIENT_LEVELS + ACCENT_LEVELS;

  const atlas = document.createElement("canvas");
  atlas.width = Math.ceil(safeGlyphs.length * tileW * dpr);
  atlas.height = Math.ceil(totalRows * tileH * dpr);

  const actx = atlas.getContext("2d");
  if (!actx) {
    return {
      canvas: atlas,
      tileW,
      tileH,
      pad,
      dpr,
      glyphCount: safeGlyphs.length,
    };
  }

  actx.setTransform(dpr, 0, 0, dpr, 0, 0);
  actx.textAlign = "center";
  actx.textBaseline = "middle";
  const fontSize = Math.max(9, Math.round(cellH * 1.14));
  actx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;

  const isDark = theme === "dark";
  const scale = clamp(opacityScale, 0, 2);

  // Subtle chiaroscuro tonal curves: sculpted depth without competing with foreground content
  const darkAlphas = [
    0.025, 0.042, 0.062, 0.088, 0.118, 0.152, 0.19, 0.23, 0.27, 0.31,
  ];
  const lightAlphas = [
    0.02, 0.034, 0.052, 0.072, 0.096, 0.122, 0.152, 0.184, 0.218, 0.25,
  ];

  for (let row = 0; row < AMBIENT_LEVELS; row++) {
    const alpha = clamp(
      (isDark ? darkAlphas[row] : lightAlphas[row]) * scale,
      0,
      0.75,
    );
    actx.shadowBlur = 0;
    actx.fillStyle = isDark
      ? `rgba(214, 220, 230, ${alpha.toFixed(3)})`
      : `rgba(24, 24, 28, ${alpha.toFixed(3)})`;

    for (let col = 0; col < safeGlyphs.length; col++) {
      const cx = col * tileW + pad + cellW * 0.5;
      const cy = row * tileH + pad + cellH * 0.5;
      actx.fillText(safeGlyphs[col], cx, cy);
    }
  }

  // Refined hover accent ramp: distinct and silky without blinding over UI text
  const accentSpec = (ACCENT_PRESETS[accentColor] ?? ACCENT_PRESETS.blue)[
    isDark ? "dark" : "light"
  ];
  const accentScale = clamp(0.45 + 0.55 * scale, 0, 1.35);

  const darkAccentAlphas = [0.16, 0.23, 0.31, 0.39, 0.47, 0.55, 0.62, 0.68];
  const lightAccentAlphas = [0.14, 0.21, 0.28, 0.35, 0.42, 0.49, 0.56, 0.62];
  const darkBlurs = [0, 0, 0.8, 1.4, 2.0, 2.5, 3.0, 3.4];
  const lightBlurs = [0, 0, 0.6, 1.0, 1.4, 1.8, 2.2, 2.6];
  const darkGlowAlphas = [0, 0, 0.16, 0.22, 0.28, 0.34, 0.4, 0.46];
  const lightGlowAlphas = [0, 0, 0.1, 0.14, 0.18, 0.22, 0.26, 0.3];

  for (let b = 0; b < ACCENT_LEVELS; b++) {
    const row = AMBIENT_LEVELS + b;
    const t = b / (ACCENT_LEVELS - 1);
    const [r, g, bl] = sampleAccentRgb(accentSpec, t);
    const [gr, gg, gb] = accentSpec.glow;

    const alpha = clamp(
      (isDark ? darkAccentAlphas[b] : lightAccentAlphas[b]) * accentScale,
      0,
      0.9,
    );
    const glowAlpha = clamp(
      (isDark ? darkGlowAlphas[b] : lightGlowAlphas[b]) * accentScale,
      0,
      0.6,
    );
    const blur = isDark ? darkBlurs[b] : lightBlurs[b];

    const fillColor = `rgba(${r}, ${g}, ${bl}, ${alpha.toFixed(3)})`;
    const glowColor = `rgba(${gr}, ${gg}, ${gb}, ${glowAlpha.toFixed(3)})`;

    for (let col = 0; col < safeGlyphs.length; col++) {
      const cx = col * tileW + pad + cellW * 0.5;
      const cy = row * tileH + pad + cellH * 0.5;

      if (blur > 0 && glowAlpha > 0) {
        actx.shadowColor = glowColor;
        actx.shadowBlur = blur;
        actx.fillStyle = fillColor;
        actx.fillText(safeGlyphs[col], cx, cy);
      }

      // Overdraw razor-sharp foreground glyph with zero blur
      actx.shadowBlur = 0;
      actx.fillStyle = fillColor;
      actx.fillText(safeGlyphs[col], cx, cy);
    }
  }

  return {
    canvas: atlas,
    tileW,
    tileH,
    pad,
    dpr,
    glyphCount: safeGlyphs.length,
  };
}

interface RuntimeConfig {
  resolvedTheme: "dark" | "light";
  enableHover: boolean;
  animate: boolean;
  cellSize: number;
  hoverReach: number;
  quietCenter: boolean;
  quietCenterStrength: number;
  opacity: number;
  speed: number;
  glyphs: readonly string[];
  accentColor: AsciiFieldAccent;
  fpsCap: number;
  maxDpr: number;
  pauseOffscreen: boolean;
}

export const AsciiFieldBackground = forwardRef<
  HTMLCanvasElement,
  AsciiFieldBackgroundProps
>(function AsciiFieldBackground(
  {
    theme = "dark",
    enableHover = true,
    animate = true,
    cellSize = 10,
    hoverReach = 148,
    quietCenter = true,
    quietCenterStrength = 0.62,
    opacity = 1,
    speed = 1,
    glyphs = DEFAULT_GLYPHS,
    accentColor = "blue",
    position = "absolute",
    fpsCap = 60,
    maxDpr = 2,
    pauseOffscreen = true,
    className = "",
    style,
    ...rest
  },
  forwardedRef,
) {
  const internalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const setCanvasRef = useCallback(
    (node: HTMLCanvasElement | null) => {
      internalCanvasRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  const [autoTheme, setAutoTheme] = useState<"dark" | "light">(() =>
    theme === "auto" ? detectDocumentTheme() : theme,
  );

  useEffect(() => {
    if (theme !== "auto") return;

    const syncTheme = () => setAutoTheme(detectDocumentTheme());
    syncTheme();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", syncTheme);

    const mutationObserver = new MutationObserver(syncTheme);
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => {
      mediaQuery.removeEventListener("change", syncTheme);
      mutationObserver.disconnect();
    };
  }, [theme]);

  const resolvedTheme: "dark" | "light" = theme === "auto" ? autoTheme : theme;

  const safeCellSize = clamp(Math.round(cellSize), 6, 32);
  const safeHoverReach = clamp(hoverReach, 24, 600);
  const safeQuietStrength = clamp(quietCenterStrength, 0, 1);
  const safeOpacity = clamp(opacity, 0, 2);
  const safeSpeed = clamp(speed, 0, 5);
  const safeFpsCap = clamp(fpsCap, 15, 120);
  const safeMaxDpr = clamp(maxDpr, 1, 3);
  const glyphsKey = glyphs.join("\u0000");

  // Motion springs for smooth, subtly bouncy pointer tracking (zero React re-renders)
  const rawX = useMotionValue(-9999);
  const rawY = useMotionValue(-9999);
  const rawActive = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 175, damping: 16, mass: 0.55 });
  const springY = useSpring(rawY, { stiffness: 175, damping: 16, mass: 0.55 });
  const springActive = useSpring(rawActive, {
    stiffness: 140,
    damping: 19,
    mass: 0.6,
  });

  const configRef = useRef<RuntimeConfig>({
    resolvedTheme,
    enableHover,
    animate,
    cellSize: safeCellSize,
    hoverReach: safeHoverReach,
    quietCenter,
    quietCenterStrength: safeQuietStrength,
    opacity: safeOpacity,
    speed: safeSpeed,
    glyphs,
    accentColor,
    fpsCap: safeFpsCap,
    maxDpr: safeMaxDpr,
    pauseOffscreen,
  });

  const controlsRef = useRef<{
    wake: () => void;
    markAtlasDirty: () => void;
    markGridDirty: () => void;
    markRectDirty: () => void;
  }>({
    wake: () => {},
    markAtlasDirty: () => {},
    markGridDirty: () => {},
    markRectDirty: () => {},
  });

  // Sync live config without resetting canvas buffers or animation phase
  useEffect(() => {
    const prev = configRef.current;
    const gridChanged =
      prev.cellSize !== safeCellSize || prev.maxDpr !== safeMaxDpr;
    const atlasChanged =
      gridChanged ||
      prev.resolvedTheme !== resolvedTheme ||
      prev.opacity !== safeOpacity ||
      prev.accentColor !== accentColor ||
      prev.glyphs.join("\u0000") !== glyphsKey;

    configRef.current = {
      resolvedTheme,
      enableHover,
      animate,
      cellSize: safeCellSize,
      hoverReach: safeHoverReach,
      quietCenter,
      quietCenterStrength: safeQuietStrength,
      opacity: safeOpacity,
      speed: safeSpeed,
      glyphs,
      accentColor,
      fpsCap: safeFpsCap,
      maxDpr: safeMaxDpr,
      pauseOffscreen,
    };

    if (!enableHover) {
      rawActive.set(0);
    }

    if (gridChanged) {
      controlsRef.current.markGridDirty();
    } else if (atlasChanged) {
      controlsRef.current.markAtlasDirty();
    }

    controlsRef.current.markRectDirty();
    controlsRef.current.wake();
  }, [
    resolvedTheme,
    enableHover,
    animate,
    safeCellSize,
    safeHoverReach,
    quietCenter,
    safeQuietStrength,
    safeOpacity,
    safeSpeed,
    glyphs,
    glyphsKey,
    accentColor,
    position,
    safeFpsCap,
    safeMaxDpr,
    pauseOffscreen,
    rawActive,
  ]);

  // Persistent WebGL-style 2D canvas engine (mounts once, zero prop-change flicker)
  useEffect(() => {
    const canvas = internalCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let cellW = 10;
    let cellH = 9;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let rafId = 0;
    let isRunning = false;
    let isHidden = document.hidden;
    let isOffscreen = false;
    let hasEntered = false;
    let gridDirty = true;
    let atlasDirty = true;
    let rectDirty = true;
    let cachedRect = canvas.getBoundingClientRect();

    let atlas: GlyphAtlas | null = null;
    let heightBuf = new Float32Array(0);
    let maskBuf = new Float32Array(0);
    let heatBuf = new Float32Array(0);
    let heatVelBuf = new Float32Array(0);
    let cellHash = new Float32Array(0);

    let elapsedTime = 0;
    let prevNow = performance.now();
    let lastRenderTime = 0;

    // Directional 3D key light angled upper-left for dramatic sculptural folds
    const lx = -0.52;
    const ly = -0.44;
    const lz = 0.73;

    const rebuildAtlas = () => {
      const cfg = configRef.current;
      atlas = buildGlyphAtlas(
        cfg.resolvedTheme,
        cfg.glyphs,
        cfg.accentColor,
        cellW,
        cellH,
        cfg.opacity,
        dpr,
      );
      atlasDirty = false;
    };

    const resize = () => {
      const cfg = configRef.current;
      cachedRect = canvas.getBoundingClientRect();
      rectDirty = false;

      width = Math.max(1, cachedRect.width || window.innerWidth);
      height = Math.max(1, cachedRect.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, cfg.maxDpr);

      cellW = Math.max(6, Math.round(cfg.cellSize));
      cellH = Math.max(6, Math.round(cfg.cellSize * 0.88));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellW) + 2;
      rows = Math.ceil(height / cellH) + 2;
      const total = cols * rows;

      heightBuf = new Float32Array(total);
      maskBuf = new Float32Array(total);
      heatBuf = new Float32Array(total);
      heatVelBuf = new Float32Array(total);
      cellHash = new Float32Array(total);

      for (let i = 0; i < total; i++) {
        const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        cellHash[i] = s - Math.floor(s);
      }

      gridDirty = false;
      rebuildAtlas();
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isRunning = false;
    };

    const draw = (now: number) => {
      rafId = 0;
      const cfg = configRef.current;

      if (isHidden || (cfg.pauseOffscreen && isOffscreen)) {
        isRunning = false;
        return;
      }

      const minFrameMs = cfg.fpsCap < 120 ? 1000 / cfg.fpsCap : 0;
      if (
        minFrameMs > 0 &&
        lastRenderTime > 0 &&
        now - lastRenderTime < minFrameMs - 0.5
      ) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      lastRenderTime = now;

      if (gridDirty) {
        resize();
      } else if (atlasDirty) {
        rebuildAtlas();
      }

      if (!atlas) {
        isRunning = false;
        return;
      }

      const dt = clamp((now - prevNow) * 0.001, 0.004, 0.025);
      prevNow = now;

      const isAnimated = cfg.animate && !prefersReducedMotion;
      if (isAnimated) {
        elapsedTime += dt * cfg.speed;
      }
      const t = elapsedTime;

      const px = springX.get();
      const py = springY.get();
      const vx = springX.getVelocity();
      const vy = springY.getVelocity();
      const presence = cfg.enableHover ? springActive.get() : 0;

      const speed = Math.hypot(vx, vy);
      const speedNorm = Math.min(1, speed / 950);
      const ux = speed > 12 ? vx / speed : 1;
      const uy = speed > 12 ? vy / speed : 0;

      const dynamicReach = cfg.hoverReach * (1 + speedNorm * 0.22);
      const maxReach = dynamicReach * 1.65;

      const invW = 1 / width;
      const invH = 1 / height;
      const aspect = Math.min(width / height, 1.8);
      const quietFloor = 1 - cfg.quietCenterStrength;

      // Pass 1: Sculpted 3D heightfield & asymmetric chiaroscuro silhouette
      for (let r = 0; r < rows; r++) {
        const y = (r - 1) * cellH;
        const ny = y * invH;
        const rowOffset = r * cols;

        for (let c = 0; c < cols; c++) {
          const x = (c - 1) * cellW;
          const nx = x * invW;
          const idx = rowOffset + c;

          const sx = nx * 2.15 * aspect;
          const sy = ny * 2.15;

          const wx = fbm2(sx + t * 0.042, sy - t * 0.036) - 0.5;
          const wy = fbm2(sx - t * 0.034 + 5.1, sy + t * 0.04 + 2.4) - 0.5;
          const base = fbm2(sx + wx * 1.85, sy + wy * 1.85);

          const fold = 1 - Math.abs(base * 2 - 1);
          const relief = base * 0.52 + fold * fold * 0.48;
          heightBuf[idx] = relief;

          // Clean void upper-left, sweeping sculpted folds across the canvas
          const diag = nx * 0.78 + ny * 0.58;
          const silhouetteNoise = fbm2(
            sx * 0.65 - t * 0.02 + 8.3,
            sy * 0.65 + t * 0.018 + 1.9,
          );
          const combined = diag * 0.64 + silhouetteNoise * 0.52 + relief * 0.24;

          let mask = smoothstep(0.54, 0.86, combined);

          if (cfg.quietCenter && cfg.quietCenterStrength > 0) {
            const cDist = Math.hypot((nx - 0.5) * 1.3, (ny - 0.5) * 1.55);
            mask *=
              quietFloor +
              cfg.quietCenterStrength * smoothstep(0.14, 0.62, cDist);
          }

          maskBuf[idx] = mask;
        }
      }

      ctx.clearRect(0, 0, width, height);

      if (cfg.opacity <= 0.001) {
        isRunning = false;
        return;
      }

      const {
        canvas: atlasCanvas,
        tileW,
        tileH,
        pad,
        dpr: atlasDpr,
        glyphCount,
      } = atlas;
      const srcW = tileW * atlasDpr;
      const srcH = tileH * atlasDpr;

      let hasActiveHeat = false;

      // Pass 2: 3D normal shading + per-cell bouncy spring wake + cascading ASCII morph
      for (let r = 1; r < rows - 1; r++) {
        const y = (r - 1) * cellH;
        const ny = y * invH;
        const rowOffset = r * cols;
        const nearY = presence > 0.01 && Math.abs(y - py) < maxReach;

        for (let c = 1; c < cols - 1; c++) {
          const idx = rowOffset + c;
          const x = (c - 1) * cellW;
          const nx = x * invW;
          const hHash = cellHash[idx];

          const mask = maskBuf[idx];
          let heat = heatBuf[idx];
          let vel = heatVelBuf[idx];
          const nearCursor = nearY && Math.abs(x - px) < maxReach;

          if (
            mask < 0.02 &&
            heat < 0.005 &&
            Math.abs(vel) < 0.005 &&
            !nearCursor
          ) {
            continue;
          }

          // Finite-difference 3D surface normal from heightBuf
          const gx = (heightBuf[idx + 1] - heightBuf[idx - 1]) * 4.4;
          const gy = (heightBuf[idx + cols] - heightBuf[idx - cols]) * 4.4;
          const invLen = 1 / Math.hypot(gx, gy, 1);
          const ndotl = Math.max(0, (-gx * lx - gy * ly + lz) * invLen);

          const relief = heightBuf[idx];
          const lit =
            Math.pow(ndotl, 1.75) * 0.72 + Math.pow(relief, 1.5) * 0.34;
          const slopeMag = Math.min(1, Math.hypot(gx, gy) * 1.35);

          // Organic, fractured hover excitation coupled to sculpted folds
          let targetHeat = 0;

          if (cfg.enableHover && nearCursor) {
            const dx = x - px;
            const dy = y - py;

            const along = dx * ux + dy * uy;
            const perp = -dx * uy + dy * ux;
            const effDist = Math.hypot(
              along * (1 - speedNorm * 0.36),
              perp * (1 + speedNorm * 0.16),
            );

            const veinNoise = fbm2(
              nx * 5.6 + t * 0.22 + 4.2,
              ny * 4.2 - t * 0.18 + 7.1,
            );
            const columnRibbon = Math.sin(c * 0.62 + t * 0.85) * 0.13;
            const localReach =
              dynamicReach *
              (0.28 + veinNoise * 0.76 + slopeMag * 0.42 + columnRibbon);

            if (effDist < localReach) {
              const falloff = smoothstep(
                localReach,
                localReach * 0.05,
                effDist,
              );
              const catchMask = smoothstep(
                0.12,
                0.72,
                mask * 0.68 + slopeMag * 0.5 + veinNoise * 0.26,
              );
              targetHeat = Math.pow(falloff, 1.25) * catchMask * presence;
            }
          }

          // Per-cell underdamped spring: crisp lift on rise, uneven liquid settle on exit
          if (targetHeat > 0 || heat > 0.004 || Math.abs(vel) > 0.004) {
            const rising = targetHeat > heat;
            const stiffness = rising ? 175 + hHash * 55 : 34 + hHash * 22;
            const damping = rising ? 12.5 + hHash * 2.5 : 9.5 + hHash * 3;

            vel += ((targetHeat - heat) * stiffness - vel * damping) * dt;
            heat += vel * dt;

            if (heat < 0) {
              heat = 0;
              if (vel < 0) vel = 0;
            } else if (heat > 1.24) {
              heat = 1.24;
            }

            if (targetHeat === 0 && heat < 0.004 && Math.abs(vel) < 0.004) {
              heat = 0;
              vel = 0;
            } else {
              hasActiveHeat = true;
            }

            heatBuf[idx] = heat;
            heatVelBuf[idx] = vel;
          }

          const ambientLum = mask * lit;
          if (ambientLum < 0.025 && heat < 0.045) continue;

          // Sequential ASCII cascade driven by spring velocity
          const clampedHeat = Math.min(1, heat);
          const overshoot = Math.max(0, heat - 0.85);
          const velocityCascade =
            !prefersReducedMotion && Math.abs(vel) > 0.2
              ? Math.sin(vel * 2.2 + hHash * 6.28) * 0.085 * clampedHeat
              : 0;

          const morphedLum = clamp(
            Math.pow(ambientLum, 1.18) +
              clampedHeat * (0.3 + slopeMag * 0.25) +
              overshoot * 0.35 +
              velocityCascade,
            0,
            0.999,
          );

          const glyphIdx = clamp(
            Math.floor(morphedLum * glyphCount),
            0,
            glyphCount - 1,
          );

          let rowIdx: number;
          if (heat > 0.065) {
            const accentNorm = Math.min(
              1,
              Math.pow(clampedHeat, 0.85) + overshoot * 0.25,
            );
            const accentTier = Math.min(
              ACCENT_LEVELS - 1,
              Math.floor(accentNorm * ACCENT_LEVELS),
            );
            rowIdx = AMBIENT_LEVELS + accentTier;
          } else {
            rowIdx = Math.min(
              AMBIENT_LEVELS - 1,
              Math.floor(Math.pow(ambientLum, 1.15) * AMBIENT_LEVELS),
            );
          }

          // Subtle elastic micro-lift on active hover glyphs
          let liftX = 0;
          let liftY = 0;
          if (!prefersReducedMotion && heat > 0.08) {
            const bounce = Math.min(2.2, clampedHeat * 1.15 + overshoot * 2.6);
            liftX = ux * bounce * speedNorm * 0.65;
            liftY = -bounce * 0.85 + uy * bounce * speedNorm * 0.4;
          }

          ctx.drawImage(
            atlasCanvas,
            glyphIdx * srcW,
            rowIdx * srcH,
            srcW,
            srcH,
            x - pad + liftX,
            y - pad + liftY,
            tileW,
            tileH,
          );
        }
      }

      const pointerActive =
        cfg.enableHover &&
        (springActive.get() > 0.005 ||
          Math.abs(springActive.getVelocity()) > 0.005 ||
          Math.hypot(vx, vy) > 1);

      if (isAnimated || hasActiveHeat || pointerActive) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        isRunning = false;
      }
    };

    const wake = () => {
      const cfg = configRef.current;
      if (isHidden || (cfg.pauseOffscreen && isOffscreen)) return;
      if (!isRunning) {
        isRunning = true;
        prevNow = performance.now();
        lastRenderTime = 0;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    controlsRef.current = {
      wake,
      markAtlasDirty: () => {
        atlasDirty = true;
      },
      markGridDirty: () => {
        gridDirty = true;
      },
      markRectDirty: () => {
        rectDirty = true;
      },
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!configRef.current.enableHover) return;

      if (rectDirty) {
        cachedRect = canvas.getBoundingClientRect();
        rectDirty = false;
      }

      const inside =
        e.clientX >= cachedRect.left &&
        e.clientX <= cachedRect.right &&
        e.clientY >= cachedRect.top &&
        e.clientY <= cachedRect.bottom;

      if (!inside) {
        if (rawActive.get() !== 0) {
          rawActive.set(0);
          wake();
        }
        return;
      }

      const nx = e.clientX - cachedRect.left;
      const ny = e.clientY - cachedRect.top;

      if (!hasEntered || springActive.get() < 0.02) {
        rawX.jump(nx);
        rawY.jump(ny);
        springX.jump(nx);
        springY.jump(ny);
        hasEntered = true;
      } else {
        rawX.set(nx);
        rawY.set(ny);
      }

      rawActive.set(1);
      wake();
    };

    const onPointerLeave = () => {
      if (rawActive.get() !== 0) {
        rawActive.set(0);
        wake();
      }
    };

    const onScroll = () => {
      rectDirty = true;
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden) {
        stopLoop();
      } else {
        wake();
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      wake();
    };

    resize();
    wake();

    const resizeObserver = new ResizeObserver(() => {
      gridDirty = true;
      rectDirty = true;
      wake();
    });
    resizeObserver.observe(canvas);

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isOffscreen = !entry.isIntersecting;
          if (isOffscreen && configRef.current.pauseOffscreen) {
            stopLoop();
          } else {
            rectDirty = true;
            wake();
          }
        },
        { threshold: 0 },
      );
      intersectionObserver.observe(canvas);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [rawX, rawY, rawActive, springX, springY, springActive]);

  const positionClass = position === "absolute" ? "absolute" : "fixed";
  const defaultBgClass = !/\bbg-/.test(className)
    ? resolvedTheme === "light"
      ? "bg-white"
      : "bg-neutral-950"
    : "";

  return (
    <canvas
      ref={setCanvasRef}
      aria-hidden="true"
      style={style}
      className={`pointer-events-none ${positionClass} inset-0 z-0 h-full w-full ${defaultBgClass} ${className}`.trim()}
      {...rest}
    />
  );
});
