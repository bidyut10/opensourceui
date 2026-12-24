"use client";

import { useEffect, useRef } from "react";

export type PaperPlanesTheme = "light" | "dark";

export interface PaperPlanesBackgroundProps {
  /** Crisp studio paper on light surfaces, matte zinc/ivory planes on dark */
  theme?: PaperPlanesTheme;
  /** Number of ambient gliding planes (auto-scales slightly down on mobile) */
  count?: number;
  /** Enables cursor thermal updrafts and click/drag plane launching */
  interactive?: boolean;
  /** Optional subtle accent tint for the launch aim cue & fresh contrails */
  accentColor?: string;
  /** Constrains the canvas to its positioned parent instead of the full viewport */
  contained?: boolean;
  /** Extra classes for positioning or z-index layering */
  className?: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface Plane {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  targetSpeed: number;
  bank: number;
  scale: number;
  depth: number;
  wanderAngle: number;
  wanderSpeed: number;
  wanderPhase: number;
  turnBias: number;
  trail: TrailPoint[];
  lastTrailX: number;
  lastTrailY: number;
  transient: boolean;
  age: number;
  accentTrail: boolean;
}

interface GustRing {
  x: number;
  y: number;
  heading: number;
  life: number;
  maxLife: number;
  scale: number;
}

/**
 * Local 3D origami dart geometry (+X forward, +Y right wing, +Z toward viewer).
 * Keel sits below the wings at z = -3.8 so banking exposes real folded depth.
 */
const NOSE: Vec3 = { x: 14.5, y: 0, z: 0 };
const LEFT_TIP: Vec3 = { x: -11.5, y: -10.4, z: 0.9 };
const LEFT_FOLD: Vec3 = { x: -8.8, y: -2.0, z: 0.35 };
const KEEL: Vec3 = { x: -10.2, y: 0, z: -3.8 };
const RIGHT_FOLD: Vec3 = { x: -8.8, y: 2.0, z: 0.35 };
const RIGHT_TIP: Vec3 = { x: -11.5, y: 10.4, z: 0.9 };

const FACETS: readonly {
  verts: readonly [Vec3, Vec3, Vec3];
  isInner: boolean;
}[] = [
  { verts: [NOSE, LEFT_TIP, LEFT_FOLD], isInner: false },
  { verts: [NOSE, LEFT_FOLD, KEEL], isInner: true },
  { verts: [NOSE, KEEL, RIGHT_FOLD], isInner: true },
  { verts: [NOSE, RIGHT_FOLD, RIGHT_TIP], isInner: false },
];

// Top-left studio directional light (unit vector)
const LIGHT_X = -0.42;
const LIGHT_Y = -0.56;
const LIGHT_Z = 0.71;

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const wrapAngle = (a: number) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};

const isInteractiveTarget = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("button, a, input, textarea, select, [data-interactive-ui]"),
  );
};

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
 * Projects and renders a 3D-folded origami paper plane with painter-sorted
 * facets and directional lighting driven by its real-time banking roll.
 */
function drawOrigamiPlane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  heading: number,
  bank: number,
  scale: number,
  alpha: number,
  theme: PaperPlanesTheme,
  withShadow = true,
) {
  const cb = Math.cos(bank);
  const sb = Math.sin(bank);
  const ch = Math.cos(heading);
  const sh = Math.sin(heading);

  const project = (v: Vec3): Vec3 => {
    const sx = v.x * scale;
    const sy = v.y * scale;
    const sz = v.z * scale;

    // Roll around forward X-axis
    const ry = sy * cb + sz * sb;
    const rz = -sy * sb + sz * cb;

    // Yaw into 2D flight heading
    return {
      x: sx * ch - ry * sh,
      y: sx * sh + ry * ch,
      z: rz,
    };
  };

  // Soft floating ground shadow offset cleanly below the plane
  if (withShadow) {
    const pNose = project(NOSE);
    const pLeft = project(LEFT_TIP);
    const pRight = project(RIGHT_TIP);
    const pTail = project(KEEL);
    const shadowOffsetX = 6 * scale;
    const shadowOffsetY = 12 * scale;

    ctx.save();
    ctx.translate(x + shadowOffsetX, y + shadowOffsetY);
    ctx.beginPath();
    ctx.moveTo(pNose.x, pNose.y);
    ctx.lineTo(pLeft.x, pLeft.y);
    ctx.lineTo(pTail.x, pTail.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.closePath();
    ctx.fillStyle =
      theme === "dark"
        ? `rgba(0, 0, 0, ${0.34 * alpha})`
        : `rgba(28, 25, 23, ${0.065 * alpha})`;
    ctx.fill();
    ctx.restore();
  }

  // Transform all 4 folded facets & sort back-to-front by average Z
  const projectedFacets = FACETS.map((facet) => {
    const a = project(facet.verts[0]);
    const b = project(facet.verts[1]);
    const c = project(facet.verts[2]);

    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const uz = b.z - a.z;
    const vx = c.x - a.x;
    const vy = c.y - a.y;
    const vz = c.z - a.z;

    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    // Thin double-sided paper sheet: orient normal toward viewer (+Z)
    if (nz < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    const lit = clamp(nx * LIGHT_X + ny * LIGHT_Y + nz * LIGHT_Z, 0, 1);

    return {
      a,
      b,
      c,
      avgZ: (a.z + b.z + c.z) / 3,
      lit,
      isInner: facet.isInner,
    };
  });

  projectedFacets.sort((f1, f2) => f1.avgZ - f2.avgZ);

  // Studio paper palettes (warm white/stone for light, matte zinc/ivory for dark)
  const wingDark: readonly [number, number, number] =
    theme === "dark" ? [154, 158, 168] : [229, 226, 220];
  const wingLight: readonly [number, number, number] =
    theme === "dark" ? [244, 244, 247] : [255, 255, 255];
  const keelDark: readonly [number, number, number] =
    theme === "dark" ? [86, 90, 102] : [202, 198, 190];
  const keelLight: readonly [number, number, number] =
    theme === "dark" ? [146, 152, 164] : [228, 224, 217];

  const creaseStroke =
    theme === "dark" ? "rgba(255, 255, 255, 0.22)" : "rgba(28, 25, 23, 0.14)";

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.65, 0.78 * scale);
  ctx.strokeStyle = creaseStroke;

  for (let i = 0; i < projectedFacets.length; i++) {
    const f = projectedFacets[i];
    ctx.beginPath();
    ctx.moveTo(f.a.x, f.a.y);
    ctx.lineTo(f.b.x, f.b.y);
    ctx.lineTo(f.c.x, f.c.y);
    ctx.closePath();

    ctx.fillStyle = f.isInner
      ? mixRgb(keelDark, keelLight, f.lit)
      : mixRgb(wingDark, wingLight, f.lit);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function PaperPlanesBackground({
  theme = "light",
  count = 6,
  interactive = true,
  accentColor = "#3982FE",
  contained = false,
  className = "",
}: PaperPlanesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<PaperPlanesTheme>(theme);
  const accentRef = useRef(accentColor);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    let width = 1;
    let height = 1;
    let isMobile = false;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const planes: Plane[] = [];
    const gusts: GustRing[] = [];

    const MAX_TRAIL_POINTS = 46;
    const TRAIL_STEP_PX = 7.5;

    const createAmbientPlane = (seedIndex: number, total: number): Plane => {
      const depth = 0.25 + ((seedIndex + 0.5) / Math.max(1, total)) * 0.75;
      const scale = (0.72 + depth * 0.44) * (isMobile ? 0.86 : 1);
      const heading =
        (seedIndex % 2 === 0 ? -0.32 : Math.PI + 0.26) +
        (Math.random() - 0.5) * 0.55;
      const targetSpeed = (56 + depth * 44) * (isMobile ? 0.82 : 1);

      const x = ((seedIndex + 0.5) / Math.max(1, total)) * width;
      const y = height * (0.18 + Math.random() * 0.64);

      // Seed a graceful short initial contrail so frame 1 already looks editorial
      const trail: TrailPoint[] = [];
      for (let step = 10; step >= 1; step--) {
        trail.push({
          x: x - Math.cos(heading) * (step * TRAIL_STEP_PX + 8 * scale),
          y:
            y -
            Math.sin(heading) * (step * TRAIL_STEP_PX + 8 * scale) +
            Math.sin(step * 0.35) * 2.5,
        });
      }

      return {
        x,
        y,
        vx: Math.cos(heading) * targetSpeed,
        vy: Math.sin(heading) * targetSpeed,
        heading,
        targetSpeed,
        bank: (Math.random() - 0.5) * 0.22,
        scale,
        depth,
        wanderAngle: heading,
        wanderSpeed: 0.26 + Math.random() * 0.24,
        wanderPhase: Math.random() * Math.PI * 2,
        turnBias: (seedIndex % 2 === 0 ? 1 : -1) * (0.08 + Math.random() * 0.1),
        trail,
        lastTrailX: x,
        lastTrailY: y,
        transient: false,
        age: 0,
        accentTrail: seedIndex === 0,
      };
    };

    const syncPlaneCount = () => {
      const target = Math.max(
        2,
        isMobile ? Math.min(4, Math.ceil(count * 0.65)) : count,
      );
      const ambient = planes.filter((p) => !p.transient);
      if (ambient.length < target) {
        for (let i = ambient.length; i < target; i++) {
          planes.push(createAmbientPlane(i, target));
        }
      } else if (ambient.length > target) {
        let toRemove = ambient.length - target;
        for (let i = planes.length - 1; i >= 0 && toRemove > 0; i--) {
          if (!planes[i].transient) {
            planes.splice(i, 1);
            toRemove--;
          }
        }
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
      syncPlaneCount();
    };

    measureAndResize();

    const launchPlane = (
      x: number,
      y: number,
      heading: number,
      speed: number,
    ) => {
      const maxTransient = isMobile ? 3 : 6;
      const transientIndices: number[] = [];
      for (let i = 0; i < planes.length; i++) {
        if (planes[i].transient) transientIndices.push(i);
      }
      if (transientIndices.length >= maxTransient) {
        planes.splice(transientIndices[0], 1);
      }

      const depth = 0.72 + Math.random() * 0.28;
      const scale = (0.94 + Math.random() * 0.2) * (isMobile ? 0.88 : 1);
      const targetSpeed = (78 + Math.random() * 28) * (isMobile ? 0.85 : 1);

      planes.push({
        x,
        y,
        vx: Math.cos(heading) * speed,
        vy: Math.sin(heading) * speed,
        heading,
        targetSpeed,
        bank: 0,
        scale,
        depth,
        wanderAngle: heading,
        wanderSpeed: 0.34,
        wanderPhase: Math.random() * Math.PI * 2,
        turnBias: (Math.random() < 0.5 ? 1 : -1) * 0.14,
        trail: [{ x, y }],
        lastTrailX: x,
        lastTrailY: y,
        transient: true,
        age: 0,
        accentTrail: true,
      });

      gusts.push({
        x,
        y,
        heading,
        life: 0.55,
        maxLife: 0.55,
        scale,
      });
    };

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      dragging: false,
      startX: 0,
      startY: 0,
      dragDist: 0,
    };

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
      if (!inside && !pointer.dragging) {
        pointer.active = false;
        return;
      }

      if (pointer.active) {
        pointer.vx = clamp(x - pointer.x, -50, 50);
        pointer.vy = clamp(y - pointer.y, -50, 50);
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }

      pointer.x = x;
      pointer.y = y;
      pointer.active = true;

      if (pointer.dragging) {
        pointer.dragDist = Math.hypot(x - pointer.startX, y - pointer.startY);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (isInteractiveTarget(e.target)) return;
      const { x, y, inside } = toLocalCoords(e.clientX, e.clientY);
      if (!inside) return;

      pointer.x = x;
      pointer.y = y;
      pointer.startX = x;
      pointer.startY = y;
      pointer.dragDist = 0;
      pointer.active = true;
      pointer.dragging = true;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointer.dragging) return;
      pointer.dragging = false;

      // Avoid launching when the user was highlighting text
      const selection = window.getSelection?.()?.toString() ?? "";
      if (selection.trim().length > 0) return;

      const { x, y } = toLocalCoords(e.clientX, e.clientY);
      const dx = x - pointer.startX;
      const dy = y - pointer.startY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 18) {
        // Aimed launch in the direction dragged
        const heading = Math.atan2(dy, dx);
        const launchSpeed = clamp(120 + dist * 1.4, 130, 260);
        launchPlane(pointer.startX, pointer.startY, heading, launchSpeed);
      } else {
        // Quick click: launch gracefully upward away from the nearest side edge
        const defaultHeading =
          x > width * 0.65
            ? -Math.PI * 0.78 + (Math.random() - 0.5) * 0.3
            : -Math.PI * 0.22 + (Math.random() - 0.5) * 0.3;
        launchPlane(x, y, defaultHeading, 165);
      }

      if (e.pointerType === "touch") {
        pointer.active = false;
      }
    };

    const onPointerCancel = () => {
      pointer.dragging = false;
      pointer.active = false;
    };

    let rafId = 0;
    let isVisible = !document.hidden;
    let isInViewport = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (now: number, staticOnly = false) => {
      const dt = staticOnly ? 0 : clamp((now - lastTime) / 1000, 0.001, 0.045);
      lastTime = now;
      elapsed += dt;

      const activeTheme = themeRef.current;
      const accent = accentRef.current;
      const isDark = activeTheme === "dark";

      ctx.clearRect(0, 0, width, height);

      // Update plane aerodynamics
      if (!staticOnly) {
        const margin = Math.min(115, Math.min(width, height) * 0.16);

        for (let i = planes.length - 1; i >= 0; i--) {
          const p = planes[i];
          p.age += dt;

          // Smooth wandering glide heading
          const wanderCurve =
            Math.sin(elapsed * p.wanderSpeed + p.wanderPhase) * 0.42 +
            Math.sin(elapsed * p.wanderSpeed * 0.47 + p.wanderPhase * 1.7) *
              0.24 +
            p.turnBias;

          let desiredHeading = p.heading + wanderCurve * dt * 1.15;

          // Gentle aerodynamic boundary steering for ambient planes
          if (!p.transient) {
            let steerX = 0;
            let steerY = 0;
            if (p.x < margin) steerX += (margin - p.x) / margin;
            else if (p.x > width - margin)
              steerX -= (p.x - (width - margin)) / margin;

            if (p.y < margin) steerY += (margin - p.y) / margin;
            else if (p.y > height - margin)
              steerY -= (p.y - (height - margin)) / margin;

            if (steerX !== 0 || steerY !== 0) {
              const boundaryAngle = Math.atan2(steerY, steerX);
              const diff = wrapAngle(boundaryAngle - p.heading);
              desiredHeading += diff * dt * 1.65;
            }
          }

          // Soft separation between nearby planes so they never crowd
          for (let j = 0; j < planes.length; j++) {
            if (i === j) continue;
            const other = planes[j];
            const dx = p.x - other.x;
            const dy = p.y - other.y;
            const distSq = dx * dx + dy * dy;
            const minSep = 88;
            if (distSq < minSep * minSep && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const awayAngle = Math.atan2(dy, dx);
              const diff = wrapAngle(awayAngle - p.heading);
              desiredHeading += diff * (1 - dist / minSep) * dt * 1.3;
            }
          }

          // Cursor thermal updraft: nearby planes smoothly bank & curve around pointer
          if (interactive && pointer.active && !pointer.dragging) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const updraftRadius = 155;
            if (distSq < updraftRadius * updraftRadius && distSq > 4) {
              const dist = Math.sqrt(distSq);
              const strength = 1 - dist / updraftRadius;
              const awayAngle = Math.atan2(dy, dx);
              const diff = wrapAngle(awayAngle - p.heading);
              desiredHeading += diff * strength * dt * 2.5;
              p.vx += pointer.vx * strength * 0.04;
              p.vy += pointer.vy * strength * 0.04;
            }
          }

          const maxTurnRate = 2.15;
          const headingDelta = clamp(
            wrapAngle(desiredHeading - p.heading),
            -maxTurnRate * dt,
            maxTurnRate * dt,
          );
          const turnRate = headingDelta / Math.max(dt, 0.001);
          p.heading = wrapAngle(p.heading + headingDelta);

          // True aerodynamic banking: roll into the turn smoothly
          const targetBank = clamp(turnRate * 0.62, -0.88, 0.88);
          p.bank += (targetBank - p.bank) * Math.min(1, dt * 6.5);

          // Speed glides down smoothly from launch bursts to calm cruise speed
          const currentSpeed = Math.hypot(p.vx, p.vy) || p.targetSpeed;
          const climbModifier = Math.sin(p.heading) * 8; // slightly faster diving, slower climbing
          const desiredSpeed = Math.max(36, p.targetSpeed + climbModifier);
          const nextSpeed =
            currentSpeed +
            (desiredSpeed - currentSpeed) * Math.min(1, dt * 2.2);

          p.vx = Math.cos(p.heading) * nextSpeed;
          p.vy = Math.sin(p.heading) * nextSpeed;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          // Distance-locked trail points so dashes stay anchored in air (zero crawling)
          const tailX = p.x - Math.cos(p.heading) * (9.5 * p.scale);
          const tailY = p.y - Math.sin(p.heading) * (9.5 * p.scale);
          if (
            Math.hypot(tailX - p.lastTrailX, tailY - p.lastTrailY) >=
            TRAIL_STEP_PX
          ) {
            p.trail.push({ x: tailX, y: tailY });
            p.lastTrailX = tailX;
            p.lastTrailY = tailY;
            if (p.trail.length > MAX_TRAIL_POINTS) {
              p.trail.shift();
            }
          }

          // Retire launched planes gracefully once they glide off-canvas
          if (p.transient) {
            const offscreen =
              p.x < -120 ||
              p.x > width + 120 ||
              p.y < -120 ||
              p.y > height + 120;
            if ((offscreen && p.age > 1.2) || p.age > 18) {
              planes.splice(i, 1);
            }
          } else {
            // Soft safety wrap if container resizes sharply
            if (p.x < -140) p.x = width + 60;
            else if (p.x > width + 140) p.x = -60;
            if (p.y < -140) p.y = height + 60;
            else if (p.y > height + 140) p.y = -60;
          }
        }
      }

      // Draw crisp launch air-puff arcs
      if (!staticOnly && gusts.length > 0) {
        for (let i = gusts.length - 1; i >= 0; i--) {
          const g = gusts[i];
          g.life -= dt;
          if (g.life <= 0) {
            gusts[i] = gusts[gusts.length - 1];
            gusts.pop();
            continue;
          }

          const progress = 1 - g.life / g.maxLife;
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const radius = (10 + easeOut * 28) * g.scale;
          const alpha = (1 - progress) * (isDark ? 0.34 : 0.24);

          ctx.save();
          ctx.translate(g.x, g.y);
          ctx.rotate(g.heading);
          ctx.strokeStyle = accent;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1.1;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(-6 * easeOut, 0, radius, Math.PI * 0.72, Math.PI * 1.28);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Sort planes by depth so nearer planes glide cleanly over distant ones
      planes.sort((a, b) => a.depth - b.depth);

      // Draw anchored dashed contrails & sculpted origami planes
      for (let i = 0; i < planes.length; i++) {
        const p = planes[i];
        const fadeOutTransient = p.transient
          ? clamp((18 - p.age) / 2.2, 0, 1)
          : 1;
        const planeAlpha = (0.62 + p.depth * 0.36) * fadeOutTransient;

        // Distance-locked ink dashes fading cleanly toward the tail
        if (p.trail.length > 2) {
          ctx.save();
          ctx.lineCap = "round";
          const maxTrailAlpha = (isDark ? 0.28 : 0.24) * fadeOutTransient;

          for (let j = 0; j < p.trail.length - 1; j++) {
            if (j % 2 !== 0) continue; // Crisp dash / gap alternation
            const t = j / (p.trail.length - 1);
            const dashAlpha = Math.pow(t, 1.75) * maxTrailAlpha;
            if (dashAlpha <= 0.008) continue;

            const ptA = p.trail[j];
            const ptB = p.trail[j + 1];

            ctx.beginPath();
            ctx.moveTo(ptA.x, ptA.y);
            ctx.lineTo(ptB.x, ptB.y);
            ctx.lineWidth = (0.55 + t * 0.65) * p.scale;
            ctx.strokeStyle = p.accentTrail
              ? accent
              : isDark
                ? "#E4E4E7"
                : "#78716C";
            ctx.globalAlpha = p.accentTrail ? dashAlpha * 1.25 : dashAlpha;
            ctx.stroke();
          }
          ctx.restore();
        }

        drawOrigamiPlane(
          ctx,
          p.x,
          p.y,
          p.heading,
          p.bank,
          p.scale,
          planeAlpha,
          activeTheme,
        );
      }

      // Crisp aimed launch preview while dragging
      if (interactive && pointer.dragging && pointer.dragDist >= 18) {
        const dx = pointer.x - pointer.startX;
        const dy = pointer.y - pointer.startY;
        const aimHeading = Math.atan2(dy, dx);
        const previewLen = Math.min(110, pointer.dragDist);
        const endX = pointer.startX + Math.cos(aimHeading) * previewLen;
        const endY = pointer.startY + Math.sin(aimHeading) * previewLen;

        ctx.save();
        ctx.strokeStyle = accent;
        ctx.globalAlpha = isDark ? 0.55 : 0.48;
        ctx.lineWidth = 1.2;
        ctx.lineCap = "round";
        ctx.setLineDash([2.5, 5.5]);
        ctx.beginPath();
        ctx.moveTo(pointer.startX, pointer.startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.restore();

        drawOrigamiPlane(
          ctx,
          pointer.startX,
          pointer.startY,
          aimHeading,
          0,
          isMobile ? 0.92 : 1.05,
          0.92,
          activeTheme,
          false,
        );
      }

      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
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
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerCancel);
      window.addEventListener("pointerleave", onPointerCancel);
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
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("pointerleave", onPointerCancel);
    };
  }, [contained, count, interactive]);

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
