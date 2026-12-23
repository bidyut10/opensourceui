"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useMotionValue, useSpring } from "motion/react";

export interface KoiPondBackgroundProps {
  /** Switch cleanly between pure white and obsidian dark surfaces */
  theme?: "light" | "dark";
  /** Number of articulated swimming koi (3–6 recommended) */
  koiCount?: number;
  /** Keep a calm center pocket for hero headlines & CTAs */
  quietCenter?: boolean;
  /** Use "absolute" inside hero sections or "fixed" for full-page backdrops */
  position?: "absolute" | "fixed";
  className?: string;
}

interface KoiPalette {
  body: string;
  bodyStroke: string;
  fin: string;
  dorsal: string;
  patchA: string;
  patchB: string;
  eye: string;
}

interface DewDrop {
  x: number;
  y: number;
  r: number;
}

interface LilyPadData {
  id: number;
  x: number;
  y: number;
  radius: number;
  rotation: number;
  notchAngle: number;
  colorIdx: number;
  lotusKind: "none" | "bloom" | "bud";
  lotusRot: number;
  phase: number;
  path: string;
  veinsPath: string;
  dews: DewDrop[];
}

interface CausticRibbon {
  id: number;
  baseX: number;
  baseY: number;
  rot: number;
  scaleX: number;
  scaleY: number;
  phase: number;
  speed: number;
}

interface PondLayout {
  width: number;
  height: number;
  pads: LilyPadData[];
  caustics: CausticRibbon[];
}

interface Vec2 {
  x: number;
  y: number;
}

interface KoiState {
  scale: number;
  segLen: number;
  nodes: Vec2[];
  heading: number;
  baseSpeed: number;
  burstSpeed: number;
  swimPhase: number;
  orbitAngle: number;
  orbitDir: 1 | -1;
  targetX: number;
  targetY: number;
  waypointTimer: number;
  wakeTimer: number;
  patchSide: 1 | -1;
}

interface PadSpring {
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  rot: number;
  rotVel: number;
}

interface RippleState {
  active: boolean;
  x: number;
  y: number;
  age: number;
  duration: number;
  maxRadius: number;
  strength: number;
  rot: number;
}

interface KoiDomNodes {
  depthTail: SVGPathElement | null;
  depthBody: SVGPathElement | null;
  leftPec: SVGPathElement | null;
  rightPec: SVGPathElement | null;
  leftPelv: SVGPathElement | null;
  rightPelv: SVGPathElement | null;
  tail: SVGPathElement | null;
  body: SVGPathElement | null;
  patchA: SVGPathElement | null;
  patchB: SVGPathElement | null;
  dorsal: SVGPathElement | null;
  eyeL: SVGCircleElement | null;
  eyeR: SVGCircleElement | null;
}

const KOI_PALETTES: Record<"light" | "dark", KoiPalette[]> = {
  light: [
    {
      body: "#f7f5f0",
      bodyStroke: "rgba(58, 66, 62, 0.14)",
      fin: "rgba(232, 93, 53, 0.24)",
      dorsal: "rgba(232, 93, 53, 0.42)",
      patchA: "#e65a34",
      patchB: "#d94b26",
      eye: "#1e242b",
    },
    {
      body: "#edf2f8",
      bodyStroke: "rgba(44, 62, 90, 0.14)",
      fin: "rgba(230, 102, 62, 0.26)",
      dorsal: "rgba(59, 110, 214, 0.44)",
      patchA: "#3b6ed6",
      patchB: "#2855b8",
      eye: "#141d2e",
    },
    {
      body: "#f2c557",
      bodyStroke: "rgba(146, 98, 18, 0.16)",
      fin: "rgba(238, 188, 66, 0.34)",
      dorsal: "rgba(208, 138, 24, 0.44)",
      patchA: "#de9524",
      patchB: "#f9df8e",
      eye: "#2e1f07",
    },
    {
      body: "#f4f3ef",
      bodyStroke: "rgba(48, 52, 58, 0.14)",
      fin: "rgba(42, 48, 58, 0.19)",
      dorsal: "rgba(42, 48, 58, 0.38)",
      patchA: "#2b313b",
      patchB: "#df5132",
      eye: "#171a21",
    },
  ],
  dark: [
    {
      body: "#eef1f5",
      bodyStroke: "rgba(255, 255, 255, 0.12)",
      fin: "rgba(244, 114, 74, 0.34)",
      dorsal: "rgba(244, 114, 74, 0.54)",
      patchA: "#f26b44",
      patchB: "#e0552e",
      eye: "#0b0e14",
    },
    {
      body: "#dbe7f5",
      bodyStroke: "rgba(191, 219, 254, 0.14)",
      fin: "rgba(245, 124, 82, 0.36)",
      dorsal: "rgba(96, 165, 250, 0.54)",
      patchA: "#60a5fa",
      patchB: "#3b82f6",
      eye: "#081224",
    },
    {
      body: "#f5cc64",
      bodyStroke: "rgba(254, 240, 138, 0.18)",
      fin: "rgba(250, 204, 82, 0.36)",
      dorsal: "rgba(217, 150, 32, 0.52)",
      patchA: "#e09a26",
      patchB: "#fef09b",
      eye: "#1a1204",
    },
    {
      body: "#e9ecf0",
      bodyStroke: "rgba(255, 255, 255, 0.13)",
      fin: "rgba(148, 163, 184, 0.28)",
      dorsal: "rgba(148, 163, 184, 0.44)",
      patchA: "#334155",
      patchB: "#f26444",
      eye: "#090c12",
    },
  ],
};

const PAD_VEIN_COLOR: Record<"light" | "dark", string> = {
  light: "rgba(255, 255, 255, 0.38)",
  dark: "rgba(167, 214, 186, 0.15)",
};

// Authentic acuminate lotus petal geometry (narrow base -> plump cupped waist -> softly pointed crown)
const LOTUS_PETAL_OUTER =
  "M 0 -1.5 C -5.4 -4.5 -8.5 -12.6 -5.6 -19.2 C -3.6 -22.8 -1.4 -24.4 0 -25.6 C 1.4 -24.4 3.6 -22.8 5.6 -19.2 C 8.5 -12.6 5.4 -4.5 0 -1.5 Z";
const LOTUS_PETAL_MID =
  "M 0 -1.5 C -4.6 -4.2 -7.2 -11.4 -4.8 -17.4 C -3.0 -20.6 -1.1 -22.2 0 -23.2 C 1.1 -22.2 3.0 -20.6 4.8 -17.4 C 7.2 -11.4 4.6 -4.2 0 -1.5 Z";
const LOTUS_PETAL_INNER =
  "M 0 -1.2 C -3.7 -3.4 -5.6 -9.4 -3.6 -14.2 C -2.2 -16.8 -0.8 -18.1 0 -19 C 0.8 -18.1 2.2 -16.8 3.6 -14.2 C 5.6 -9.4 3.7 -3.4 0 -1.2 Z";

// Tapered sunlit specular crescent along a radius-93 liquid wave crest (thick in middle, razor-sharp tips)
const CRESCENT_HIGHLIGHT =
  "M -91.6 -16.1 A 86 86 0 0 1 -16.1 -91.6 A 100 100 0 0 0 -91.6 -16.1 Z";
const CRESCENT_SECONDARY =
  "M -88.2 -29.4 A 88 88 0 0 1 -29.4 -88.2 A 97 97 0 0 0 -88.2 -29.4 Z";

const BODY_NODES = 7;
const BODY_HALF_WIDTH = [3.6, 8.9, 9.3, 7.6, 5.2, 2.9, 1.25] as const;
const SWIM_WAVE_AMP = [0.55, 0.25, 0.85, 1.9, 3.2, 4.7, 6.2] as const;
const RIPPLE_POOL_SIZE = 16;
const KOI_AVOID_RADIUS = 108;
const COLOR_TRANSITION = "fill 450ms ease, stroke 450ms ease";

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function r1(n: number): string {
  return n.toFixed(1);
}

function smoothClosedPath(pts: Vec2[]): string {
  const n = pts.length;
  if (n < 3) return "";
  const firstMidX = (pts[n - 1].x + pts[0].x) * 0.5;
  const firstMidY = (pts[n - 1].y + pts[0].y) * 0.5;
  let d = `M ${r1(firstMidX)} ${r1(firstMidY)}`;
  for (let i = 0; i < n; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const midX = (curr.x + next.x) * 0.5;
    const midY = (curr.y + next.y) * 0.5;
    d += ` Q ${r1(curr.x)} ${r1(curr.y)} ${r1(midX)} ${r1(midY)}`;
  }
  return `${d} Z`;
}

function createLilyPadPaths(
  radius: number,
  notchAngle: number,
  rand: () => number,
) {
  const steps = 28;
  const notchHalf = 0.22;
  const pts: Vec2[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = notchAngle + notchHalf + t * (Math.PI * 2 - notchHalf * 2);
    const organic =
      1 +
      Math.sin(a * 3 + notchAngle) * 0.035 +
      Math.cos(a * 5 - notchAngle) * 0.02 +
      (rand() - 0.5) * 0.012;
    const rr = radius * organic;
    pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr });
  }

  let d = `M 0 0 L ${r1(pts[0].x)} ${r1(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const mx = (prev.x + curr.x) * 0.5;
    const my = (prev.y + curr.y) * 0.5;
    d += ` Q ${r1(prev.x)} ${r1(prev.y)} ${r1(mx)} ${r1(my)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${r1(last.x)} ${r1(last.y)} Z`;

  let veinsPath = "";
  const veinCount = 7;
  for (let v = 0; v < veinCount; v++) {
    const vt = (v + 0.5) / veinCount;
    const va =
      notchAngle +
      notchHalf +
      0.28 +
      vt * (Math.PI * 2 - (notchHalf + 0.28) * 2);
    const vr = radius * (0.68 + (v % 2) * 0.1);
    const bend = (v % 2 === 0 ? 1 : -1) * radius * 0.06;
    const cx = Math.cos(va) * vr * 0.52 - Math.sin(va) * bend;
    const cy = Math.sin(va) * vr * 0.52 + Math.cos(va) * bend;
    veinsPath += `M 0 0 Q ${r1(cx)} ${r1(cy)} ${r1(Math.cos(va) * vr)} ${r1(Math.sin(va) * vr)} `;
  }

  // Place 1–2 tiny vector dew droplets away from the cleft
  const dews: DewDrop[] = [];
  if (radius > 34) {
    const da = notchAngle + Math.PI * (0.75 + rand() * 0.55);
    const dr = radius * (0.42 + rand() * 0.22);
    dews.push({
      x: Math.cos(da) * dr,
      y: Math.sin(da) * dr,
      r: 1.9 + rand() * 1.1,
    });
    if (rand() > 0.45) {
      const da2 = da + 0.32;
      dews.push({
        x: Math.cos(da2) * (dr * 0.78),
        y: Math.sin(da2) * (dr * 0.78),
        r: 1.2 + rand() * 0.6,
      });
    }
  }

  return { path: d, veinsPath: veinsPath.trim(), dews };
}

/**
 * Theme-independent deterministic pond layout so toggling Dark <-> Light never shifts elements.
 */
function buildPondLayout(width: number, height: number): PondLayout {
  const rand = seededRandom(3187);
  const scale = Math.min(1.15, Math.max(0.68, Math.min(width, height) / 760));

  const anchors: {
    nx: number;
    ny: number;
    r: number;
    colorIdx: number;
    lotusKind?: "bloom" | "bud";
  }[] = [
    // Bottom-left cluster
    { nx: 0.05, ny: 0.91, r: 58, colorIdx: 1 },
    { nx: 0.135, ny: 0.94, r: 48, colorIdx: 2, lotusKind: "bloom" },
    { nx: 0.02, ny: 0.77, r: 36, colorIdx: 0 },
    { nx: 0.2, ny: 0.88, r: 28, colorIdx: 3 },
    // Top-right cluster
    { nx: 0.95, ny: 0.1, r: 56, colorIdx: 1, lotusKind: "bloom" },
    { nx: 0.865, ny: 0.055, r: 40, colorIdx: 2 },
    { nx: 0.975, ny: 0.23, r: 33, colorIdx: 0, lotusKind: "bud" },
    { nx: 0.83, ny: 0.155, r: 24, colorIdx: 3 },
    // Lower-right accent
    { nx: 0.94, ny: 0.93, r: 42, colorIdx: 0 },
    { nx: 0.875, ny: 0.965, r: 27, colorIdx: 2, lotusKind: "bud" },
  ];

  const pads: LilyPadData[] = anchors.map((a, idx) => {
    const radius = a.r * scale;
    const notchAngle = rand() * Math.PI * 2;
    const { path, veinsPath, dews } = createLilyPadPaths(
      radius,
      notchAngle,
      rand,
    );

    return {
      id: idx,
      x: a.nx * width + (rand() - 0.5) * 14,
      y: a.ny * height + (rand() - 0.5) * 14,
      radius,
      rotation: (rand() - 0.5) * 24,
      notchAngle,
      colorIdx: a.colorIdx,
      lotusKind: a.lotusKind ?? "none",
      lotusRot: rand() * 360,
      phase: rand() * Math.PI * 2,
      path,
      veinsPath,
      dews,
    };
  });

  // Subtle floating water-surface caustic light ribbons framing the perimeter
  const causticAnchors = [
    { nx: 0.22, ny: 0.2, rot: -18, sx: 1.25, sy: 0.9 },
    { nx: 0.76, ny: 0.34, rot: 22, sx: 1.05, sy: 0.85 },
    { nx: 0.26, ny: 0.78, rot: 14, sx: 1.15, sy: 0.85 },
    { nx: 0.78, ny: 0.76, rot: -24, sx: 1.2, sy: 0.9 },
    { nx: 0.52, ny: 0.14, rot: 6, sx: 1.35, sy: 0.75 },
  ];

  const caustics: CausticRibbon[] = causticAnchors.map((c, idx) => ({
    id: idx,
    baseX: c.nx * width,
    baseY: c.ny * height,
    rot: c.rot,
    scaleX: c.sx * scale,
    scaleY: c.sy * scale,
    phase: rand() * Math.PI * 2,
    speed: 0.32 + rand() * 0.22,
  }));

  return { width, height, pads, caustics };
}

/** Shared SVG gradients & reusable optical water/lotus/pad definitions */
function PondSvgDefs({ uid, isDark }: { uid: string; isDark: boolean }) {
  // Subtle botanical lily pad radial gradients (center sunlit -> richer leaf margin)
  const padStops = isDark
    ? [
        ["#22382e", "#15251e"],
        ["#294438", "#1a2f26"],
        ["#315243", "#20392e"],
        ["#3b6150", "#274538"],
      ]
    : [
        ["#d7e5d3", "#bcd0b7"],
        ["#bad1b5", "#9ab694"],
        ["#98b792", "#789973"],
        ["#7da078", "#5f825b"],
      ];

  const petalCrease = isDark
    ? "rgba(255, 226, 236, 0.2)"
    : "rgba(196, 128, 148, 0.16)";
  const petalRim = isDark
    ? "rgba(255, 240, 245, 0.12)"
    : "rgba(182, 118, 138, 0.13)";

  return (
    <defs>
      {/* 4 botanical radial lily pad gradients */}
      {padStops.map(([inner, outer], idx) => (
        <radialGradient
          key={idx}
          id={`${uid}-pad-${idx}`}
          cx="42%"
          cy="42%"
          r="66%"
        >
          <stop offset="0%" stopColor={inner} />
          <stop offset="100%" stopColor={outer} />
        </radialGradient>
      ))}

      {/* Dew droplet specular gradient */}
      <radialGradient id={`${uid}-dew`} cx="32%" cy="30%" r="70%">
        <stop
          offset="0%"
          stopColor="#ffffff"
          stopOpacity={isDark ? "0.85" : "0.95"}
        />
        <stop
          offset="55%"
          stopColor={isDark ? "#93c5fd" : "#e2f0e6"}
          stopOpacity={isDark ? "0.35" : "0.55"}
        />
        <stop
          offset="100%"
          stopColor={isDark ? "#1e3a32" : "#4b6b49"}
          stopOpacity={isDark ? "0.45" : "0.28"}
        />
      </radialGradient>

      {/* Optical refracted water ripple wave gradient (soft dual-crest liquid band, zero hard border) */}
      <radialGradient id={`${uid}-ripple-ring`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
        <stop offset="56%" stopColor="#38bdf8" stopOpacity="0" />
        {/* Inner trailing capillary wave */}
        <stop
          offset="63%"
          stopColor={isDark ? "#38bdf8" : "#60a5fa"}
          stopOpacity={isDark ? "0.14" : "0.12"}
        />
        <stop offset="70%" stopColor="#38bdf8" stopOpacity="0" />
        {/* Trough between waves */}
        <stop offset="81%" stopColor="#38bdf8" stopOpacity="0" />
        {/* Primary liquid wave crest with luminous refraction */}
        <stop
          offset="89%"
          stopColor={isDark ? "#60a5fa" : "#3b82f6"}
          stopOpacity={isDark ? "0.22" : "0.15"}
        />
        <stop
          offset="93.5%"
          stopColor={isDark ? "#e0f2fe" : "#93c5fd"}
          stopOpacity={isDark ? "0.42" : "0.28"}
        />
        <stop
          offset="96.5%"
          stopColor={isDark ? "#38bdf8" : "#64748b"}
          stopOpacity={isDark ? "0.16" : "0.1"}
        />
        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
      </radialGradient>

      {/* Subtle water surface caustic shimmer gradient */}
      <linearGradient id={`${uid}-caustic`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop
          offset="0%"
          stopColor={isDark ? "#7dd3fc" : "#93c5fd"}
          stopOpacity="0"
        />
        <stop
          offset="35%"
          stopColor={isDark ? "#bae6fd" : "#93c5fd"}
          stopOpacity={isDark ? "0.14" : "0.13"}
        />
        <stop
          offset="65%"
          stopColor={isDark ? "#e0f2fe" : "#bfdbfe"}
          stopOpacity={isDark ? "0.18" : "0.16"}
        />
        <stop
          offset="100%"
          stopColor={isDark ? "#7dd3fc" : "#93c5fd"}
          stopOpacity="0"
        />
      </linearGradient>

      {/* Soft grounding shadow under lotus blossoms on lily pads */}
      <radialGradient id={`${uid}-lotus-ao`} cx="50%" cy="50%" r="50%">
        <stop
          offset="0%"
          stopColor={isDark ? "#050d0a" : "#27402a"}
          stopOpacity={isDark ? "0.55" : "0.24"}
        />
        <stop
          offset="65%"
          stopColor={isDark ? "#050d0a" : "#27402a"}
          stopOpacity={isDark ? "0.16" : "0.08"}
        />
        <stop offset="100%" stopColor="#000000" stopOpacity="0" />
      </radialGradient>

      {/* 3-tier botanical lotus petal gradients (warm ivory base -> delicate blush -> rose crown) */}
      <linearGradient
        id={`${uid}-lotus-outer`}
        x1="0%"
        y1="100%"
        x2="0%"
        y2="0%"
      >
        <stop offset="0%" stopColor={isDark ? "#edd4b4" : "#f7ebd6"} />
        <stop offset="32%" stopColor={isDark ? "#f6dde6" : "#fceef2"} />
        <stop offset="72%" stopColor={isDark ? "#f0a9c0" : "#f2b8cb"} />
        <stop offset="100%" stopColor={isDark ? "#e07b9d" : "#df84a3"} />
      </linearGradient>

      <linearGradient id={`${uid}-lotus-mid`} x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stopColor={isDark ? "#f7e6c4" : "#fcf4e1"} />
        <stop offset="38%" stopColor={isDark ? "#fdf2f6" : "#fff8fa"} />
        <stop offset="76%" stopColor={isDark ? "#f7bfd2" : "#f7cad9"} />
        <stop offset="100%" stopColor={isDark ? "#e88fad" : "#e696b2"} />
      </linearGradient>

      <linearGradient
        id={`${uid}-lotus-inner`}
        x1="0%"
        y1="100%"
        x2="0%"
        y2="0%"
      >
        <stop offset="0%" stopColor={isDark ? "#fae5a6" : "#fcefbd"} />
        <stop offset="42%" stopColor="#ffffff" />
        <stop offset="82%" stopColor={isDark ? "#fce3ec" : "#fde8ef"} />
        <stop offset="100%" stopColor={isDark ? "#f0abc3" : "#eea9c0"} />
      </linearGradient>

      {/* Domed lotus seed receptacle (pistachio-gold center) */}
      <radialGradient id={`${uid}-lotus-pod`} cx="38%" cy="35%" r="70%">
        <stop offset="0%" stopColor={isDark ? "#fde996" : "#fae07c"} />
        <stop offset="58%" stopColor={isDark ? "#d9b44a" : "#d8ae3a"} />
        <stop offset="100%" stopColor={isDark ? "#9b8532" : "#9c8730"} />
      </radialGradient>

      {/* Reusable Sculpted Full Lotus Blossom */}
      <g id={`${uid}-lotus-bloom`}>
        {/* Soft resting contact depth on the lily pad */}
        <circle cx="1.5" cy="2" r="24" fill={`url(#${uid}-lotus-ao)`} />

        {/* Outer tier: 8 broad cupped lotus petals */}
        {Array.from({ length: 8 }, (_, p) => (
          <g key={`o-${p}`} transform={`rotate(${p * 45})`}>
            <path
              d={LOTUS_PETAL_OUTER}
              fill={`url(#${uid}-lotus-outer)`}
              stroke={petalRim}
              strokeWidth="0.45"
              strokeLinejoin="round"
            />
            <path
              d="M 0 -4.5 L 0 -20.5"
              stroke={petalCrease}
              strokeWidth="0.45"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Middle tier: 8 staggered petals catching light */}
        {Array.from({ length: 8 }, (_, p) => (
          <g key={`m-${p}`} transform={`rotate(${p * 45 + 22.5})`}>
            <path
              d={LOTUS_PETAL_MID}
              fill={`url(#${uid}-lotus-mid)`}
              stroke={petalRim}
              strokeWidth="0.42"
              strokeLinejoin="round"
            />
            <path
              d="M 0 -4 L 0 -17.8"
              stroke={petalCrease}
              strokeWidth="0.4"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Inner upright crown: 6 bright ivory-blush petals */}
        {Array.from({ length: 6 }, (_, p) => (
          <g key={`i-${p}`} transform={`rotate(${p * 60 + 15})`}>
            <path
              d={LOTUS_PETAL_INNER}
              fill={`url(#${uid}-lotus-inner)`}
              stroke={petalRim}
              strokeWidth="0.38"
              strokeLinejoin="round"
            />
          </g>
        ))}

        {/* Delicate golden stamen halo radiating around the seed pod */}
        {Array.from({ length: 16 }, (_, s) => {
          const a = (s / 16) * Math.PI * 2 + 0.1;
          const rIn = 4.4;
          const rOut = s % 2 === 0 ? 8.1 : 6.9;
          return (
            <g key={`st-${s}`}>
              <line
                x1={r1(Math.cos(a) * rIn)}
                y1={r1(Math.sin(a) * rIn)}
                x2={r1(Math.cos(a) * rOut)}
                y2={r1(Math.sin(a) * rOut)}
                stroke={isDark ? "#fcd970" : "#dfb038"}
                strokeWidth="0.55"
                strokeLinecap="round"
                strokeOpacity="0.85"
              />
              <circle
                cx={r1(Math.cos(a) * rOut)}
                cy={r1(Math.sin(a) * rOut)}
                r={s % 2 === 0 ? 0.78 : 0.6}
                fill={isDark ? "#fef08a" : "#e8a825"}
              />
            </g>
          );
        })}

        {/* Central domed lotus seed pod + recessed seed dimples */}
        <circle cx="0" cy="0" r="4.6" fill={`url(#${uid}-lotus-pod)`} />
        {Array.from({ length: 6 }, (_, d) => {
          const a = (d / 6) * Math.PI * 2 + 0.4;
          return (
            <circle
              key={`sd-${d}`}
              cx={r1(Math.cos(a) * 2.4)}
              cy={r1(Math.sin(a) * 2.4)}
              r="0.65"
              fill={isDark ? "#5c4d18" : "#78621c"}
              fillOpacity="0.55"
            />
          );
        })}
        <circle
          cx="0"
          cy="0"
          r="0.7"
          fill={isDark ? "#5c4d18" : "#78621c"}
          fillOpacity="0.5"
        />
      </g>

      {/* Reusable Half-Open Lotus Bud (botanical accent for smaller pads) */}
      <g id={`${uid}-lotus-bud`}>
        <circle cx="1" cy="1.5" r="14" fill={`url(#${uid}-lotus-ao)`} />
        <g transform="rotate(-34) scale(0.68)">
          <path
            d={LOTUS_PETAL_OUTER}
            fill={`url(#${uid}-lotus-outer)`}
            stroke={petalRim}
            strokeWidth="0.45"
          />
        </g>
        <g transform="rotate(34) scale(0.68)">
          <path
            d={LOTUS_PETAL_OUTER}
            fill={`url(#${uid}-lotus-outer)`}
            stroke={petalRim}
            strokeWidth="0.45"
          />
        </g>
        <g transform="rotate(-14) scale(0.66)">
          <path
            d={LOTUS_PETAL_MID}
            fill={`url(#${uid}-lotus-mid)`}
            stroke={petalRim}
            strokeWidth="0.42"
          />
        </g>
        <g transform="rotate(14) scale(0.66)">
          <path
            d={LOTUS_PETAL_MID}
            fill={`url(#${uid}-lotus-mid)`}
            stroke={petalRim}
            strokeWidth="0.42"
          />
        </g>
        <g transform="scale(0.66)">
          <path
            d={LOTUS_PETAL_INNER}
            fill={`url(#${uid}-lotus-inner)`}
            stroke={petalRim}
            strokeWidth="0.4"
          />
        </g>
        <path
          d="M -6.2 -0.5 C -4.4 4.2 4.4 4.2 6.2 -0.5 C 3.2 1.8 -3.2 1.8 -6.2 -0.5 Z"
          fill={isDark ? "#2d4e40" : "#6c8d68"}
        />
      </g>

      {/* Reusable Optical Water Ripple Group (radial liquid ring + tapered specular glints) */}
      <g id={`${uid}-optical-ripple`}>
        <circle cx="0" cy="0" r="100" fill={`url(#${uid}-ripple-ring)`} />
        {/* Sunlit upper-left liquid crest glint */}
        <path
          d={CRESCENT_HIGHLIGHT}
          fill={isDark ? "#e0f2fe" : "#ffffff"}
          fillOpacity={isDark ? "0.52" : "0.78"}
        />
        {/* Subtle opposing water-trough refraction tint */}
        <path
          d={CRESCENT_SECONDARY}
          transform="rotate(180)"
          fill={isDark ? "#38bdf8" : "#3b82f6"}
          fillOpacity={isDark ? "0.28" : "0.22"}
        />
        {/* Trailing inner capillary wave specular highlight */}
        <path
          d={CRESCENT_SECONDARY}
          transform="scale(0.67) rotate(14)"
          fill={isDark ? "#bae6fd" : "#60a5fa"}
          fillOpacity={isDark ? "0.3" : "0.2"}
        />
      </g>
    </defs>
  );
}

/** Updates articulated 7-node koi body, fins, markings, and subtle submerged depth silhouette */
function updateKoiSvg(koi: KoiState, dom: KoiDomNodes | undefined) {
  if (!dom) return;

  const { nodes, scale, swimPhase, patchSide } = koi;
  const n = nodes.length;

  const vis: Vec2[] = new Array(n);
  const tangents: Vec2[] = new Array(n);
  const normals: Vec2[] = new Array(n);

  for (let i = 0; i < n; i++) {
    const prev = i === 0 ? nodes[0] : nodes[i - 1];
    const next = i === n - 1 ? nodes[n - 1] : nodes[i + 1];
    const fx = prev.x - next.x;
    const fy = prev.y - next.y;
    const len = Math.hypot(fx, fy) || 1;
    const nx = -fy / len;
    const ny = fx / len;

    const sway = Math.sin(swimPhase - i * 0.78) * SWIM_WAVE_AMP[i] * scale;
    vis[i] = { x: nodes[i].x + nx * sway, y: nodes[i].y + ny * sway };
  }

  for (let i = 0; i < n; i++) {
    const prev = i === 0 ? vis[0] : vis[i - 1];
    const next = i === n - 1 ? vis[n - 1] : vis[i + 1];
    const fx = prev.x - next.x;
    const fy = prev.y - next.y;
    const len = Math.hypot(fx, fy) || 1;
    tangents[i] = { x: fx / len, y: fy / len };
    normals[i] = { x: -fy / len, y: fx / len };
  }

  const leftPts: Vec2[] = new Array(n);
  const rightPts: Vec2[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const hw = BODY_HALF_WIDTH[i] * scale;
    leftPts[i] = {
      x: vis[i].x + normals[i].x * hw,
      y: vis[i].y + normals[i].y * hw,
    };
    rightPts[i] = {
      x: vis[i].x - normals[i].x * hw,
      y: vis[i].y - normals[i].y * hw,
    };
  }

  const snout: Vec2 = {
    x: vis[0].x + tangents[0].x * (5.2 * scale),
    y: vis[0].y + tangents[0].y * (5.2 * scale),
  };

  const bodyPath = smoothClosedPath([
    snout,
    ...leftPts,
    ...rightPts.slice().reverse(),
  ]);

  if (dom.body) dom.body.setAttribute("d", bodyPath);
  if (dom.depthBody) dom.depthBody.setAttribute("d", bodyPath);

  // Caudal (tail) fin
  const tailBase = vis[n - 1];
  const backX = -tangents[n - 1].x;
  const backY = -tangents[n - 1].y;
  const tnx = normals[n - 1].x;
  const tny = normals[n - 1].y;

  const tailLag = Math.sin(swimPhase - n * 0.78 - 0.55) * 4.4 * scale;
  const lobeLen = 19.5 * scale;
  const lobeSpread = 9.2 * scale;
  const notchLen = 10.5 * scale;

  const topTipX = tailBase.x + backX * lobeLen + tnx * (lobeSpread + tailLag);
  const topTipY = tailBase.y + backY * lobeLen + tny * (lobeSpread + tailLag);
  const botTipX = tailBase.x + backX * lobeLen + tnx * (-lobeSpread + tailLag);
  const botTipY = tailBase.y + backY * lobeLen + tny * (-lobeSpread + tailLag);
  const notchX = tailBase.x + backX * notchLen + tnx * (tailLag * 0.6);
  const notchY = tailBase.y + backY * notchLen + tny * (tailLag * 0.6);

  const cTopX =
    tailBase.x +
    backX * (lobeLen * 0.45) +
    tnx * (lobeSpread * 0.9 + tailLag * 0.35);
  const cTopY =
    tailBase.y +
    backY * (lobeLen * 0.45) +
    tny * (lobeSpread * 0.9 + tailLag * 0.35);
  const cBotX =
    tailBase.x +
    backX * (lobeLen * 0.45) +
    tnx * (-lobeSpread * 0.9 + tailLag * 0.35);
  const cBotY =
    tailBase.y +
    backY * (lobeLen * 0.45) +
    tny * (-lobeSpread * 0.9 + tailLag * 0.35);

  const tailPath = `M ${r1(leftPts[n - 2].x)} ${r1(leftPts[n - 2].y)} Q ${r1(cTopX)} ${r1(cTopY)} ${r1(topTipX)} ${r1(topTipY)} Q ${r1(notchX + tnx * 1.4 * scale)} ${r1(notchY + tny * 1.4 * scale)} ${r1(notchX)} ${r1(notchY)} Q ${r1(notchX - tnx * 1.4 * scale)} ${r1(notchY - tny * 1.4 * scale)} ${r1(botTipX)} ${r1(botTipY)} Q ${r1(cBotX)} ${r1(cBotY)} ${r1(rightPts[n - 2].x)} ${r1(rightPts[n - 2].y)} Z`;

  if (dom.tail) dom.tail.setAttribute("d", tailPath);
  if (dom.depthTail) dom.depthTail.setAttribute("d", tailPath);

  const buildSideFin = (
    nodeIdx: number,
    side: 1 | -1,
    len: number,
    width: number,
    fanOffset: number,
  ) => {
    const base = vis[nodeIdx];
    const tx = tangents[nodeIdx].x;
    const ty = tangents[nodeIdx].y;
    const nx = normals[nodeIdx].x * side;
    const ny = normals[nodeIdx].y * side;

    const anchorHW = BODY_HALF_WIDTH[nodeIdx] * 0.74 * scale;
    const ax = base.x + nx * anchorHW;
    const ay = base.y + ny * anchorHW;

    const fan = Math.sin(swimPhase * 0.5 + fanOffset) * 0.16;
    const tipX = ax + nx * (len * (0.9 + fan)) - tx * (len * 0.72);
    const tipY = ay + ny * (len * (0.9 + fan)) - ty * (len * 0.72);

    const leadX = ax + nx * (len * 0.72) + tx * (width * 0.36);
    const leadY = ay + ny * (len * 0.72) + ty * (width * 0.36);
    const trailX = ax + nx * (len * 0.28) - tx * (len * 0.92);
    const trailY = ay + ny * (len * 0.28) - ty * (len * 0.92);
    const rootBackX = ax - tx * (width * 0.75);
    const rootBackY = ay - ty * (width * 0.75);

    return `M ${r1(ax)} ${r1(ay)} Q ${r1(leadX)} ${r1(leadY)} ${r1(tipX)} ${r1(tipY)} Q ${r1(trailX)} ${r1(trailY)} ${r1(rootBackX)} ${r1(rootBackY)} Z`;
  };

  if (dom.leftPec) {
    dom.leftPec.setAttribute(
      "d",
      buildSideFin(1, 1, 14.5 * scale, 7.5 * scale, 0),
    );
  }
  if (dom.rightPec) {
    dom.rightPec.setAttribute(
      "d",
      buildSideFin(1, -1, 14.5 * scale, 7.5 * scale, 0.8),
    );
  }
  if (dom.leftPelv) {
    dom.leftPelv.setAttribute(
      "d",
      buildSideFin(3, 1, 8.2 * scale, 4.5 * scale, 1.4),
    );
  }
  if (dom.rightPelv) {
    dom.rightPelv.setAttribute(
      "d",
      buildSideFin(3, -1, 8.2 * scale, 4.5 * scale, 2.2),
    );
  }

  const buildPatch = (startIdx: number, endIdx: number, biasSide: number) => {
    const pts: Vec2[] = [];
    const lead = vis[startIdx];
    pts.push({
      x:
        lead.x +
        tangents[startIdx].x * (3.2 * scale) +
        normals[startIdx].x * (biasSide * 1.4 * scale),
      y:
        lead.y +
        tangents[startIdx].y * (3.2 * scale) +
        normals[startIdx].y * (biasSide * 1.4 * scale),
    });

    for (let i = startIdx; i <= endIdx; i++) {
      const hw = BODY_HALF_WIDTH[i] * (biasSide > 0 ? 0.8 : 0.56) * scale;
      pts.push({
        x: vis[i].x + normals[i].x * hw,
        y: vis[i].y + normals[i].y * hw,
      });
    }

    const tailEnd = vis[endIdx];
    pts.push({
      x:
        tailEnd.x -
        tangents[endIdx].x * (2.6 * scale) +
        normals[endIdx].x * (biasSide * 1.0 * scale),
      y:
        tailEnd.y -
        tangents[endIdx].y * (2.6 * scale) +
        normals[endIdx].y * (biasSide * 1.0 * scale),
    });

    for (let i = endIdx; i >= startIdx; i--) {
      const hw = BODY_HALF_WIDTH[i] * (biasSide < 0 ? 0.8 : 0.54) * scale;
      pts.push({
        x: vis[i].x - normals[i].x * hw,
        y: vis[i].y - normals[i].y * hw,
      });
    }

    return smoothClosedPath(pts);
  };

  if (dom.patchA) dom.patchA.setAttribute("d", buildPatch(0, 2, patchSide));
  if (dom.patchB) dom.patchB.setAttribute("d", buildPatch(3, 4, -patchSide));

  if (dom.dorsal) {
    const lag = Math.sin(swimPhase - 2.4) * 2.1 * scale;
    const d = `M ${r1(vis[1].x)} ${r1(vis[1].y)} Q ${r1(vis[2].x + normals[2].x * lag)} ${r1(vis[2].y + normals[2].y * lag)} ${r1(vis[3].x + normals[3].x * lag * 0.8)} ${r1(vis[3].y + normals[3].y * lag * 0.8)} T ${r1(vis[4].x + normals[4].x * lag * 0.4)} ${r1(vis[4].y + normals[4].y * lag * 0.4)}`;
    dom.dorsal.setAttribute("d", d);
  }

  const eyeDist = 4.2 * scale;
  const eyeFwd = 0.8 * scale;
  if (dom.eyeL) {
    dom.eyeL.setAttribute(
      "cx",
      r1(vis[0].x + tangents[0].x * eyeFwd + normals[0].x * eyeDist),
    );
    dom.eyeL.setAttribute(
      "cy",
      r1(vis[0].y + tangents[0].y * eyeFwd + normals[0].y * eyeDist),
    );
  }
  if (dom.eyeR) {
    dom.eyeR.setAttribute(
      "cx",
      r1(vis[0].x + tangents[0].x * eyeFwd - normals[0].x * eyeDist),
    );
    dom.eyeR.setAttribute(
      "cy",
      r1(vis[0].y + tangents[0].y * eyeFwd - normals[0].y * eyeDist),
    );
  }
}

export function KoiPondBackground({
  theme = "light",
  koiCount = 4,
  quietCenter = true,
  position = "absolute",
  className = "",
}: KoiPondBackgroundProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");

  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  // Commit-phase DOM registries (zero render-time ref reads)
  const koiElsRef = useRef<KoiDomNodes[]>([]);
  const padElsRef = useRef<(SVGGElement | null)[]>([]);
  const rippleElsRef = useRef<(SVGGElement | null)[]>([]);
  const causticElsRef = useRef<(SVGGElement | null)[]>([]);

  const rawCursorX = useMotionValue(-9999);
  const rawCursorY = useMotionValue(-9999);
  const springCursorX = useSpring(rawCursorX, {
    stiffness: 170,
    damping: 22,
    mass: 0.45,
  });
  const springCursorY = useSpring(rawCursorY, {
    stiffness: 170,
    damping: 22,
    mass: 0.45,
  });

  const clampedKoi = Math.max(2, Math.min(6, koiCount));
  const koiPalettes = KOI_PALETTES[theme];
  const veinColor = PAD_VEIN_COLOR[theme];
  const isDark = theme === "dark";

  const koiConfigs = useMemo(
    () =>
      Array.from({ length: clampedKoi }, (_, i) => ({
        id: i,
        scale: [0.98, 0.88, 0.92, 0.84, 0.9, 0.82][i % 6],
        palette: koiPalettes[i % koiPalettes.length],
      })),
    [clampedKoi, koiPalettes],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || window.innerWidth));
      const h = Math.max(360, Math.round(rect.height || window.innerHeight));
      setViewport((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h },
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Theme-independent pond layout — switching dark/light never shifts pads or resets koi!
  const layout = useMemo(
    () =>
      viewport.width > 0 && viewport.height > 0
        ? buildPondLayout(viewport.width, viewport.height)
        : null,
    [viewport.width, viewport.height],
  );

  useEffect(() => {
    if (!layout) return;
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const { width, height, pads, caustics } = layout;
    const cx = width * 0.5;
    const cy = height * 0.5;

    const padSprings: PadSpring[] = pads.map(() => ({
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      rotVel: 0,
    }));

    const ripples: RippleState[] = Array.from(
      { length: RIPPLE_POOL_SIZE },
      () => ({
        active: false,
        x: 0,
        y: 0,
        age: 0,
        duration: 1.7,
        maxRadius: 90,
        strength: 0.7,
        rot: 0,
      }),
    );
    let nextRippleIdx = 0;

    const spawnRipple = (
      x: number,
      y: number,
      maxRadius: number,
      duration: number,
      strength: number,
    ) => {
      const slot = ripples[nextRippleIdx];
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.age = 0;
      slot.duration = duration;
      slot.maxRadius = maxRadius;
      slot.strength = strength;
      // Subtle random light angle variation while staying mostly top-left lit
      slot.rot = (Math.random() - 0.5) * 28;
      nextRippleIdx = (nextRippleIdx + 1) % RIPPLE_POOL_SIZE;
    };

    const pickPerimeterWaypoint = (angle: number) => {
      const rx = width * (quietCenter ? 0.39 : 0.34);
      const ry = height * (quietCenter ? 0.37 : 0.32);
      const radialJitter = 0.86 + Math.random() * 0.22;
      return {
        x: Math.max(
          70,
          Math.min(width - 70, cx + Math.cos(angle) * rx * radialJitter),
        ),
        y: Math.max(
          70,
          Math.min(height - 70, cy + Math.sin(angle) * ry * radialJitter),
        ),
      };
    };

    const scales = [0.98, 0.88, 0.92, 0.84, 0.9, 0.82];
    const koiList: KoiState[] = Array.from({ length: clampedKoi }, (_, i) => {
      const scale = scales[i % scales.length];
      const segLen = 9.6 * scale;
      const startAngle = (i / clampedKoi) * Math.PI * 2 + 0.35;
      const orbitDir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const startPt = pickPerimeterWaypoint(startAngle);
      const heading = startAngle + orbitDir * (Math.PI * 0.5);

      const nodes: Vec2[] = Array.from({ length: BODY_NODES }, (_, k) => ({
        x: startPt.x - Math.cos(heading) * segLen * k,
        y: startPt.y - Math.sin(heading) * segLen * k,
      }));

      const nextPt = pickPerimeterWaypoint(startAngle + orbitDir * 0.95);

      return {
        scale,
        segLen,
        nodes,
        heading,
        baseSpeed: 42 + (i % 3) * 8,
        burstSpeed: 0,
        swimPhase: i * 1.9,
        orbitAngle: startAngle + orbitDir * 0.95,
        orbitDir,
        targetX: nextPt.x,
        targetY: nextPt.y,
        waypointTimer: 3 + i * 0.9,
        wakeTimer: 0.5 + i * 0.35,
        patchSide: i % 2 === 0 ? 1 : -1,
      };
    });

    // Apply initial poses synchronously on mount
    for (let i = 0; i < koiList.length; i++) {
      updateKoiSvg(koiList[i], koiElsRef.current[i]);
    }
    for (let i = 0; i < caustics.length; i++) {
      const c = caustics[i];
      const el = causticElsRef.current[i];
      if (el) {
        el.style.transform = `translate3d(${r1(c.baseX)}px, ${r1(c.baseY)}px, 0) rotate(${r1(c.rot)}deg) scale(${c.scaleX.toFixed(2)}, ${c.scaleY.toFixed(2)})`;
      }
    }

    const pointer = { active: false, lastRippleX: -9999, lastRippleY: -9999 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < 0 || ny < 0 || nx > rect.width || ny > rect.height) {
        pointer.active = false;
        return;
      }

      if (!pointer.active) {
        rawCursorX.jump(nx);
        rawCursorY.jump(ny);
        springCursorX.jump(nx);
        springCursorY.jump(ny);
        pointer.lastRippleX = nx;
        pointer.lastRippleY = ny;
      } else {
        rawCursorX.set(nx);
        rawCursorY.set(ny);
      }

      pointer.active = true;

      // Soft refracted wake wave every ~62px of cursor glide
      if (
        !prefersReducedMotion &&
        Math.hypot(nx - pointer.lastRippleX, ny - pointer.lastRippleY) > 62
      ) {
        spawnRipple(nx, ny, 48 + Math.random() * 18, 1.35, 0.62);
        pointer.lastRippleX = nx;
        pointer.lastRippleY = ny;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("button, a, input, textarea, [role='button']"))
        return;

      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < 0 || ny < 0 || nx > rect.width || ny > rect.height) return;

      // Staggered optical wave train on water tap
      spawnRipple(nx, ny, 132, 1.9, 1);
      window.setTimeout(() => spawnRipple(nx, ny, 92, 1.6, 0.72), 140);

      for (const koi of koiList) {
        const head = koi.nodes[0];
        const dist = Math.hypot(head.x - nx, head.y - ny);
        if (dist < 240) {
          koi.burstSpeed = Math.min(95, koi.burstSpeed + 68);
          const awayAngle = Math.atan2(head.y - ny, head.x - nx);
          koi.targetX = Math.max(
            75,
            Math.min(width - 75, head.x + Math.cos(awayAngle) * 190),
          );
          koi.targetY = Math.max(
            75,
            Math.min(height - 75, head.y + Math.sin(awayAngle) * 190),
          );
          koi.waypointTimer = 2.6;
        }
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    let isHidden = document.hidden;
    const onVisibilityChange = () => {
      isHidden = document.hidden;
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    let rafId = 0;
    const start = performance.now();
    let prevNow = start;
    let ambientRippleTimer = 1.5;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (isHidden) return;

      const dt = Math.min(0.032, Math.max(0.004, (now - prevNow) * 0.001));
      prevNow = now;
      const t = prefersReducedMotion ? 0 : (now - start) * 0.001;

      const px = springCursorX.get();
      const py = springCursorY.get();
      const pvx = springCursorX.getVelocity();
      const pvy = springCursorY.getVelocity();

      // 1. Gently drift subtle water-surface caustic light ribbons
      if (!prefersReducedMotion) {
        for (let i = 0; i < caustics.length; i++) {
          const c = caustics[i];
          const el = causticElsRef.current[i];
          if (!el) continue;

          const ox = Math.sin(t * c.speed + c.phase) * 18;
          const oy = Math.cos(t * c.speed * 0.8 + c.phase * 1.2) * 12;
          const breathX = c.scaleX * (1 + Math.sin(t * 0.55 + c.phase) * 0.1);
          const breathY = c.scaleY * (1 + Math.cos(t * 0.48 + c.phase) * 0.14);
          const shimmer = 0.45 + 0.55 * Math.sin(t * 0.65 + c.phase * 1.4);

          el.style.transform = `translate3d(${(c.baseX + ox).toFixed(1)}px, ${(c.baseY + oy).toFixed(1)}px, 0) rotate(${(c.rot + Math.sin(t * 0.3 + c.phase) * 4).toFixed(1)}deg) scale(${breathX.toFixed(3)}, ${breathY.toFixed(3)})`;
          el.style.opacity = shimmer.toFixed(3);
        }

        // Occasional calm surface disturbance near the perimeter
        ambientRippleTimer -= dt;
        if (ambientRippleTimer <= 0) {
          ambientRippleTimer = 2.6 + Math.random() * 2.4;
          const corner = Math.random() > 0.5;
          const rx = corner
            ? width * (0.08 + Math.random() * 0.24)
            : width * (0.68 + Math.random() * 0.24);
          const ry = corner
            ? height * (0.68 + Math.random() * 0.24)
            : height * (0.08 + Math.random() * 0.26);
          spawnRipple(rx, ry, 68 + Math.random() * 26, 2.0, 0.52);
        }
      }

      // 2. Step articulated koi swimming, separation & steering
      if (!prefersReducedMotion) {
        for (let i = 0; i < koiList.length; i++) {
          const koi = koiList[i];
          const head = koi.nodes[0];

          koi.waypointTimer -= dt;
          const distToTarget = Math.hypot(
            koi.targetX - head.x,
            koi.targetY - head.y,
          );

          if (distToTarget < 72 || koi.waypointTimer <= 0) {
            koi.orbitAngle += koi.orbitDir * (0.85 + Math.random() * 0.7);
            const pt = pickPerimeterWaypoint(koi.orbitAngle);
            koi.targetX = pt.x;
            koi.targetY = pt.y;
            koi.waypointTimer = 4.2 + Math.random() * 2.8;
          }

          let steerX = koi.targetX - head.x;
          let steerY = koi.targetY - head.y;
          const steerLen = Math.hypot(steerX, steerY) || 1;
          steerX /= steerLen;
          steerY /= steerLen;

          if (quietCenter) {
            const dxC = head.x - cx;
            const dyC = head.y - cy;
            const rxC = Math.max(150, width * 0.24);
            const ryC = Math.max(115, height * 0.22);
            const normDist = Math.hypot(dxC / rxC, dyC / ryC);
            if (normDist < 1) {
              const push = (1 - normDist) * 1.45;
              const dLen = Math.hypot(dxC, dyC) || 1;
              steerX += (dxC / dLen) * push;
              steerY += (dyC / dLen) * push;
            }
          }

          for (let j = 0; j < koiList.length; j++) {
            if (j === i) continue;
            const other = koiList[j];
            const midOther = other.nodes[2];
            const dx = head.x - midOther.x;
            const dy = head.y - midOther.y;
            const dist = Math.hypot(dx, dy);
            if (dist < KOI_AVOID_RADIUS && dist > 0.5) {
              const force = Math.pow(1 - dist / KOI_AVOID_RADIUS, 1.5) * 2.6;
              steerX += (dx / dist) * force;
              steerY += (dy / dist) * force;
            }
          }

          if (pointer.active) {
            const dx = head.x - px;
            const dy = head.y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 130 && dist > 0.5) {
              const force = Math.pow(1 - dist / 130, 1.4) * 2.1;
              steerX += (dx / dist) * force;
              steerY += (dy / dist) * force;
              koi.burstSpeed = Math.min(72, koi.burstSpeed + force * 30 * dt);
            }
          }

          const margin = 64;
          if (head.x < margin) steerX += ((margin - head.x) / margin) * 2.4;
          if (head.x > width - margin)
            steerX -= ((head.x - (width - margin)) / margin) * 2.4;
          if (head.y < margin) steerY += ((margin - head.y) / margin) * 2.4;
          if (head.y > height - margin)
            steerY -= ((head.y - (height - margin)) / margin) * 2.4;

          const desiredAngle = Math.atan2(steerY, steerX);
          const diff =
            ((desiredAngle - koi.heading + Math.PI * 3) % (Math.PI * 2)) -
            Math.PI;
          const maxTurn = (1.65 + koi.burstSpeed * 0.015) * dt;
          koi.heading += Math.max(-maxTurn, Math.min(maxTurn, diff * 2.2 * dt));

          koi.burstSpeed *= Math.exp(-dt * 2.1);
          const speed = koi.baseSpeed + koi.burstSpeed;

          head.x += Math.cos(koi.heading) * speed * dt;
          head.y += Math.sin(koi.heading) * speed * dt;

          for (let k = 1; k < BODY_NODES; k++) {
            const prev = koi.nodes[k - 1];
            const curr = koi.nodes[k];
            const dx = curr.x - prev.x;
            const dy = curr.y - prev.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            curr.x = prev.x + (dx / dist) * koi.segLen;
            curr.y = prev.y + (dy / dist) * koi.segLen;
          }

          koi.swimPhase += dt * (4.2 + speed * 0.088);

          // Spawn soft surface wave above koi during swift turns or swim bursts
          koi.wakeTimer -= dt;
          if (
            koi.wakeTimer <= 0 &&
            (koi.burstSpeed > 14 || Math.abs(diff) > 0.72)
          ) {
            koi.wakeTimer = 0.6 + Math.random() * 0.35;
            spawnRipple(head.x, head.y, 44, 1.45, 0.48);
          }

          updateKoiSvg(koi, koiElsRef.current[i]);
        }
      }

      // 3. Step floating corner lily pads
      for (let i = 0; i < pads.length; i++) {
        const pad = pads[i];
        const st = padSprings[i];

        const floatX = prefersReducedMotion
          ? 0
          : Math.sin(t * 0.55 + pad.phase) * 2.4;
        const floatY = prefersReducedMotion
          ? 0
          : Math.cos(t * 0.48 + pad.phase * 1.3) * 2.1;
        const floatRot = prefersReducedMotion
          ? 0
          : Math.sin(t * 0.38 + pad.phase) * 2.6;

        let pushX = 0;
        let pushY = 0;
        let pushRot = 0;

        if (!prefersReducedMotion) {
          if (pointer.active) {
            const dx = pad.x + st.dx - px;
            const dy = pad.y + st.dy - py;
            const dist = Math.hypot(dx, dy);
            const reach = pad.radius + 70;
            if (dist < reach && dist > 1) {
              const k = (1 - dist / reach) * (1 - dist / reach);
              pushX += (dx / dist) * k * 14 + pvx * 0.004 * k;
              pushY += (dy / dist) * k * 14 + pvy * 0.004 * k;
              pushRot += (dx * pvy - dy * pvx) * 0.00018 * k;
            }
          }

          for (let j = 0; j < koiList.length; j++) {
            const head = koiList[j].nodes[1];
            const dx = pad.x + st.dx - head.x;
            const dy = pad.y + st.dy - head.y;
            const dist = Math.hypot(dx, dy);
            const reach = pad.radius + 44;
            if (dist < reach && dist > 1) {
              const k = (1 - dist / reach) * (1 - dist / reach);
              pushX += (dx / dist) * k * 9;
              pushY += (dy / dist) * k * 9;
              pushRot += (j % 2 === 0 ? 1 : -1) * k * 5;
            }
          }
        }

        st.vx += ((floatX + pushX - st.dx) * 14 - st.vx * 4.8) * dt;
        st.vy += ((floatY + pushY - st.dy) * 14 - st.vy * 4.8) * dt;
        st.dx += st.vx * dt;
        st.dy += st.vy * dt;

        st.rotVel +=
          ((floatRot + pushRot - st.rot) * 12 - st.rotVel * 4.4) * dt;
        st.rot += st.rotVel * dt;

        const el = padElsRef.current[i];
        if (el) {
          el.style.transform = `translate3d(${(pad.x + st.dx).toFixed(1)}px, ${(pad.y + st.dy).toFixed(1)}px, 0) rotate(${(pad.rotation + st.rot).toFixed(2)}deg)`;
        }
      }

      // 4. Step GPU-scaled optical water ripples (soft wave band + sunlit crescent glints)
      for (let i = 0; i < RIPPLE_POOL_SIZE; i++) {
        const rip = ripples[i];
        const el = rippleElsRef.current[i];
        if (!el) continue;

        if (!rip.active) {
          el.style.opacity = "0";
          continue;
        }

        rip.age += dt;
        if (rip.age >= rip.duration) {
          rip.active = false;
          el.style.opacity = "0";
          continue;
        }

        const p = rip.age / rip.duration;
        const easeOut = 1 - Math.pow(1 - p, 2.35);
        const scale = (6 + easeOut * rip.maxRadius) / 100;
        const fadeIn = Math.min(1, p * 5);
        const fadeOut = Math.pow(1 - p, 1.75);
        const alpha = fadeIn * fadeOut * rip.strength;

        el.style.transform = `translate3d(${r1(rip.x)}px, ${r1(rip.y)}px, 0) rotate(${r1(rip.rot)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = alpha.toFixed(3);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [
    layout,
    clampedKoi,
    quietCenter,
    rawCursorX,
    rawCursorY,
    springCursorX,
    springCursorY,
  ]);

  const registerKoiPart =
    <K extends keyof KoiDomNodes>(idx: number, key: K) =>
    (el: KoiDomNodes[K]) => {
      if (!koiElsRef.current[idx]) {
        koiElsRef.current[idx] = {
          depthTail: null,
          depthBody: null,
          leftPec: null,
          rightPec: null,
          leftPelv: null,
          rightPelv: null,
          tail: null,
          body: null,
          patchA: null,
          patchB: null,
          dorsal: null,
          eyeL: null,
          eyeR: null,
        };
      }
      koiElsRef.current[idx][key] = el;
    };

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none ${position === "fixed" ? "fixed" : "absolute"} inset-0 z-0 overflow-hidden select-none ${className}`}
    >
      {layout && (
        <svg
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          fill="none"
          shapeRendering="geometricPrecision"
          className="h-full w-full"
        >
          <PondSvgDefs uid={uid} isDark={isDark} />

          {/* Layer 2: Submerged depth silhouettes beneath the swimming koi */}
          <g
            transform="translate(7, 10)"
            style={{
              opacity: isDark ? 0.34 : 0.055,
              transition: "opacity 450ms ease",
            }}
          >
            {koiConfigs.map((k, i) => (
              <g key={`d-${k.id}`} fill={isDark ? "#020509" : "#1e3a4c"}>
                <path ref={registerKoiPart(i, "depthTail")} />
                <path ref={registerKoiPart(i, "depthBody")} />
              </g>
            ))}
          </g>

          {/* Layer 3: Articulated swimming solid-vector koi */}
          <g>
            {koiConfigs.map((k, i) => {
              const p = k.palette;
              return (
                <g key={k.id}>
                  <path
                    ref={registerKoiPart(i, "leftPec")}
                    fill={p.fin}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "rightPec")}
                    fill={p.fin}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "leftPelv")}
                    fill={p.fin}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "rightPelv")}
                    fill={p.fin}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "tail")}
                    fill={p.fin}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "body")}
                    fill={p.body}
                    stroke={p.bodyStroke}
                    strokeWidth="0.65"
                    strokeLinejoin="round"
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "patchA")}
                    fill={p.patchA}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "patchB")}
                    fill={p.patchB}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <path
                    ref={registerKoiPart(i, "dorsal")}
                    stroke={p.dorsal}
                    strokeWidth={1.65 * k.scale}
                    strokeLinecap="round"
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <circle
                    ref={registerKoiPart(i, "eyeL")}
                    r={1.15 * k.scale}
                    fill={p.eye}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                  <circle
                    ref={registerKoiPart(i, "eyeR")}
                    r={1.15 * k.scale}
                    fill={p.eye}
                    style={{ transition: COLOR_TRANSITION }}
                  />
                </g>
              );
            })}
          </g>

          {/* Layer 4: Optical water-surface ripples (pass visibly OVER the swimming koi) */}
          <g>
            {Array.from({ length: RIPPLE_POOL_SIZE }, (_, i) => (
              <g
                key={i}
                ref={(el) => {
                  rippleElsRef.current[i] = el;
                }}
                style={{ opacity: 0, willChange: "transform, opacity" }}
              >
                <use href={`#${uid}-optical-ripple`} />
              </g>
            ))}
          </g>

          {/* Layer 5: Floating corner lily pads, dew droplets & sculpted 3-tier lotuses */}
          <g>
            {layout.pads.map((pad, i) => (
              <g
                key={pad.id}
                ref={(el) => {
                  padElsRef.current[i] = el;
                }}
                style={{
                  transform: `translate3d(${r1(pad.x)}px, ${r1(pad.y)}px, 0) rotate(${r1(pad.rotation)}deg)`,
                  willChange: "transform",
                }}
              >
                <path d={pad.path} fill={`url(#${uid}-pad-${pad.colorIdx})`} />
                <path
                  d={pad.veinsPath}
                  stroke={veinColor}
                  strokeWidth="0.85"
                  strokeLinecap="round"
                  style={{ transition: COLOR_TRANSITION }}
                />

                {/* Sparkling vector dew drops resting on pad surface */}
                {pad.dews.map((dew, dIdx) => (
                  <circle
                    key={dIdx}
                    cx={r1(dew.x)}
                    cy={r1(dew.y)}
                    r={dew.r.toFixed(1)}
                    fill={`url(#${uid}-dew)`}
                  />
                ))}

                {/* Multi-tier lotus blossom or half-open bud */}
                {pad.lotusKind !== "none" && (
                  <g
                    transform={`translate(${r1(-pad.radius * 0.12)}, ${r1(-pad.radius * 0.1)}) rotate(${r1(pad.lotusRot)}) scale(${Math.max(0.76, pad.radius / 46).toFixed(2)})`}
                  >
                    <use href={`#${uid}-lotus-${pad.lotusKind}`} />
                  </g>
                )}
              </g>
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
