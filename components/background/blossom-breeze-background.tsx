"use client";

import { useEffect, useRef } from "react";

export type BlossomTheme = "light" | "dark";
export type BlossomAnchor = "top" | "bottom";
export type BlossomPalette = "blossom" | "olive" | "autumn";

export interface BlossomBreezeBackgroundProps {
  /** Warm sunlit studio paper on light surfaces, moonlit atmosphere on dark (#09090B) */
  theme?: BlossomTheme;
  /** "top" frames a Hero section from the upper edge; "bottom" grounds a Footer from below */
  anchor?: BlossomAnchor;
  /** Color mood: delicate sakura blush, quiet olive/sage, or warm autumn amber */
  palette?: BlossomPalette;
  /** Enables silky cursor air ribbons, aerodynamic petal slipstream, and click breeze gusts */
  interactive?: boolean;
  /** Constrains the canvas to its positioned Hero/Footer parent (set false for fixed full-viewport) */
  contained?: boolean;
  /** Extra classes for positioning or z-index layering */
  className?: string;
}

type DepthLayer = "far" | "mid" | "near";

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number;
  layer: DepthLayer;
  pitch: number;
  yaw: number;
  roll: number;
  vPitch: number;
  vYaw: number;
  vRoll: number;
  flutterAmp: number;
  flutterFreq: number;
  flutterPhase: number;
  baseOpacity: number;
  toneIdx: 0 | 1 | 2;
  transient: boolean;
  life: number;
  maxLife: number;
}

interface AmbientWindRibbon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  waveAmp: number;
  waveFreq: number;
  wavePhase: number;
  points: { x: number; y: number }[];
}

interface CursorTrailPoint {
  x: number;
  y: number;
  age: number;
}

interface PaletteSpec {
  // Off-screen canopy dappled shadows & sunlit caustics
  shadowRgb: readonly [number, number, number];
  shadowAlpha: number;
  causticRgb: readonly [number, number, number];
  causticAlpha: number;
  // Wind ribbon ink
  ribbonRgb: readonly [number, number, number];
  ribbonAlpha: number;
  // 3D petal top (sunlit) & underside (shaded) tones for 3 subtle variations
  petalLight: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ];
  petalShadow: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ];
  petalCore: string;
  petalEdge: string;
  bokehRgb: readonly [number, number, number];
}

const PALETTES: Record<BlossomPalette, Record<BlossomTheme, PaletteSpec>> = {
  blossom: {
    light: {
      shadowRgb: [108, 98, 94],
      shadowAlpha: 0.068,
      causticRgb: [255, 224, 206],
      causticAlpha: 0.24,
      ribbonRgb: [168, 152, 148],
      ribbonAlpha: 0.2,
      petalLight: [
        [255, 250, 250],
        [254, 236, 239],
        [252, 226, 232],
      ],
      petalShadow: [
        [232, 196, 202],
        [224, 178, 188],
        [214, 168, 178],
      ],
      petalCore: "rgba(235, 162, 176, 0.42)",
      petalEdge: "rgba(186, 140, 148, 0.22)",
      bokehRgb: [246, 208, 215],
    },
    dark: {
      shadowRgb: [186, 206, 236],
      shadowAlpha: 0.065,
      causticRgb: [244, 206, 216],
      causticAlpha: 0.09,
      ribbonRgb: [228, 228, 234],
      ribbonAlpha: 0.16,
      petalLight: [
        [250, 240, 242],
        [244, 214, 220],
        [236, 200, 210],
      ],
      petalShadow: [
        [158, 122, 134],
        [144, 108, 122],
        [130, 98, 114],
      ],
      petalCore: "rgba(244, 174, 190, 0.36)",
      petalEdge: "rgba(255, 244, 246, 0.16)",
      bokehRgb: [236, 196, 208],
    },
  },
  olive: {
    light: {
      shadowRgb: [96, 106, 94],
      shadowAlpha: 0.068,
      causticRgb: [244, 238, 214],
      causticAlpha: 0.22,
      ribbonRgb: [148, 158, 144],
      ribbonAlpha: 0.2,
      petalLight: [
        [218, 228, 212],
        [194, 210, 188],
        [238, 236, 224],
      ],
      petalShadow: [
        [142, 162, 138],
        [124, 146, 122],
        [176, 174, 158],
      ],
      petalCore: "rgba(116, 140, 114, 0.28)",
      petalEdge: "rgba(108, 122, 104, 0.2)",
      bokehRgb: [192, 208, 186],
    },
    dark: {
      shadowRgb: [176, 204, 186],
      shadowAlpha: 0.062,
      causticRgb: [228, 224, 202],
      causticAlpha: 0.08,
      ribbonRgb: [216, 226, 214],
      ribbonAlpha: 0.15,
      petalLight: [
        [184, 204, 182],
        [158, 182, 158],
        [224, 220, 206],
      ],
      petalShadow: [
        [94, 114, 96],
        [80, 100, 84],
        [130, 128, 116],
      ],
      petalCore: "rgba(218, 232, 214, 0.24)",
      petalEdge: "rgba(232, 240, 230, 0.14)",
      bokehRgb: [164, 188, 164],
    },
  },
  autumn: {
    light: {
      shadowRgb: [112, 92, 78],
      shadowAlpha: 0.068,
      causticRgb: [252, 216, 164],
      causticAlpha: 0.24,
      ribbonRgb: [176, 146, 122],
      ribbonAlpha: 0.2,
      petalLight: [
        [238, 174, 114],
        [222, 132, 96],
        [244, 202, 128],
      ],
      petalShadow: [
        [182, 110, 66],
        [168, 84, 58],
        [192, 142, 74],
      ],
      petalCore: "rgba(196, 98, 54, 0.3)",
      petalEdge: "rgba(154, 92, 58, 0.2)",
      bokehRgb: [236, 172, 116],
    },
    dark: {
      shadowRgb: [224, 176, 134],
      shadowAlpha: 0.065,
      causticRgb: [246, 198, 136],
      causticAlpha: 0.085,
      ribbonRgb: [236, 214, 192],
      ribbonAlpha: 0.15,
      petalLight: [
        [228, 162, 106],
        [214, 122, 88],
        [236, 192, 120],
      ],
      petalShadow: [
        [134, 78, 48],
        [124, 60, 42],
        [146, 104, 54],
      ],
      petalCore: "rgba(246, 186, 128, 0.28)",
      petalEdge: "rgba(255, 232, 206, 0.14)",
      bokehRgb: [224, 158, 104],
    },
  },
};

interface PrebakedAssets {
  shadowLayerA: HTMLCanvasElement;
  shadowLayerB: HTMLCanvasElement;
  causticLayer: HTMLCanvasElement;
  bokehSprite: HTMLCanvasElement;
}

// Directional studio skylight vector (unit length)
const LIGHT_X = -0.38;
const LIGHT_Y = -0.56;
const LIGHT_Z = 0.73;

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

const isInteractiveTarget = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("button, a, input, textarea, select, [data-interactive-ui]"),
  );
};

function createSeededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mixRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
) {
  const r = Math.round(lerp(a[0], b[0], t));
  const g = Math.round(lerp(a[1], b[1], t));
  const bl = Math.round(lerp(a[2], b[2], t));
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * Draws a soft organic elliptical foliage puff using radial gradients
 * so dappled canopy shadows render identically and blur-free at 120fps across Safari/Chrome.
 */
function paintSoftEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation: number,
  rgb: readonly [number, number, number],
  alpha: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.scale(rx, ry);

  const grad = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
  grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`);
  grad.addColorStop(
    0.52,
    `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha * 0.56})`,
  );
  grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Pre-bakes two overlapping Komorebi (dappled foliage) canopy masks that hug
 * the top or bottom corners while leaving the central headline zone wide open.
 */
function buildPrebakedAssets(
  spec: PaletteSpec,
  anchor: BlossomAnchor,
): PrebakedAssets {
  const w = 640;
  const h = 320;
  const isTop = anchor === "top";

  const makeCanopyLayer = (
    seed: number,
    rgb: readonly [number, number, number],
    baseAlpha: number,
    isCaustic: boolean,
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;

    const rand = createSeededRandom(seed);
    const clusterCount = isCaustic ? 18 : 34;

    for (let i = 0; i < clusterCount; i++) {
      // Bias strongly toward left & right corners so the center remains calm & legible
      const side = i % 2 === 0 ? 0 : 1;
      const edgeT = Math.pow(rand(), 1.55); // dense near corners, sparse toward center
      const cx =
        side === 0 ? w * (0.02 + edgeT * 0.42) : w * (0.98 - edgeT * 0.42);

      // Arch depth: deeper in corners, shallower near horizontal center
      const edgeProximity = 1 - Math.abs(cx / w - 0.5) * 2;
      const maxReach = h * (0.28 + (1 - edgeProximity) * 0.62);
      const distFromEdge = Math.pow(rand(), 1.25) * maxReach;
      const cy = isTop ? distFromEdge : h - distFromEdge;

      const rx = isCaustic ? 34 + rand() * 58 : 28 + rand() * 54;
      const ry = rx * (0.34 + rand() * 0.28);
      const tilt = (side === 0 ? 0.32 : -0.32) + (rand() - 0.5) * 0.72;
      const alpha = baseAlpha * (0.55 + rand() * 0.7);

      paintSoftEllipse(ctx, cx, cy, rx, ry, tilt, rgb, alpha);
    }

    // Punch subtle sunlit pinholes through shadow layers for genuine dappled texture
    if (!isCaustic) {
      ctx.globalCompositeOperation = "destination-out";
      for (let p = 0; p < 16; p++) {
        const side = p % 2 === 0 ? 0 : 1;
        const cx =
          side === 0 ? w * (0.04 + rand() * 0.34) : w * (0.96 - rand() * 0.34);
        const dist = rand() * h * 0.55;
        const cy = isTop ? dist : h - dist;
        paintSoftEllipse(
          ctx,
          cx,
          cy,
          14 + rand() * 26,
          10 + rand() * 18,
          (rand() - 0.5) * Math.PI,
          [0, 0, 0],
          0.42,
        );
      }
      ctx.globalCompositeOperation = "source-over";
    }

    // Soft feather fade toward the inner center edge so the canvas never shows a hard seam
    ctx.globalCompositeOperation = "destination-in";
    const fadeGrad = isTop
      ? ctx.createLinearGradient(0, 0, 0, h)
      : ctx.createLinearGradient(0, h, 0, 0);
    fadeGrad.addColorStop(0, "rgba(0,0,0,1)");
    fadeGrad.addColorStop(0.55, "rgba(0,0,0,0.68)");
    fadeGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fadeGrad;
    ctx.fillRect(0, 0, w, h);

    return canvas;
  };

  // Pre-baked soft out-of-focus foreground bokeh petal disc
  const bokehSprite = document.createElement("canvas");
  bokehSprite.width = 72;
  bokehSprite.height = 72;
  const bCtx = bokehSprite.getContext("2d");
  if (bCtx) {
    paintSoftEllipse(bCtx, 36, 36, 28, 19, -0.25, spec.bokehRgb, 0.72);
    paintSoftEllipse(bCtx, 33, 34, 16, 11, -0.25, [255, 255, 255], 0.34);
  }

  return {
    shadowLayerA: makeCanopyLayer(
      14091,
      spec.shadowRgb,
      spec.shadowAlpha,
      false,
    ),
    shadowLayerB: makeCanopyLayer(
      52837,
      spec.shadowRgb,
      spec.shadowAlpha * 0.82,
      false,
    ),
    causticLayer: makeCanopyLayer(
      90313,
      spec.causticRgb,
      spec.causticAlpha,
      true,
    ),
    bokehSprite,
  };
}

/**
 * Renders a smooth, genuinely 3D-oriented curved blossom petal using an exact
 * Euler 3x3 rotation matrix projected onto 2D canvas coordinates, with two-sided
 * directional studio lighting and a delicate sakura tip notch.
 */
function draw3DPetal(
  ctx: CanvasRenderingContext2D,
  p: Petal,
  alpha: number,
  spec: PaletteSpec,
  palette: BlossomPalette,
) {
  const ca = Math.cos(p.pitch);
  const sa = Math.sin(p.pitch);
  const cb = Math.cos(p.yaw);
  const sb = Math.sin(p.yaw);
  const cg = Math.cos(p.roll);
  const sg = Math.sin(p.roll);

  // First two columns of Rz(roll) * Ry(yaw) * Rx(pitch)
  const m00 = cg * cb;
  const m10 = sg * cb;
  const m01 = cg * sb * sa - sg * ca;
  const m11 = sg * sb * sa + cg * ca;

  // Third column = surface normal in camera space
  let nx = cg * sb * ca + sg * sa;
  let ny = sg * sb * ca - cg * sa;
  let nz = cb * ca;

  const isUnderside = nz < 0;
  if (isUnderside) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
  }

  const litRaw = clamp(nx * LIGHT_X + ny * LIGHT_Y + nz * LIGHT_Z, 0, 1);
  // Subtle underside tint so flipping petals visibly catch & lose skylight
  const lit = isUnderside ? litRaw * 0.58 : 0.28 + litRaw * 0.72;

  const fill = mixRgb(
    spec.petalShadow[p.toneIdx],
    spec.petalLight[p.toneIdx],
    lit,
  );

  const len = p.size;
  const w = p.size * (palette === "blossom" ? 0.64 : 0.48);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.transform(m00, m10, m01, m11, p.x, p.y);

  ctx.beginPath();
  if (palette === "blossom") {
    // Authentic sakura petal silhouette with delicate apical notch
    ctx.moveTo(-len * 0.52, 0);
    ctx.bezierCurveTo(
      -len * 0.26,
      -w * 0.92,
      len * 0.34,
      -w * 0.86,
      len * 0.52,
      -w * 0.14,
    );
    ctx.quadraticCurveTo(len * 0.34, 0, len * 0.52, w * 0.14);
    ctx.bezierCurveTo(
      len * 0.34,
      w * 0.86,
      -len * 0.26,
      w * 0.92,
      -len * 0.52,
      0,
    );
  } else {
    // Graceful tapered olive / autumn leaf silhouette
    ctx.moveTo(-len * 0.55, 0);
    ctx.bezierCurveTo(-len * 0.16, -w, len * 0.26, -w * 0.72, len * 0.56, 0);
    ctx.bezierCurveTo(len * 0.26, w * 0.72, -len * 0.16, w, -len * 0.55, 0);
  }
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  // Soft blush/core tint near the base of mid-layer petals
  if (p.layer === "mid") {
    const coreGrad = ctx.createLinearGradient(-len * 0.52, 0, len * 0.28, 0);
    coreGrad.addColorStop(0, spec.petalCore);
    coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.strokeStyle = spec.petalEdge;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws a tapered, silky calligraphic wind ribbon using quadratic midpoints.
 */
function drawTaperedRibbon(
  ctx: CanvasRenderingContext2D,
  points: readonly { x: number; y: number }[],
  rgb: readonly [number, number, number],
  maxAlpha: number,
  maxWidth: number,
) {
  const len = points.length;
  if (len < 3 || maxAlpha <= 0.004) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = 1; i < len - 1; i++) {
    const t = i / (len - 1);
    const envelope = Math.sin(t * Math.PI); // 0 at tail & head, smooth peak in middle
    const segAlpha = envelope * envelope * maxAlpha;
    if (segAlpha <= 0.004) continue;

    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];
    const mx1 = (prev.x + curr.x) * 0.5;
    const my1 = (prev.y + curr.y) * 0.5;
    const mx2 = (curr.x + next.x) * 0.5;
    const my2 = (curr.y + next.y) * 0.5;

    ctx.beginPath();
    ctx.moveTo(mx1, my1);
    ctx.quadraticCurveTo(curr.x, curr.y, mx2, my2);
    ctx.lineWidth = Math.max(0.45, envelope * maxWidth);
    ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${segAlpha})`;
    ctx.stroke();
  }

  ctx.restore();
}

export function BlossomBreezeBackground({
  theme = "light",
  anchor = "top",
  palette = "blossom",
  interactive = true,
  contained = true,
  className = "",
}: BlossomBreezeBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<BlossomTheme>(theme);
  const paletteRef = useRef<BlossomPalette>(palette);
  const assetsRef = useRef<PrebakedAssets | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    paletteRef.current = palette;
    assetsRef.current = buildPrebakedAssets(PALETTES[palette][theme], anchor);
  }, [anchor, palette, theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!assetsRef.current) {
      assetsRef.current = buildPrebakedAssets(
        PALETTES[paletteRef.current][themeRef.current],
        anchor,
      );
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    let width = 1;
    let height = 1;
    let isMobile = false;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const petals: Petal[] = [];
    const windRibbons: AmbientWindRibbon[] = [];
    const cursorTrail: CursorTrailPoint[] = [];

    const isTop = anchor === "top";

    const getAmbientTarget = () => {
      const area = width * height;
      if (isMobile) return clamp(Math.floor(area / 28000), 10, 16);
      return clamp(Math.floor(area / 26000), 20, 34);
    };

    const resetPetal = (p: Petal, randomPos: boolean) => {
      const roll = Math.random();
      let layer: DepthLayer;
      let depth: number;

      if (roll < 0.36) {
        layer = "far";
        depth = 0.12 + Math.random() * 0.24;
      } else if (roll < 0.86) {
        layer = "mid";
        depth = 0.38 + Math.random() * 0.4;
      } else {
        layer = "near";
        depth = 0.8 + Math.random() * 0.2;
      }

      const sizeScale = isMobile ? 0.84 : 1;
      let size: number;
      let baseOpacity: number;

      if (layer === "far") {
        size = (4.5 + depth * 4.5) * sizeScale;
        baseOpacity = 0.34 + depth * 0.32;
      } else if (layer === "mid") {
        size = (7.8 + depth * 6.8) * sizeScale;
        baseOpacity = 0.56 + depth * 0.36;
      } else {
        // Dreamy foreground bokeh petals
        size = (18 + (depth - 0.8) * 34) * sizeScale;
        baseOpacity = 0.2 + (1 - depth) * 0.24;
      }

      if (randomPos) {
        p.x = Math.random() * width;
        p.y = Math.random() * height;
      } else {
        // Enter organically from the windward left edge or anchored top/bottom edge
        const fromSide = Math.random() < 0.45;
        if (fromSide) {
          p.x = -size - Math.random() * 50;
          p.y = isTop
            ? Math.random() * height * 0.72
            : height * 0.28 + Math.random() * height * 0.72;
        } else {
          p.x = Math.random() * width * 0.92 - width * 0.08;
          p.y = isTop
            ? -size - Math.random() * 45
            : height + size + Math.random() * 45;
        }
      }

      const speedScale = isMobile ? 0.78 : 1;
      p.vx = (24 + depth * 36) * speedScale;
      p.vy = (isTop ? 1 : -0.78) * (12 + depth * 22) * speedScale;
      p.size = size;
      p.depth = depth;
      p.layer = layer;
      p.pitch = Math.random() * Math.PI * 2;
      p.yaw = Math.random() * Math.PI * 2;
      p.roll = Math.random() * Math.PI * 2;
      p.vPitch = (0.7 + Math.random() * 1.4) * (Math.random() < 0.5 ? 1 : -1);
      p.vYaw = (0.6 + Math.random() * 1.3) * (Math.random() < 0.5 ? 1 : -1);
      p.vRoll = (0.45 + Math.random() * 1.0) * (Math.random() < 0.5 ? 1 : -1);
      p.flutterAmp = (9 + Math.random() * 16) * (isMobile ? 0.65 : 1);
      p.flutterFreq = 0.55 + Math.random() * 0.85;
      p.flutterPhase = Math.random() * Math.PI * 2;
      p.baseOpacity = baseOpacity;
      p.toneIdx = (Math.floor(Math.random() * 3) % 3) as 0 | 1 | 2;
      p.transient = false;
      p.life = 1;
      p.maxLife = 1;
    };

    const createPetal = (randomPos: boolean): Petal => {
      const p: Petal = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 8,
        depth: 0.5,
        layer: "mid",
        pitch: 0,
        yaw: 0,
        roll: 0,
        vPitch: 1,
        vYaw: 1,
        vRoll: 0.7,
        flutterAmp: 12,
        flutterFreq: 0.7,
        flutterPhase: 0,
        baseOpacity: 0.6,
        toneIdx: 0,
        transient: false,
        life: 1,
        maxLife: 1,
      };
      resetPetal(p, randomPos);
      return p;
    };

    const syncPetalCount = () => {
      const target = getAmbientTarget();
      let ambientCount = 0;
      for (let i = 0; i < petals.length; i++) {
        if (!petals[i].transient) ambientCount++;
      }

      if (ambientCount < target) {
        for (let i = ambientCount; i < target; i++) {
          petals.push(createPetal(true));
        }
      } else if (ambientCount > target) {
        let excess = ambientCount - target;
        for (let i = petals.length - 1; i >= 0 && excess > 0; i--) {
          if (!petals[i].transient) {
            petals.splice(i, 1);
            excess--;
          }
        }
      }
    };

    const spawnAmbientRibbon = () => {
      if (windRibbons.length >= (isMobile ? 1 : 2)) return;
      const startX = -40 + Math.random() * width * 0.25;
      const startY = isTop
        ? height * (0.14 + Math.random() * 0.58)
        : height * (0.28 + Math.random() * 0.58);
      const speed = (isMobile ? 165 : 225) + Math.random() * 75;
      const angle = (isTop ? 0.14 : -0.14) + (Math.random() - 0.5) * 0.18;

      windRibbons.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 2.3 + Math.random() * 1.2,
        waveAmp: 16 + Math.random() * 22,
        waveFreq: 2.0 + Math.random() * 1.4,
        wavePhase: Math.random() * Math.PI * 2,
        points: [{ x: startX, y: startY }],
      });
    };

    const spawnClickFlurry = (x: number, y: number) => {
      const maxTransient = isMobile ? 12 : 24;
      let currentTransient = 0;
      for (let i = 0; i < petals.length; i++) {
        if (petals[i].transient) currentTransient++;
      }

      const count = isMobile ? 5 : 8;
      for (let i = 0; i < count; i++) {
        if (currentTransient >= maxTransient) break;
        currentTransient++;

        const p = createPetal(false);
        const angle = (Math.random() - 0.35) * Math.PI * 1.1;
        const speed = 55 + Math.random() * 85;
        p.x = x + (Math.random() - 0.5) * 14;
        p.y = y + (Math.random() - 0.5) * 14;
        p.vx = Math.cos(angle) * speed + 28;
        p.vy = Math.sin(angle) * speed + (isTop ? -12 : -26);
        p.layer = "mid";
        p.depth = 0.45 + Math.random() * 0.35;
        p.size = (7.2 + Math.random() * 5.2) * (isMobile ? 0.85 : 1);
        p.baseOpacity = 0.72 + Math.random() * 0.22;
        p.vPitch *= 1.8;
        p.vYaw *= 1.8;
        p.transient = true;
        p.maxLife = 2.6 + Math.random() * 1.6;
        p.life = p.maxLife;
        petals.push(p);
      }
    };

    const measureAndResize = () => {
      if (contained) {
        const parent = canvas.parentElement;
        const rect = parent
          ? parent.getBoundingClientRect()
          : canvas.getBoundingClientRect();
        width = Math.max(1, Math.round(rect.width));
        height = Math.max(1, Math.round(rect.height));
      } else {
        width = window.innerWidth;
        height = window.innerHeight;
      }

      isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncPetalCount();
    };

    measureAndResize();

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    // Damped spring breeze impulse for canopy ripple + petal surge
    let gustForce = 0;
    let gustVel = 0;

    const toLocalCoords = (clientX: number, clientY: number) => {
      if (!contained) {
        return { x: clientX, y: clientY, inside: true };
      }
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      return { x, y, inside };
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y, inside } = toLocalCoords(e.clientX, e.clientY);
      if (!inside) {
        pointer.active = false;
        return;
      }

      if (pointer.active) {
        pointer.vx = clamp(x - pointer.x, -55, 55);
        pointer.vy = clamp(y - pointer.y, -55, 55);
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }

      pointer.x = x;
      pointer.y = y;
      pointer.active = true;

      // Append smooth cursor air-ribbon points when pointer glides cleanly
      const speed = Math.hypot(pointer.vx, pointer.vy);
      if (speed > 3.5) {
        const last = cursorTrail[cursorTrail.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) >= 8) {
          cursorTrail.push({ x, y, age: 0 });
          if (cursorTrail.length > 22) cursorTrail.shift();
        }
        gustVel += clamp(pointer.vx * 0.004, -0.2, 0.2);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isInteractiveTarget(e.target)) return;
      const { x, y, inside } = toLocalCoords(e.clientX, e.clientY);
      if (!inside) return;

      // Trigger a soft spring gust rippling the dappled canopy + releasing a petal swirl
      gustVel += 1.05;
      spawnClickFlurry(x, y);

      const swirlRadius = 175;
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        if (p.transient) continue;
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist < swirlRadius && dist > 1) {
          const strength = 1 - dist / swirlRadius;
          p.vx += (dx / dist) * strength * 75 + 24 * strength;
          p.vy += (dy / dist) * strength * 55;
          p.vPitch += strength * 2.2;
          p.vYaw += strength * 1.8;
        }
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    let rafId = 0;
    let isVisible = !document.hidden;
    let isInViewport = true;
    let lastTime = performance.now();
    let elapsed = 0;
    let nextRibbonIn = 1.6;

    const drawFrame = (now: number, staticOnly = false) => {
      const dt = staticOnly ? 0 : clamp((now - lastTime) / 1000, 0.001, 0.045);
      lastTime = now;
      elapsed += dt;

      if (!staticOnly) {
        // Spring-damped breeze gust
        const accel = -11 * gustForce - 3.6 * gustVel;
        gustVel += accel * dt;
        gustForce = clamp(gustForce + gustVel * dt, -1.2, 1.2);
      }

      const activePalette = paletteRef.current;
      const activeTheme = themeRef.current;
      const spec = PALETTES[activePalette][activeTheme];
      const assets = assetsRef.current;

      ctx.clearRect(0, 0, width, height);

      // 1. Komorebi dappled sunlight & swaying off-screen canopy shadows
      if (assets) {
        const canopyH = Math.min(height * 0.62, isMobile ? 250 : 380);
        const baseY = isTop ? 0 : height - canopyH;
        const swayA = staticOnly
          ? 0
          : Math.sin(elapsed * 0.52) * 14 + gustForce * 22;
        const swayB = staticOnly
          ? 0
          : Math.sin(elapsed * 0.37 + 1.9) * 11 - gustForce * 14;
        const shearA = staticOnly
          ? 0
          : Math.sin(elapsed * 0.44 + 0.6) * 0.045 + gustForce * 0.05;
        const shearB = staticOnly ? 0 : Math.cos(elapsed * 0.31 + 2.2) * 0.035;

        // Warm sunlit pools peeking through the leaves
        ctx.save();
        if (activeTheme === "dark") {
          ctx.globalCompositeOperation = "screen";
        }
        ctx.translate(swayB * 0.65, baseY);
        ctx.transform(1, 0, shearB, 1, -width * 0.04, 0);
        ctx.drawImage(assets.causticLayer, 0, 0, width * 1.08, canopyH);
        ctx.restore();

        // Primary swaying leaf shadow layer
        ctx.save();
        ctx.translate(swayA, baseY);
        ctx.transform(1, 0, shearA, 1, -width * 0.05, 0);
        ctx.drawImage(assets.shadowLayerA, 0, 0, width * 1.1, canopyH);
        ctx.restore();

        // Counter-phase secondary shadow layer for organic overlapping motion
        ctx.save();
        ctx.translate(swayB, baseY);
        ctx.transform(1, 0, -shearB * 1.15, 1, -width * 0.05, 0);
        ctx.drawImage(assets.shadowLayerB, 0, 0, width * 1.1, canopyH * 0.92);
        ctx.restore();
      }

      // 2. Occasional calligraphic ambient wind ribbons sweeping across the breeze
      if (!staticOnly) {
        nextRibbonIn -= dt;
        if (nextRibbonIn <= 0) {
          spawnAmbientRibbon();
          nextRibbonIn = isMobile
            ? 4.6 + Math.random() * 3.2
            : 3.1 + Math.random() * 2.8;
        }

        for (let i = windRibbons.length - 1; i >= 0; i--) {
          const r = windRibbons[i];
          r.life += dt;
          if (r.life >= r.maxLife) {
            windRibbons.splice(i, 1);
            continue;
          }

          const progress = r.life / r.maxLife;
          const waveY = Math.cos(r.life * r.waveFreq + r.wavePhase) * r.waveAmp;
          r.x += (r.vx + gustForce * 40) * dt;
          r.y += (r.vy + waveY) * dt;

          const last = r.points[r.points.length - 1];
          if (!last || Math.hypot(r.x - last.x, r.y - last.y) >= 7) {
            r.points.push({ x: r.x, y: r.y });
            if (r.points.length > 26) r.points.shift();
          }

          const lifeFade = Math.sin(progress * Math.PI);
          drawTaperedRibbon(
            ctx,
            r.points,
            spec.ribbonRgb,
            spec.ribbonAlpha * lifeFade,
            1.25,
          );
        }

        // Silky interactive cursor air-current ribbon
        if (interactive && cursorTrail.length > 0) {
          for (let i = cursorTrail.length - 1; i >= 0; i--) {
            cursorTrail[i].age += dt;
            if (cursorTrail[i].age > 0.42) {
              cursorTrail.splice(i, 1);
            }
          }
          if (cursorTrail.length >= 3) {
            const headFade = 1 - cursorTrail[cursorTrail.length - 1].age / 0.42;
            drawTaperedRibbon(
              ctx,
              cursorTrail,
              spec.ribbonRgb,
              spec.ribbonAlpha * 1.15 * clamp(headFade, 0, 1),
              1.1,
            );
          }
        }
      }

      // 3. Update & render 3D-tumbling petals across 3 optical depth layers
      const baseWindX =
        (26 +
          Math.sin(elapsed * 0.28) * 14 +
          Math.sin(elapsed * 0.71 + 1.2) * 7 +
          gustForce * 62) *
        (isMobile ? 0.72 : 1);

      const topFade = Math.min(48, height * 0.12);
      const bottomFadeStart = height - Math.min(60, height * 0.15);
      const pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
      const centerX = width * 0.5;
      const centerY = height * 0.48;
      const clearRx = width * (isMobile ? 0.44 : 0.34);
      const clearRy = height * 0.3;

      // Sort lightly by depth so foreground bokeh glides cleanly over distant flakes
      petals.sort((a, b) => a.depth - b.depth);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];

        if (!staticOnly) {
          const flutter =
            Math.sin(elapsed * p.flutterFreq + p.flutterPhase) * p.flutterAmp;
          const targetVx = (baseWindX + flutter) * (0.48 + p.depth * 0.68);
          const targetVy =
            (isTop ? 1 : -0.74) * (13 + p.depth * 24) * (isMobile ? 0.78 : 1) +
            Math.cos(elapsed * p.flutterFreq * 0.8 + p.flutterPhase) *
              (p.flutterAmp * 0.45);

          const dragRate = p.transient ? 1.85 : 1.5;
          p.vx += (targetVx - p.vx) * Math.min(1, dt * dragRate);
          p.vy += (targetVy - p.vy) * Math.min(1, dt * dragRate);

          // Aerodynamic slipstream around moving cursor
          if (interactive && pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const wakeRadius = 128;
            if (distSq < wakeRadius * wakeRadius && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const influence =
                (1 - dist / wakeRadius) * (0.45 + p.depth * 0.65);
              const nx = dx / dist;
              const ny = dy / dist;

              p.vx += nx * influence * 26 * dt + pointer.vx * influence * 0.12;
              p.vy += ny * influence * 18 * dt + pointer.vy * influence * 0.1;

              if (pointerSpeed > 2.5) {
                const side = dx * pointer.vy - dy * pointer.vx >= 0 ? 1 : -1;
                const curl = Math.min(28, pointerSpeed) * influence * 0.05;
                p.vx += -ny * side * curl;
                p.vy += nx * side * curl;
                p.vPitch += side * influence * 0.12;
              }
            }
          }

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.pitch += (p.vPitch + p.vx * 0.008) * dt;
          p.yaw += (p.vYaw + p.vy * 0.006) * dt;
          p.roll += p.vRoll * dt;

          if (p.transient) {
            p.life -= dt;
            if (
              p.life <= 0 ||
              p.x > width + 60 ||
              p.x < -60 ||
              p.y > height + 60 ||
              p.y < -60
            ) {
              petals[i] = petals[petals.length - 1];
              petals.pop();
              continue;
            }
          } else {
            const exited =
              p.x > width + p.size + 45 ||
              (isTop ? p.y > height + p.size + 40 : p.y < -p.size - 40);
            if (exited) {
              resetPetal(p, false);
              continue;
            }
            if (p.x < -p.size - 75) p.x = width + p.size + 20;
          }
        }

        const verticalFade =
          smoothstep(-p.size, topFade, p.y) *
          (1 - smoothstep(bottomFadeStart, height + p.size, p.y));
        if (verticalFade <= 0.008) continue;

        // Softly dial down opacity right over the centered hero headline for effortless reading
        const normDx = (p.x - centerX) / Math.max(1, clearRx);
        const normDy = (p.y - centerY) / Math.max(1, clearRy);
        const centerDist = Math.hypot(normDx, normDy);
        const centerClear = 0.56 + 0.44 * smoothstep(0.35, 1.15, centerDist);

        const lifeFade = p.transient
          ? smoothstep(0, 0.35, p.life / p.maxLife)
          : 1;

        const alpha = p.baseOpacity * verticalFade * centerClear * lifeFade;
        if (alpha <= 0.008) continue;

        if (p.layer === "near" && assets) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.roll);
          ctx.drawImage(
            assets.bokehSprite,
            -p.size / 2,
            -p.size / 2,
            p.size,
            p.size,
          );
          ctx.restore();
        } else {
          draw3DPetal(ctx, p, alpha, spec, activePalette);
        }
      }

      pointer.vx *= 0.84;
      pointer.vy *= 0.84;
    };

    const tick = (now: number) => {
      if (!isVisible || !isInViewport || prefersReducedMotion) {
        rafId = 0;
        return;
      }
      drawFrame(now, false);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame(performance.now(), true);
        return;
      }
      if (!isVisible || !isInViewport || rafId !== 0) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) startLoop();
      else stopLoop();
    };

    const onReducedMotionChange = () => {
      prefersReducedMotion = motionQuery.matches;
      if (prefersReducedMotion) {
        stopLoop();
        drawFrame(performance.now(), true);
      } else {
        startLoop();
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    if (contained && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        measureAndResize();
        if (prefersReducedMotion) drawFrame(performance.now(), true);
      });
      resizeObserver.observe(canvas.parentElement ?? canvas);
    } else {
      window.addEventListener("resize", measureAndResize);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (contained && typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isInViewport = entries[0]?.isIntersecting ?? true;
          if (isInViewport) startLoop();
          else stopLoop();
        },
        { threshold: 0.01 },
      );
      intersectionObserver.observe(canvas);
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onReducedMotionChange);

    if (interactive) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointerleave", onPointerLeave);
    }

    startLoop();

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", measureAndResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onReducedMotionChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [anchor, contained, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${
        contained ? "absolute inset-0 h-full w-full" : "fixed inset-0 z-0"
      } ${className}`.trim()}
    />
  );
}
