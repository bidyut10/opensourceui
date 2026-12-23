"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useMotionValue, useSpring } from "motion/react";

export interface GardenButterfliesBackgroundProps {
  /** Switch between pure white light screen and dark mode */
  theme?: "light" | "dark";
  /** Number of autonomous solid-color butterflies (5–8 recommended) */
  butterflyCount?: number;
  /** Meadow fullness multiplier (0.85 = airy, 1.15 = lush dense, 1.3 = packed) */
  density?: number;
  className?: string;
}

type FlowerKind = 0 | 1 | 2 | 3 | 4;

interface GrassBladeData {
  id: number;
  path: string;
  colorIdx: number;
}

interface LeafData {
  id: number;
  path: string;
  veinPath: string;
  colorIdx: number;
}

interface FoliageBand {
  id: number;
  layer: 0 | 1 | 2;
  anchorX: number;
  phase: number;
  speed: number;
  blades: GrassBladeData[];
  leaves: LeafData[];
}

interface FlowerData {
  id: number;
  x: number;
  layer: 0 | 1 | 2;
  kind: FlowerKind;
  stemHeight: number;
  size: number;
  lean: number;
  stemPath: string;
  stemWidth: number;
  stemColorIdx: number;
  leafPath: string;
  phase: number;
  rotDeg: number;
}

interface MoteSeed {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  r: number;
}

interface MeadowData {
  width: number;
  height: number;
  bands: FoliageBand[];
  flowers: FlowerData[];
  motes: MoteSeed[];
}

interface ButterflySwatch {
  primary: string;
  secondary: string;
  accent: string;
  body: string;
}

interface ButterflyState {
  mode: "flying" | "perched";
  x: number;
  y: number;
  angle: number;
  bank: number;
  p0x: number;
  p0y: number;
  c1x: number;
  c1y: number;
  c2x: number;
  c2y: number;
  p3x: number;
  p3y: number;
  flightT: number;
  flightDuration: number;
  avoidX: number;
  avoidY: number;
  avoidVx: number;
  avoidVy: number;
  targetFlowerId: number | null;
  perchedFlowerId: number | null;
  perchTimer: number;
  perchTilt: number;
  flapPhase: number;
  flapSpeed: number;
  glideSeed: number;
  restPulsePhase: number;
}

interface StemSpring {
  angle: number;
  vel: number;
  dip: number;
  dipVel: number;
}

interface BandSpring {
  angle: number;
  vel: number;
}

const GRASS_PALETTES: Record<"light" | "dark", [string[], string[], string[]]> =
  {
    light: [
      ["#bfd2b9", "#b3c8ac", "#c8d8c2"],
      ["#86a67f", "#7a9b73", "#93b18c"],
      ["#5b7c56", "#698c63", "#4e6e49"],
    ],
    dark: [
      ["#1a2b21", "#1f3227", "#24392d"],
      ["#294334", "#304e3d", "#375945"],
      ["#3e664f", "#48745b", "#335542"],
    ],
  };

const LEAF_PALETTES: Record<"light" | "dark", [string[], string[], string[]]> =
  {
    light: [
      ["#b0c6aa", "#a3bc9c"],
      ["#789a72", "#6c8e66"],
      ["#52744d", "#60845b"],
    ],
    dark: [
      ["#1c2f24", "#22382b"],
      ["#2a4635", "#32533f"],
      ["#3a614a", "#457157"],
    ],
  };

const VEIN_COLORS: Record<"light" | "dark", [string, string, string]> = {
  light: [
    "rgba(255, 255, 255, 0.32)",
    "rgba(255, 255, 255, 0.36)",
    "rgba(244, 252, 240, 0.4)",
  ],
  dark: [
    "rgba(155, 205, 172, 0.16)",
    "rgba(172, 222, 188, 0.2)",
    "rgba(192, 236, 206, 0.24)",
  ],
};

const LIGHT_BUTTERFLIES: ButterflySwatch[] = [
  {
    primary: "#2f6fed",
    secondary: "#1d4ed8",
    accent: "#dbeafe",
    body: "#172554",
  },
  {
    primary: "#e06a3b",
    secondary: "#bd4b20",
    accent: "#ffedd5",
    body: "#431407",
  },
  {
    primary: "#e0a526",
    secondary: "#bf8414",
    accent: "#fef9c3",
    body: "#422006",
  },
  {
    primary: "#7c5ce6",
    secondary: "#5d3ec4",
    accent: "#ede9fe",
    body: "#2e1065",
  },
  {
    primary: "#0ea5e9",
    secondary: "#0284c7",
    accent: "#e0f2fe",
    body: "#0c4a6e",
  },
  {
    primary: "#d95b7a",
    secondary: "#b53c5b",
    accent: "#ffe4e6",
    body: "#4c0519",
  },
];

const DARK_BUTTERFLIES: ButterflySwatch[] = [
  {
    primary: "#60a5fa",
    secondary: "#3b82f6",
    accent: "#eff6ff",
    body: "#0f172a",
  },
  {
    primary: "#fb923c",
    secondary: "#ea580c",
    accent: "#fff7ed",
    body: "#1c1917",
  },
  {
    primary: "#facc15",
    secondary: "#eab308",
    accent: "#fefce8",
    body: "#1c1917",
  },
  {
    primary: "#a78bfa",
    secondary: "#7c3aed",
    accent: "#f5f3ff",
    body: "#1e1b4b",
  },
  {
    primary: "#38bdf8",
    secondary: "#0284c7",
    accent: "#f0f9ff",
    body: "#082f49",
  },
  {
    primary: "#fb7185",
    secondary: "#e11d48",
    accent: "#fff1f2",
    body: "#1f1218",
  },
];

// Organic cupped rounded petal Bezier silhouettes (base at 0,-2 -> plump rounded crown)
const PETAL_PLUMP =
  "M 0 -2 C -6.6 -4.4 -12 -12.2 -9.6 -18.6 C -7.4 -23.6 7.4 -23.6 9.6 -18.6 C 12 -12.2 6.6 -4.4 0 -2 Z";
const PETAL_MEDIUM =
  "M 0 -2 C -5.6 -4.4 -9.8 -12.4 -7.8 -19 C -5.8 -23.5 5.8 -23.5 7.8 -19 C 9.8 -12.4 5.6 -4.4 0 -2 Z";
const PETAL_ROSETTE =
  "M 0 -2 C -4.8 -4.4 -8.4 -12.8 -6.8 -19.2 C -5 -23.2 5 -23.2 6.8 -19.2 C 8.4 -12.8 4.8 -4.4 0 -2 Z";

const MIN_PERCH_CLEARANCE = 82;
const AIR_AVOID_RADIUS = 78;
const BANDS_PER_LAYER = 12;
const COLOR_TRANSITION = "fill 450ms ease, stroke 450ms ease";

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function flightEase(t: number): number {
  const sine = -(Math.cos(Math.PI * t) - 1) / 2;
  const softLand = 1 - Math.pow(1 - t, 2.35);
  return sine * 0.72 + softLand * 0.28;
}

function cubicPoint(
  p0: number,
  c1: number,
  c2: number,
  p3: number,
  t: number,
): number {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * c1 +
    3 * mt * t * t * c2 +
    t * t * t * p3
  );
}

function cubicDerivative(
  p0: number,
  c1: number,
  c2: number,
  p3: number,
  t: number,
): number {
  const mt = 1 - t;
  return (
    3 * mt * mt * (c1 - p0) + 6 * mt * t * (c2 - c1) + 3 * t * t * (p3 - c2)
  );
}

function r1(n: number): string {
  return n.toFixed(1);
}

function makeLeafPaths(
  ox: number,
  oy: number,
  length: number,
  width: number,
  angle: number,
) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const tx = (lx: number, ly: number) => ox + lx * cos - ly * sin;
  const ty = (lx: number, ly: number) => oy + lx * sin + ly * cos;

  const p1x = tx(length * 0.28, -width * 0.72);
  const p1y = ty(length * 0.28, -width * 0.72);
  const p2x = tx(length * 0.78, -width * 0.56);
  const p2y = ty(length * 0.78, -width * 0.56);
  const tipX = tx(length, 0);
  const tipY = ty(length, 0);
  const p3x = tx(length * 0.78, width * 0.56);
  const p3y = ty(length * 0.78, width * 0.56);
  const p4x = tx(length * 0.28, width * 0.72);
  const p4y = ty(length * 0.28, width * 0.72);

  const vStartX = tx(2, 0);
  const vStartY = ty(2, 0);
  const vEndX = tx(length * 0.76, 0);
  const vEndY = ty(length * 0.76, 0);

  return {
    path: `M ${r1(ox)} ${r1(oy)} C ${r1(p1x)} ${r1(p1y)} ${r1(p2x)} ${r1(p2y)} ${r1(tipX)} ${r1(tipY)} C ${r1(p3x)} ${r1(p3y)} ${r1(p4x)} ${r1(p4y)} ${r1(ox)} ${r1(oy)} Z`,
    veinPath: `M ${r1(vStartX)} ${r1(vStartY)} L ${r1(vEndX)} ${r1(vEndY)}`,
  };
}

/**
 * Theme-independent deterministic meadow geometry.
 * Because layout never depends on `theme`, switching Dark <-> Light keeps every
 * single flower, blade, leaf, and butterfly pinned in exact live position.
 */
function buildMeadowData(
  width: number,
  height: number,
  density: number,
): MeadowData {
  const rand = seededRandom(5413);
  const dScale = Math.max(0.75, Math.min(1.4, density));
  const maxMeadowH = Math.min(220, Math.max(134, height * 0.25));

  const valleyEnvelope = (nx: number) => {
    const edge = Math.abs(nx - 0.5) * 2;
    const wave = Math.sin(nx * Math.PI * 3.2 + 0.4) * 0.08;
    return 0.68 + edge * edge * 0.38 + wave;
  };

  const bands: FoliageBand[] = [];
  for (
    let layer = 0 as 0 | 1 | 2;
    layer <= 2;
    layer = (layer + 1) as 0 | 1 | 2
  ) {
    for (let b = 0; b < BANDS_PER_LAYER; b++) {
      bands.push({
        id: layer * BANDS_PER_LAYER + b,
        layer,
        anchorX: ((b + 0.5) / BANDS_PER_LAYER) * width,
        phase: rand() * Math.PI * 2,
        speed: 0.85 + rand() * 0.4,
        blades: [],
        leaves: [],
      });
    }
  }

  const grassCount = Math.round(
    Math.max(120, Math.min(255, (width / 7.2) * dScale)),
  );
  for (let i = 0; i < grassCount; i++) {
    const t = (i + rand()) / grassCount;
    const x = t * (width + 20) - 10;
    const env = valleyEnvelope(t);
    const layer: 0 | 1 | 2 = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
    const layerH = layer === 0 ? 0.88 : layer === 1 ? 0.7 : 0.5;
    const h = (0.45 + rand() * 0.62) * maxMeadowH * env * layerH;
    const w = layer === 2 ? 4.4 + rand() * 3 : 3.2 + rand() * 2.6;
    const lean = (rand() - 0.5) * (24 + h * 0.22);

    const bandIdx = Math.min(
      BANDS_PER_LAYER - 1,
      Math.max(0, Math.floor((x / width) * BANDS_PER_LAYER)),
    );
    const band = bands[layer * BANDS_PER_LAYER + bandIdx];
    const lx = x - band.anchorX;
    const hw = w * 0.5;
    const ctrlX = lx + lean * 0.4;
    const ctrlY = -h * 0.56;
    const tipX = lx + lean;
    const tipY = -h;

    band.blades.push({
      id: i,
      path: `M ${r1(lx - hw)} 0 Q ${r1(ctrlX - hw * 0.45)} ${r1(ctrlY)} ${r1(tipX)} ${r1(tipY)} Q ${r1(ctrlX + hw * 0.45)} ${r1(ctrlY)} ${r1(lx + hw)} 0 Z`,
      colorIdx: Math.floor(rand() * 3),
    });
  }

  const leafCount = Math.round(
    Math.max(42, Math.min(92, (width / 19) * dScale)),
  );
  for (let i = 0; i < leafCount; i++) {
    const t = (i + rand()) / leafCount;
    const x = t * width;
    const env = valleyEnvelope(t);
    const layer: 0 | 1 | 2 = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
    const yOff = rand() * maxMeadowH * env * (layer === 0 ? 0.5 : 0.35);
    const length = (layer === 2 ? 26 : 22) + rand() * 19;
    const leafW = (layer === 2 ? 11.5 : 9.5) + rand() * 7;
    const angle = -Math.PI / 2 + (rand() - 0.5) * 1.45;

    const bandIdx = Math.min(
      BANDS_PER_LAYER - 1,
      Math.max(0, Math.floor((x / width) * BANDS_PER_LAYER)),
    );
    const band = bands[layer * BANDS_PER_LAYER + bandIdx];
    const lx = x - band.anchorX;
    const { path, veinPath } = makeLeafPaths(lx, -yOff, length, leafW, angle);

    band.leaves.push({
      id: i,
      path,
      veinPath,
      colorIdx: Math.floor(rand() * 2),
    });
  }

  const flowerCount = Math.round(
    Math.max(40, Math.min(88, (width / 20) * dScale)),
  );
  const flowers: FlowerData[] = [];

  for (let i = 0; i < flowerCount; i++) {
    const t = (i + 0.15 + rand() * 0.7) / flowerCount;
    const x = Math.max(18, Math.min(width - 18, t * width));
    const env = valleyEnvelope(t);
    const roll = rand();
    const layer: 0 | 1 | 2 = roll < 0.28 ? 0 : roll < 0.65 ? 1 : 2;

    const heightRange =
      layer === 0
        ? 0.6 + rand() * 0.44
        : layer === 1
          ? 0.42 + rand() * 0.46
          : 0.28 + rand() * 0.52;

    const stemHeight = heightRange * maxMeadowH * env;
    const isBud = rand() < 0.15;
    const kind: FlowerKind = isBud ? 4 : (Math.floor(rand() * 4) as FlowerKind);

    const size = isBud
      ? 20 + rand() * 6
      : layer === 0
        ? 23 + rand() * 8
        : layer === 1
          ? 28 + rand() * 11
          : 31 + rand() * 13;

    const lean = (rand() - 0.5) * 26;
    const totalStem = stemHeight + 8;
    const ctrlX = lean * 0.4;
    const ctrlY = -totalStem * 0.52;
    const stemPath = `M 0 0 Q ${r1(ctrlX)} ${r1(ctrlY)} ${r1(lean)} ${r1(-totalStem)}`;

    const lt = 0.44 + rand() * 0.2;
    const mt = 1 - lt;
    const leafOx = 2 * mt * lt * ctrlX + lt * lt * lean;
    const leafOy = 2 * mt * lt * ctrlY + lt * lt * -totalStem;
    const leafSide = rand() > 0.5 ? 1 : -1;
    const leafAngle = leafSide === 1 ? -0.54 : -Math.PI + 0.54;
    const { path: leafPath } = makeLeafPaths(
      leafOx,
      leafOy,
      12 + size * 0.22,
      5.2 + size * 0.08,
      leafAngle,
    );

    flowers.push({
      id: i,
      x,
      layer,
      kind,
      stemHeight,
      size,
      lean,
      stemPath,
      stemWidth: layer === 0 ? 1.35 : layer === 1 ? 1.65 : 1.9,
      stemColorIdx: Math.floor(rand() * 3),
      leafPath,
      phase: rand() * Math.PI * 2,
      rotDeg: (rand() - 0.5) * 24,
    });
  }

  const motes: MoteSeed[] = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: rand() * width,
    y: height - 30 - rand() * Math.min(290, height * 0.42),
    vx: 4 + rand() * 6.5,
    vy: -2 - rand() * 3.5,
    phase: rand() * Math.PI * 2,
    r: 1.2 + rand() * 1.1,
  }));

  return { width, height, bands, flowers, motes };
}

/** Crisp solid-color vector butterfly (zero shadow, callback refs only) */
function SolidButterfly({
  size,
  swatch,
  setLeftWingEl,
  setRightWingEl,
}: {
  size: number;
  swatch: ButterflySwatch;
  setLeftWingEl: (el: SVGGElement | null) => void;
  setRightWingEl: (el: SVGGElement | null) => void;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <g
        ref={setLeftWingEl}
        style={{ transformOrigin: "14px 14px", willChange: "transform" }}
      >
        <path
          d="M13.5 14.3C10.5 14.7 6.2 16.1 6.1 19.3C6 21.8 8.9 22.9 11.2 21.1C12.6 20 13.4 17.6 13.7 15.6Z"
          fill={swatch.secondary}
          style={{ transition: COLOR_TRANSITION }}
        />
        <path
          d="M13.6 12.6C11.3 8.1 6.3 5.1 4 7.1C2 8.8 3.2 13.5 7.4 14.9C9.7 15.7 12.1 14.9 13.6 14Z"
          fill={swatch.primary}
          style={{ transition: COLOR_TRANSITION }}
        />
        <ellipse
          cx="7.7"
          cy="10.4"
          rx="1.65"
          ry="1.25"
          transform="rotate(-24 7.7 10.4)"
          fill={swatch.accent}
          fillOpacity="0.9"
          style={{ transition: COLOR_TRANSITION }}
        />
        <circle
          cx="9.2"
          cy="18.3"
          r="0.95"
          fill={swatch.accent}
          fillOpacity="0.74"
          style={{ transition: COLOR_TRANSITION }}
        />
      </g>

      <g
        ref={setRightWingEl}
        style={{ transformOrigin: "14px 14px", willChange: "transform" }}
      >
        <path
          d="M14.5 14.3C17.5 14.7 21.8 16.1 21.9 19.3C22 21.8 19.1 22.9 16.8 21.1C15.4 20 14.6 17.6 14.3 15.6Z"
          fill={swatch.secondary}
          style={{ transition: COLOR_TRANSITION }}
        />
        <path
          d="M14.4 12.6C16.7 8.1 21.7 5.1 24 7.1C26 8.8 24.8 13.5 20.6 14.9C18.3 15.7 15.9 14.9 14.4 14Z"
          fill={swatch.primary}
          style={{ transition: COLOR_TRANSITION }}
        />
        <ellipse
          cx="20.3"
          cy="10.4"
          rx="1.65"
          ry="1.25"
          transform="rotate(24 20.3 10.4)"
          fill={swatch.accent}
          fillOpacity="0.9"
          style={{ transition: COLOR_TRANSITION }}
        />
        <circle
          cx="18.8"
          cy="18.3"
          r="0.95"
          fill={swatch.accent}
          fillOpacity="0.74"
          style={{ transition: COLOR_TRANSITION }}
        />
      </g>

      <rect
        x="13.05"
        y="9.6"
        width="1.9"
        height="9.4"
        rx="0.95"
        fill={swatch.body}
        style={{ transition: COLOR_TRANSITION }}
      />
      <circle
        cx="14"
        cy="9.4"
        r="1.15"
        fill={swatch.body}
        style={{ transition: COLOR_TRANSITION }}
      />
      <path
        d="M13.5 9C12.9 7.1 11.9 5.9 10.8 5.3M14.5 9C15.1 7.1 16.1 5.9 17.2 5.3"
        stroke={swatch.body}
        strokeWidth="1.1"
        strokeLinecap="round"
        style={{ transition: COLOR_TRANSITION }}
      />
    </svg>
  );
}

/** Organic stamen dome & pollen ring (zero hard outline) */
function BotanicalCenter({
  uid,
  radius,
  isDark,
}: {
  uid: string;
  radius: number;
  isDark: boolean;
}) {
  const outerRing = 10;
  const innerRing = 6;

  return (
    <g>
      <circle cx="0" cy="0" r={radius + 4.8} fill={`url(#${uid}-cup-ao)`} />

      {Array.from({ length: outerRing }, (_, i) => {
        const a = (i / outerRing) * Math.PI * 2 + 0.18;
        const dist = radius + 0.9 + (i % 2) * 0.55;
        return (
          <circle
            key={`o-${i}`}
            cx={Math.cos(a) * dist}
            cy={Math.sin(a) * dist}
            r={i % 2 === 0 ? 0.95 : 0.72}
            fill={isDark ? "#f6d574" : "#d9a232"}
            fillOpacity={i % 2 === 0 ? 0.85 : 0.65}
            style={{ transition: COLOR_TRANSITION }}
          />
        );
      })}

      <circle cx="0" cy="0" r={radius} fill={`url(#${uid}-center)`} />

      {Array.from({ length: innerRing }, (_, i) => {
        const a = (i / innerRing) * Math.PI * 2 + 0.52;
        const dist = radius * 0.52;
        return (
          <circle
            key={`i-${i}`}
            cx={Math.cos(a) * dist}
            cy={Math.sin(a) * dist}
            r={0.82}
            fill={isDark ? "#fff7d6" : "#fff4cc"}
            fillOpacity="0.72"
          />
        );
      })}
      <circle
        cx={-radius * 0.22}
        cy={-radius * 0.24}
        r={radius * 0.24}
        fill="#fffbeb"
        fillOpacity="0.45"
      />
    </g>
  );
}

/** Realistic, ultra-subtle-edge solid white rounded flower definitions */
function WhiteFlowerDefs({ uid, isDark }: { uid: string; isDark: boolean }) {
  const rimStroke = isDark
    ? "rgba(255, 255, 255, 0.1)"
    : "rgba(116, 128, 114, 0.11)";
  const veinStroke = isDark
    ? "rgba(180, 198, 214, 0.14)"
    : "rgba(168, 162, 146, 0.15)";
  const calyxFill = isDark ? "#3b5f49" : "#6c8f66";
  const calyxBack = isDark ? "#2c4938" : "#5a7c55";

  const renderPetal = (
    path: string,
    deg: number,
    tier: "back" | "front",
    key: string,
    scaleY = 1,
  ) => (
    <g
      key={key}
      transform={
        scaleY === 1 ? `rotate(${deg})` : `rotate(${deg}) scale(1, ${scaleY})`
      }
    >
      <path
        d={path}
        fill={`url(#${uid}-petal-${tier})`}
        stroke={rimStroke}
        strokeWidth="0.55"
        strokeLinejoin="round"
        style={{ transition: COLOR_TRANSITION }}
      />
      <path
        d="M 0 -4.2 Q 0.4 -10.5 0 -16.8"
        stroke={veinStroke}
        strokeWidth="0.55"
        strokeLinecap="round"
        style={{ transition: COLOR_TRANSITION }}
      />
    </g>
  );

  return (
    <defs>
      <linearGradient
        id={`${uid}-petal-front`}
        x1="0%"
        y1="100%"
        x2="0%"
        y2="0%"
      >
        <stop offset="0%" stopColor={isDark ? "#c6d1dd" : "#e6e3d8"} />
        <stop offset="28%" stopColor={isDark ? "#eaf0f6" : "#f7f6f1"} />
        <stop offset="65%" stopColor={isDark ? "#f8fafc" : "#fdfdfc"} />
        <stop offset="100%" stopColor="#ffffff" />
      </linearGradient>

      <linearGradient
        id={`${uid}-petal-back`}
        x1="0%"
        y1="100%"
        x2="0%"
        y2="0%"
      >
        <stop offset="0%" stopColor={isDark ? "#adb9c7" : "#dad8ce"} />
        <stop offset="38%" stopColor={isDark ? "#d8e1eb" : "#eeece4"} />
        <stop offset="78%" stopColor={isDark ? "#edf1f6" : "#f7f6f2"} />
        <stop offset="100%" stopColor={isDark ? "#f6f8fa" : "#fbfbf8"} />
      </linearGradient>

      <radialGradient id={`${uid}-cup-ao`} cx="50%" cy="50%" r="50%">
        <stop
          offset="0%"
          stopColor={isDark ? "#967a32" : "#b89c4f"}
          stopOpacity={isDark ? "0.34" : "0.24"}
        />
        <stop
          offset="58%"
          stopColor={isDark ? "#967a32" : "#c7b272"}
          stopOpacity={isDark ? "0.1" : "0.08"}
        />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>

      <radialGradient id={`${uid}-center`} cx="36%" cy="32%" r="72%">
        <stop offset="0%" stopColor={isDark ? "#fce79c" : "#f8da78"} />
        <stop offset="58%" stopColor={isDark ? "#e6b444" : "#dfa432"} />
        <stop offset="100%" stopColor={isDark ? "#b57d1f" : "#b67b1a"} />
      </radialGradient>

      <g id={`${uid}-f0`}>
        {[72, 216].map((deg, idx) =>
          renderPetal(PETAL_PLUMP, deg, "back", `0b-${idx}`),
        )}
        {[0, 144, 288].map((deg, idx) =>
          renderPetal(PETAL_PLUMP, deg, "front", `0f-${idx}`),
        )}
        <BotanicalCenter uid={uid} radius={5.9} isDark={isDark} />
      </g>

      <g id={`${uid}-f1`}>
        {[60, 180, 300].map((deg, idx) =>
          renderPetal(PETAL_MEDIUM, deg, "back", `1b-${idx}`),
        )}
        {[0, 120, 240].map((deg, idx) =>
          renderPetal(PETAL_MEDIUM, deg, "front", `1f-${idx}`),
        )}
        <BotanicalCenter uid={uid} radius={6.1} isDark={isDark} />
      </g>

      <g id={`${uid}-f2`}>
        {[22.5, 112.5, 202.5, 292.5].map((deg, idx) =>
          renderPetal(PETAL_ROSETTE, deg, "back", `2b-${idx}`),
        )}
        {[67.5, 157.5, 247.5, 337.5].map((deg, idx) =>
          renderPetal(PETAL_ROSETTE, deg, "front", `2f-${idx}`),
        )}
        <BotanicalCenter uid={uid} radius={5.8} isDark={isDark} />
      </g>

      <g id={`${uid}-f3`}>
        <path
          d="M -6 10 C -3 15 3 15 6 10 C 3 11.5 -3 11.5 -6 10 Z"
          fill={calyxBack}
          style={{ transition: COLOR_TRANSITION }}
        />
        <g transform="scale(1, 0.84)">
          {[36, 180, 324].map((deg, idx) =>
            renderPetal(PETAL_PLUMP, deg, "back", `3b-${idx}`),
          )}
          {[108, 252].map((deg, idx) =>
            renderPetal(PETAL_PLUMP, deg, "front", `3f-${idx}`),
          )}
          <BotanicalCenter uid={uid} radius={5.6} isDark={isDark} />
        </g>
      </g>

      <g id={`${uid}-f4`}>
        <path
          d="M -2.5 2 C -9 -1 -11 -9 -5.5 -14.5 C -2 -11 -1 -4 -2.5 2 Z"
          fill={`url(#${uid}-petal-back)`}
          stroke={rimStroke}
          strokeWidth="0.55"
          style={{ transition: COLOR_TRANSITION }}
        />
        <path
          d="M 2.5 2 C 9 -1 11 -9 5.5 -14.5 C 2 -11 1 -4 2.5 2 Z"
          fill={`url(#${uid}-petal-back)`}
          stroke={rimStroke}
          strokeWidth="0.55"
          style={{ transition: COLOR_TRANSITION }}
        />
        <path
          d="M 0 2.5 C -6.5 0 -7.5 -10.5 0 -17.2 C 7.5 -10.5 6.5 0 0 2.5 Z"
          fill={`url(#${uid}-petal-front)`}
          stroke={rimStroke}
          strokeWidth="0.55"
          style={{ transition: COLOR_TRANSITION }}
        />
        <path
          d="M -7.4 0.5 C -6.5 5.4 -2.5 7.4 0 7.4 C 2.5 7.4 6.5 5.4 7.4 0.5 C 4.2 3.2 -4.2 3.2 -7.4 0.5 Z"
          fill={calyxBack}
          style={{ transition: COLOR_TRANSITION }}
        />
        <path
          d="M -4.2 1.2 C -3 5.2 3 5.2 4.2 1.2 C 2 2.8 -2 2.8 -4.2 1.2 Z"
          fill={calyxFill}
          style={{ transition: COLOR_TRANSITION }}
        />
      </g>
    </defs>
  );
}

export function GardenButterfliesBackground({
  theme = "light",
  butterflyCount = 6,
  density = 1.15,
  className = "",
}: GardenButterfliesBackgroundProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, "");

  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  const bandElsRef = useRef<(SVGGElement | null)[]>([]);
  const flowerElsRef = useRef<(SVGGElement | null)[]>([]);
  const moteElsRef = useRef<(SVGCircleElement | null)[]>([]);
  const butterflyWrapElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const leftWingElsRef = useRef<(SVGGElement | null)[]>([]);
  const rightWingElsRef = useRef<(SVGGElement | null)[]>([]);

  const rawCursorX = useMotionValue(-9999);
  const rawCursorY = useMotionValue(-9999);
  const springCursorX = useSpring(rawCursorX, {
    stiffness: 180,
    damping: 22,
    mass: 0.45,
  });
  const springCursorY = useSpring(rawCursorY, {
    stiffness: 180,
    damping: 22,
    mass: 0.45,
  });

  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const clampedButterflies = Math.max(3, Math.min(9, butterflyCount));
  const effectiveButterflies = isCompactViewport
    ? Math.min(clampedButterflies, 4)
    : clampedButterflies;
  const effectiveDensity = isCompactViewport ? Math.min(density, 0.7) : density;
  const palette = theme === "light" ? LIGHT_BUTTERFLIES : DARK_BUTTERFLIES;
  const grassPalette = GRASS_PALETTES[theme];
  const leafPalette = LEAF_PALETTES[theme];
  const veinPalette = VEIN_COLORS[theme];

  const butterflyConfigs = useMemo(
    () =>
      Array.from({ length: effectiveButterflies }, (_, i) => ({
        id: i,
        size: 23 + (i % 3) * 4,
        swatch: palette[i % palette.length],
      })),
    [effectiveButterflies, palette],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || window.innerWidth));
      const h = Math.max(420, Math.round(rect.height || window.innerHeight));
      setIsCompactViewport(window.innerWidth < 768);
      setViewport((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h },
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Memoized strictly on viewport & density — never recalculates on theme toggle!
  const meadow = useMemo(
    () =>
      viewport.width > 0 && viewport.height > 0
        ? buildMeadowData(viewport.width, viewport.height, effectiveDensity)
        : null,
    [viewport.width, viewport.height, effectiveDensity],
  );

  useEffect(() => {
    if (!meadow) return;
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    const { width, height, bands, flowers, motes } = meadow;
    const bandSprings: BandSpring[] = bands.map(() => ({ angle: 0, vel: 0 }));
    const stemSprings: StemSpring[] = flowers.map(() => ({
      angle: 0,
      vel: 0,
      dip: 0,
      dipVel: 0,
    }));
    const moteState = motes.map((m) => ({ ...m }));

    const perchable =
      flowers.filter((f) => f.layer >= 1 && f.kind !== 4 && f.stemHeight > 66)
        .length >= effectiveButterflies
        ? flowers.filter(
            (f) => f.layer >= 1 && f.kind !== 4 && f.stemHeight > 66,
          )
        : flowers.filter((f) => f.kind !== 4);

    const claimedFlowers = new Set<number>();
    const perchedFlowers = new Set<number>();
    const pointerState = { active: false };

    const getLiveFlowerTip = (f: FlowerData) => {
      const st = stemSprings[f.id];
      const a = st ? st.angle : 0;
      const dip = st ? st.dip : 0;
      const localX = f.lean;
      const localY = -(f.stemHeight + 8);
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      return {
        x: f.x + localX * cos - localY * sin,
        y: height + 8 + localX * sin + localY * cos + dip,
      };
    };

    const isFlowerClear = (candidate: FlowerData, minSpacing: number) => {
      if (claimedFlowers.has(candidate.id)) return false;
      const tipA = getLiveFlowerTip(candidate);
      for (const claimedId of claimedFlowers) {
        const other = flowers[claimedId];
        if (!other) continue;
        const tipB = getLiveFlowerTip(other);
        if (Math.hypot(tipA.x - tipB.x, tipA.y - tipB.y) < minSpacing) {
          return false;
        }
      }
      return true;
    };

    const pickTargetFlower = (
      excludeId: number | null,
      preferredX?: number,
    ): FlowerData | null => {
      if (perchable.length === 0) return null;

      let candidates = perchable.filter(
        (f) => f.id !== excludeId && isFlowerClear(f, MIN_PERCH_CLEARANCE),
      );
      if (candidates.length === 0) {
        candidates = perchable.filter(
          (f) => f.id !== excludeId && isFlowerClear(f, 58),
        );
      }
      if (candidates.length === 0) return null;

      if (preferredX !== undefined) {
        candidates.sort(
          (a, b) => Math.abs(a.x - preferredX) - Math.abs(b.x - preferredX),
        );
        return candidates[0];
      }

      return candidates[Math.floor(Math.random() * candidates.length)];
    };

    const releaseReservations = (b: ButterflyState) => {
      if (b.perchedFlowerId !== null) {
        claimedFlowers.delete(b.perchedFlowerId);
        perchedFlowers.delete(b.perchedFlowerId);
        const st = stemSprings[b.perchedFlowerId];
        if (st) st.dipVel -= 15;
        b.perchedFlowerId = null;
      }
      if (b.targetFlowerId !== null) {
        claimedFlowers.delete(b.targetFlowerId);
        b.targetFlowerId = null;
      }
    };

    const bStates: ButterflyState[] = [];

    const pickClearSkyPoint = (excludeIdx: number) => {
      let bestX = width * (0.14 + Math.random() * 0.72);
      let bestY = height * (0.24 + Math.random() * 0.34);
      let bestScore = -1;

      for (let tries = 0; tries < 8; tries++) {
        const cx = width * (0.12 + Math.random() * 0.76);
        const cy = height * (0.22 + Math.random() * 0.36);
        let minDist = Infinity;
        for (let j = 0; j < bStates.length; j++) {
          if (j === excludeIdx) continue;
          const d = Math.hypot(bStates[j].x - cx, bStates[j].y - cy);
          if (d < minDist) minDist = d;
        }
        if (minDist > bestScore) {
          bestScore = minDist;
          bestX = cx;
          bestY = cy;
        }
      }
      return { x: bestX, y: bestY };
    };

    const launchFlight = (
      b: ButterflyState,
      destX: number,
      destY: number,
      targetFlowerId: number | null,
      arcBoost = 1,
    ) => {
      releaseReservations(b);
      if (targetFlowerId !== null) {
        claimedFlowers.add(targetFlowerId);
      }

      b.mode = "flying";
      b.targetFlowerId = targetFlowerId;
      b.p0x = b.x;
      b.p0y = b.y;
      b.p3x = destX;
      b.p3y = destY;

      const dx = destX - b.x;
      const dy = destY - b.y;
      const dist = Math.hypot(dx, dy);

      const lift = Math.min(235, Math.max(82, dist * 0.44)) * arcBoost;
      const sideSign = Math.random() > 0.5 ? 1 : -1;
      const lateral1 = sideSign * (36 + Math.min(130, dist * 0.28));
      const lateral2 = -sideSign * (18 + Math.min(85, dist * 0.18));

      b.c1x = Math.max(36, Math.min(width - 36, b.x + dx * 0.28 + lateral1));
      b.c1y = Math.max(
        52,
        Math.min(b.y, destY) - lift * (0.78 + Math.random() * 0.35),
      );
      b.c2x = Math.max(36, Math.min(width - 36, b.x + dx * 0.74 + lateral2));
      b.c2y = Math.max(
        52,
        Math.min(b.y, destY) - lift * (0.5 + Math.random() * 0.36),
      );

      b.flightT = 0;
      b.flightDuration = Math.max(1.9, Math.min(4.3, dist / 140 + 1.05));
      b.flapSpeed = 15.5 + Math.random() * 4;
      b.glideSeed = Math.random() * Math.PI * 2;
    };

    for (let idx = 0; idx < effectiveButterflies; idx++) {
      const zoneX = ((idx + 0.5) / effectiveButterflies) * width;
      const startPerched = idx % 2 === 0;

      if (startPerched) {
        const fl = pickTargetFlower(null, zoneX);
        if (fl) {
          claimedFlowers.add(fl.id);
          perchedFlowers.add(fl.id);
          const pos = getLiveFlowerTip(fl);
          bStates.push({
            mode: "perched",
            x: pos.x,
            y: pos.y - 2,
            angle: (Math.random() - 0.5) * 42,
            bank: 0,
            p0x: pos.x,
            p0y: pos.y,
            c1x: pos.x,
            c1y: pos.y,
            c2x: pos.x,
            c2y: pos.y,
            p3x: pos.x,
            p3y: pos.y,
            flightT: 0,
            flightDuration: 2.6,
            avoidX: 0,
            avoidY: 0,
            avoidVx: 0,
            avoidVy: 0,
            targetFlowerId: null,
            perchedFlowerId: fl.id,
            perchTimer: 1.8 + Math.random() * 3.8,
            perchTilt: (Math.random() - 0.5) * 42,
            flapPhase: Math.random() * Math.PI * 2,
            flapSpeed: 1.8,
            glideSeed: Math.random() * Math.PI * 2,
            restPulsePhase: Math.random() * Math.PI * 2,
          });
          continue;
        }
      }

      const startX = Math.max(
        48,
        Math.min(width - 48, zoneX + (Math.random() - 0.5) * 65),
      );
      const startY = height * (0.28 + (idx % 3) * 0.13);
      const target = pickTargetFlower(
        null,
        zoneX + (Math.random() - 0.5) * 200,
      );

      const st: ButterflyState = {
        mode: "flying",
        x: startX,
        y: startY,
        angle: 0,
        bank: 0,
        p0x: startX,
        p0y: startY,
        c1x: startX,
        c1y: startY - 80,
        c2x: startX,
        c2y: startY - 80,
        p3x: startX,
        p3y: startY,
        flightT: 0,
        flightDuration: 2.8,
        avoidX: 0,
        avoidY: 0,
        avoidVx: 0,
        avoidVy: 0,
        targetFlowerId: null,
        perchedFlowerId: null,
        perchTimer: 0,
        perchTilt: (Math.random() - 0.5) * 42,
        flapPhase: Math.random() * Math.PI * 2,
        flapSpeed: 16 + Math.random() * 3.5,
        glideSeed: Math.random() * Math.PI * 2,
        restPulsePhase: Math.random() * Math.PI * 2,
      };

      if (target) {
        const dest = getLiveFlowerTip(target);
        launchFlight(st, dest.x, dest.y - 2, target.id);
      } else {
        const sky = pickClearSkyPoint(idx);
        launchFlight(st, sky.x, sky.y, null);
      }
      st.flightT = Math.random() * 0.45;
      bStates.push(st);
    }

    // Apply initial positions immediately so nothing flashes at (0,0) on first mount
    for (let i = 0; i < moteState.length; i++) {
      const m = moteState[i];
      const el = moteElsRef.current[i];
      if (el) {
        el.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0)`;
        el.style.opacity = "0.22";
      }
    }
    for (let i = 0; i < bStates.length; i++) {
      const b = bStates[i];
      const wrap = butterflyWrapElsRef.current[i];
      if (wrap) {
        wrap.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${b.angle.toFixed(1)}deg)`;
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < 0 || ny < 0 || nx > rect.width || ny > rect.height) {
        pointerState.active = false;
        return;
      }
      if (!pointerState.active) {
        rawCursorX.jump(nx);
        rawCursorY.jump(ny);
        springCursorX.jump(nx);
        springCursorY.jump(ny);
      } else {
        rawCursorX.set(nx);
        rawCursorY.set(ny);
      }
      pointerState.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion || bStates.length === 0) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("button, a, input, textarea, [role='button']"))
        return;

      const rect = container.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      let chosen: ButterflyState | null = null;
      let bestDist = Infinity;
      for (const b of bStates) {
        const d =
          Math.hypot(b.x - cx, b.y - cy) * (b.mode === "perched" ? 0.65 : 1);
        if (d < bestDist) {
          bestDist = d;
          chosen = b;
        }
      }
      if (!chosen) return;

      if (cy < height * 0.64) {
        launchFlight(
          chosen,
          Math.max(48, Math.min(width - 48, cx + (Math.random() - 0.5) * 32)),
          Math.max(68, Math.min(height * 0.64, cy)),
          null,
          0.9,
        );
      } else {
        const nearestFree = pickTargetFlower(chosen.perchedFlowerId, cx);
        if (nearestFree) {
          const pos = getLiveFlowerTip(nearestFree);
          launchFlight(chosen, pos.x, pos.y - 2, nearestFree.id, 1.05);
        }
      }
    };

    const onPointerLeave = () => {
      pointerState.active = false;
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
    let isInViewport = true;
    const start = performance.now();
    let prevNow = start;
    const meadowCeilingY = height - Math.min(220, Math.max(134, height * 0.25));

    const tick = (now: number) => {
      if (isHidden || !isInViewport) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      if (isCompactViewport && now - prevNow < 30) return;

      const dt = Math.min(0.032, Math.max(0.004, (now - prevNow) * 0.001));
      prevNow = now;
      const t = prefersReducedMotion ? 0 : (now - start) * 0.001;

      const px = springCursorX.get();
      const py = springCursorY.get();
      const pvx = springCursorX.getVelocity();
      const cursorInMeadow =
        pointerState.active && !prefersReducedMotion && py > height - 290;

      for (let i = 0; i < bands.length; i++) {
        const band = bands[i];
        const st = bandSprings[i];

        const breeze = prefersReducedMotion
          ? 0
          : Math.sin(t * band.speed + band.anchorX * 0.0085 + band.phase) *
              0.052 +
            Math.sin(t * 0.45 + band.anchorX * 0.003) * 0.025;

        let push = 0;
        if (cursorInMeadow) {
          const dx = band.anchorX - px;
          if (Math.abs(dx) < 135) {
            const k = 1 - Math.abs(dx) / 135;
            const dir =
              Math.abs(pvx) > 45 ? Math.sign(pvx) : Math.sign(dx || 1);
            push = dir * k * k * 0.14;
          }
        }

        st.vel += ((breeze + push - st.angle) * 28 - st.vel * 5.6) * dt;
        st.angle += st.vel * dt;

        const el = bandElsRef.current[i];
        if (el) {
          const deg = (st.angle * 180) / Math.PI;
          el.style.transform = `rotate(${deg.toFixed(2)}deg)`;
        }
      }

      for (let i = 0; i < flowers.length; i++) {
        const f = flowers[i];
        const st = stemSprings[i];

        const breeze = prefersReducedMotion
          ? 0
          : Math.sin(t * 1.05 + f.x * 0.0075 + f.phase) * 0.052 +
            Math.sin(t * 0.42 + f.x * 0.003) * 0.026;

        let push = 0;
        if (cursorInMeadow) {
          const dx = f.x - px;
          if (Math.abs(dx) < 130) {
            const dy = height - f.stemHeight - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 130) {
              const k = (1 - dist / 130) * (1 - dist / 130);
              const dir =
                Math.abs(pvx) > 45 ? Math.sign(pvx) : Math.sign(dx || 1);
              push = dir * k * 0.19;
            }
          }
        }

        st.vel += ((breeze + push - st.angle) * 26 - st.vel * 5.0) * dt;
        st.angle += st.vel * dt;

        const targetDip = perchedFlowers.has(f.id) ? 3.8 : 0;
        st.dipVel += ((targetDip - st.dip) * 40 - st.dipVel * 6.0) * dt;
        st.dip += st.dipVel * dt;

        const el = flowerElsRef.current[i];
        if (el) {
          const deg = (st.angle * 180) / Math.PI;
          el.style.transform = `translate3d(0, ${st.dip.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg)`;
        }
      }

      if (!prefersReducedMotion) {
        for (let i = 0; i < moteState.length; i++) {
          const m = moteState[i];
          m.x += (m.vx + Math.sin(t * 0.7 + m.phase) * 4) * dt;
          m.y += (m.vy + Math.cos(t * 0.85 + m.phase) * 2.5) * dt;
          if (m.x > width + 16) m.x = -16;
          if (m.y < height - Math.min(340, height * 0.48)) {
            m.y = height - 22;
            m.x = Math.random() * width;
          }
          const el = moteElsRef.current[i];
          if (el) {
            const alpha =
              0.18 + 0.36 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.phase));
            el.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0)`;
            el.style.opacity = alpha.toFixed(2);
          }
        }
      }

      for (let i = 0; i < bStates.length; i++) {
        const b = bStates[i];

        if (prefersReducedMotion) {
          const wrap = butterflyWrapElsRef.current[i];
          if (wrap) {
            wrap.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${b.angle.toFixed(1)}deg)`;
          }
          continue;
        }

        let leftWingScale = 0.85;
        let rightWingScale = 0.85;
        let bodyScale = 1;

        if (b.mode === "perched" && b.perchedFlowerId !== null) {
          const fl = flowers[b.perchedFlowerId];
          if (fl) {
            const pos = getLiveFlowerTip(fl);
            b.x = pos.x;
            b.y = pos.y - 2;
            const stemAngle = stemSprings[fl.id]?.angle ?? 0;
            b.angle = b.perchTilt + (stemAngle * 180) / Math.PI;
          }

          b.avoidX = 0;
          b.avoidY = 0;
          b.avoidVx = 0;
          b.avoidVy = 0;
          b.bank += (0 - b.bank) * Math.min(1, dt * 8);

          b.restPulsePhase += dt * 1.45;
          const shaped = Math.pow(0.5 + 0.5 * Math.sin(b.restPulsePhase), 1.85);
          const spread = 0.24 + shaped * 0.72;
          leftWingScale = spread;
          rightWingScale = spread;
          bodyScale = 0.96;

          b.perchTimer -= dt;

          const cursorDist = pointerState.active
            ? Math.hypot(b.x - px, b.y - py)
            : Infinity;

          if (b.perchTimer <= 0 || cursorDist < 96) {
            const nextFl =
              Math.random() < 0.76 || cursorDist < 96
                ? pickTargetFlower(b.perchedFlowerId)
                : null;

            if (nextFl) {
              const dest = getLiveFlowerTip(nextFl);
              launchFlight(
                b,
                dest.x,
                dest.y - 2,
                nextFl.id,
                cursorDist < 96 ? 1.25 : 1,
              );
            } else {
              const sky = pickClearSkyPoint(i);
              launchFlight(b, sky.x, sky.y, null, 0.9);
            }
          }
        } else {
          b.flightT += dt / b.flightDuration;

          if (b.targetFlowerId !== null) {
            const fl = flowers[b.targetFlowerId];
            if (fl) {
              const live = getLiveFlowerTip(fl);
              b.p3x = live.x;
              b.p3y = live.y - 2;
            }
          }

          if (b.flightT >= 1) {
            b.x = b.p3x;
            b.y = b.p3y;
            b.avoidX = 0;
            b.avoidY = 0;
            b.avoidVx = 0;
            b.avoidVy = 0;

            if (b.targetFlowerId !== null) {
              b.mode = "perched";
              b.perchedFlowerId = b.targetFlowerId;
              b.targetFlowerId = null;
              perchedFlowers.add(b.perchedFlowerId);
              b.perchTimer = 2.6 + Math.random() * 4.4;
              b.perchTilt = (Math.random() - 0.5) * 44;
              b.restPulsePhase = 0.4;

              const st = stemSprings[b.perchedFlowerId];
              if (st) {
                st.dipVel += 24;
                st.vel += (Math.random() - 0.5) * 0.28;
              }
            } else {
              const nextFl = pickTargetFlower(null);
              if (nextFl) {
                const dest = getLiveFlowerTip(nextFl);
                launchFlight(b, dest.x, dest.y - 2, nextFl.id, 0.88);
              } else {
                const sky = pickClearSkyPoint(i);
                launchFlight(b, sky.x, sky.y, null, 0.85);
              }
            }
          } else {
            const u = flightEase(b.flightT);
            const curveX = cubicPoint(b.p0x, b.c1x, b.c2x, b.p3x, u);
            const curveY = cubicPoint(b.p0y, b.c1y, b.c2y, b.p3y, u);

            const avoidanceWeight =
              b.targetFlowerId !== null
                ? 1 - smoothstep(0.76, 0.98, b.flightT)
                : 1;

            let pushX = 0;
            let pushY = 0;

            if (avoidanceWeight > 0.02) {
              for (let j = 0; j < bStates.length; j++) {
                if (j === i) continue;
                const other = bStates[j];
                const dx = b.x - other.x;
                const dy = b.y - other.y;
                const dist = Math.hypot(dx, dy);

                const radius =
                  other.mode === "perched"
                    ? AIR_AVOID_RADIUS * 1.18
                    : AIR_AVOID_RADIUS;

                if (dist < radius) {
                  const nx = dist > 0.5 ? dx / dist : i % 2 === 0 ? 1 : -1;
                  const ny = dist > 0.5 ? dy / dist : -1;
                  const strength = Math.pow(1 - dist / radius, 1.5) * 430;
                  pushX += nx * strength;
                  pushY +=
                    (ny - (other.mode === "perched" ? 0.45 : 0)) * strength;
                }
              }

              if (pointerState.active) {
                const cdx = b.x - px;
                const cdy = b.y - py;
                const cdist = Math.hypot(cdx, cdy);
                if (cdist < 86 && cdist > 0.5) {
                  const s = Math.pow(1 - cdist / 86, 1.4) * 260;
                  pushX += (cdx / cdist) * s;
                  pushY += (cdy / cdist) * s;
                }
              }
            }

            b.avoidVx += (pushX - b.avoidX * 16 - b.avoidVx * 6.5) * dt;
            b.avoidVy += (pushY - b.avoidY * 16 - b.avoidVy * 6.5) * dt;
            b.avoidX = Math.max(-72, Math.min(72, b.avoidX + b.avoidVx * dt));
            b.avoidY = Math.max(-72, Math.min(72, b.avoidY + b.avoidVy * dt));

            const isLanding = b.targetFlowerId !== null && b.flightT > 0.76;
            const approachK = isLanding ? smoothstep(0.76, 0.96, b.flightT) : 0;

            const glideWave = Math.sin(b.flightT * Math.PI * 2.2 + b.glideSeed);
            const isGliding =
              !isLanding &&
              glideWave > 0.72 &&
              b.flightT > 0.22 &&
              b.flightT < 0.72;

            const activeFlapSpeed = isLanding
              ? b.flapSpeed * (1.28 - approachK * 0.22)
              : isGliding
                ? 3.8
                : b.flapSpeed;

            b.flapPhase += dt * activeFlapSpeed;

            const harmonic =
              Math.sin(b.flapPhase) + 0.28 * Math.sin(2 * b.flapPhase - 0.6);
            const flapNorm = Math.max(0, Math.min(1, (harmonic + 1.25) / 2.5));

            const baseWing = isGliding
              ? 0.88 + Math.sin(b.flapPhase) * 0.08
              : 0.16 + flapNorm * 0.84;

            const flightEnvelope = Math.sin(Math.PI * b.flightT);
            const liftBob =
              (isGliding ? 0.6 : 3.3) *
              Math.sin(b.flapPhase - 0.45) *
              flightEnvelope;

            b.x = curveX + b.avoidX * avoidanceWeight;
            b.y = curveY + b.avoidY * avoidanceWeight + liftBob;

            const tx =
              cubicDerivative(b.p0x, b.c1x, b.c2x, b.p3x, u) +
              b.avoidVx * avoidanceWeight * 0.65;
            const ty =
              cubicDerivative(b.p0y, b.c1y, b.c2y, b.p3y, u) +
              b.avoidVy * avoidanceWeight * 0.65;

            const targetAngle = (Math.atan2(ty, tx) * 180) / Math.PI + 90;
            const angleDiff = ((targetAngle - b.angle + 540) % 360) - 180;
            b.angle += angleDiff * Math.min(1, dt * 8.5);

            const targetBank = Math.max(
              -0.22,
              Math.min(0.22, angleDiff * 0.008),
            );
            b.bank += (targetBank - b.bank) * Math.min(1, dt * 7);

            leftWingScale = Math.max(
              0.14,
              Math.min(1.04, baseWing * (1 - b.bank)),
            );
            rightWingScale = Math.max(
              0.14,
              Math.min(1.04, baseWing * (1 + b.bank)),
            );

            const altitudeNorm = Math.max(
              0,
              Math.min(1, (meadowCeilingY - b.y) / 220),
            );
            bodyScale = 0.97 + altitudeNorm * 0.1 + approachK * 0.02;
          }
        }

        const wrap = butterflyWrapElsRef.current[i];
        if (wrap) {
          wrap.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${b.angle.toFixed(1)}deg) scale(${bodyScale.toFixed(3)})`;
        }

        const lw = leftWingElsRef.current[i];
        const rw = rightWingElsRef.current[i];
        if (lw) lw.style.transform = `scaleX(${leftWingScale.toFixed(3)})`;
        if (rw) rw.style.transform = `scaleX(${rightWingScale.toFixed(3)})`;
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isInViewport = entry.isIntersecting;
              if (isInViewport && !isHidden && rafId === 0) {
                prevNow = performance.now();
                rafId = window.requestAnimationFrame(tick);
              }
            },
            { rootMargin: "150px 0px" },
          )
        : null;
    io?.observe(container);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      io?.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [
    meadow,
    effectiveButterflies,
    isCompactViewport,
    rawCursorX,
    rawCursorY,
    springCursorX,
    springCursorY,
  ]);

  const isDark = theme === "dark";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ contain: "layout style paint" }}
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none ${className}`}
    >
      {/* 100% Vector SVG Meadow — uniform clean background top to bottom */}
      {meadow && (
        <svg
          width={meadow.width}
          height={meadow.height}
          viewBox={`0 0 ${meadow.width} ${meadow.height}`}
          fill="none"
          shapeRendering="geometricPrecision"
          className="absolute inset-0 h-full w-full"
        >
          <WhiteFlowerDefs uid={uid} isDark={isDark} />

          {/* Floating vector pollen motes */}
          <g>
            {meadow.motes.map((m, i) => (
              <circle
                key={m.id}
                ref={(el) => {
                  moteElsRef.current[i] = el;
                }}
                cx="0"
                cy="0"
                r={m.r}
                fill={isDark ? "#e0f2fe" : "#b89146"}
                style={{
                  willChange: "transform, opacity",
                  transition: COLOR_TRANSITION,
                }}
              />
            ))}
          </g>

          {/* 3 depth tiers (back -> mid -> front): grass, broad leaves, organic white blooms */}
          {([0, 1, 2] as const).map((layer) => (
            <g key={layer}>
              {meadow.bands
                .filter((b) => b.layer === layer)
                .map((band) => (
                  <g
                    key={band.id}
                    transform={`translate(${r1(band.anchorX)}, ${r1(meadow.height + 10)})`}
                  >
                    <g
                      ref={(el) => {
                        bandElsRef.current[band.id] = el;
                      }}
                      style={{
                        transformOrigin: "0px 0px",
                        willChange: "transform",
                      }}
                    >
                      {band.blades.map((blade) => (
                        <path
                          key={blade.id}
                          d={blade.path}
                          fill={grassPalette[layer][blade.colorIdx]}
                          style={{ transition: COLOR_TRANSITION }}
                        />
                      ))}
                      {band.leaves.map((leaf) => (
                        <g key={leaf.id}>
                          <path
                            d={leaf.path}
                            fill={leafPalette[layer][leaf.colorIdx]}
                            style={{ transition: COLOR_TRANSITION }}
                          />
                          <path
                            d={leaf.veinPath}
                            stroke={veinPalette[layer]}
                            strokeWidth="0.85"
                            strokeLinecap="round"
                            style={{ transition: COLOR_TRANSITION }}
                          />
                        </g>
                      ))}
                    </g>
                  </g>
                ))}

              {meadow.flowers
                .filter((f) => f.layer === layer)
                .map((f) => {
                  const scale = f.size / 44;
                  const stemColor = grassPalette[layer][f.stemColorIdx];
                  return (
                    <g
                      key={f.id}
                      transform={`translate(${r1(f.x)}, ${r1(meadow.height + 8)})`}
                    >
                      <g
                        ref={(el) => {
                          flowerElsRef.current[f.id] = el;
                        }}
                        style={{
                          transformOrigin: "0px 0px",
                          willChange: "transform",
                        }}
                      >
                        <path
                          d={f.stemPath}
                          stroke={stemColor}
                          strokeWidth={f.stemWidth}
                          strokeLinecap="round"
                          style={{ transition: COLOR_TRANSITION }}
                        />
                        <path
                          d={f.leafPath}
                          fill={stemColor}
                          style={{ transition: COLOR_TRANSITION }}
                        />
                        <g
                          transform={`translate(${r1(f.lean)}, ${r1(-(f.stemHeight + 8))}) rotate(${r1(f.rotDeg)}) scale(${scale.toFixed(3)})`}
                        >
                          <use href={`#${uid}-f${f.kind}`} />
                        </g>
                      </g>
                    </g>
                  );
                })}
            </g>
          ))}
        </svg>
      )}

      {/* Crisp solid-color vector butterflies (zero shadows) */}
      <div className="absolute inset-0 z-10">
        {butterflyConfigs.map((b, i) => (
          <div
            key={b.id}
            ref={(el) => {
              butterflyWrapElsRef.current[i] = el;
            }}
            style={{
              left: 0,
              top: 0,
              willChange: "transform",
            }}
            className="absolute"
          >
            <SolidButterfly
              size={b.size}
              swatch={b.swatch}
              setLeftWingEl={(el) => {
                leftWingElsRef.current[i] = el;
              }}
              setRightWingEl={(el) => {
                rightWingElsRef.current[i] = el;
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
