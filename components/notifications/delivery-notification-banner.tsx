"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* -------------------------------------------------------------------------- */
/* Exact Cubic Bezier Route Math (De Casteljau Split + Uniform Arc Sampling)  */
/* -------------------------------------------------------------------------- */

type Point = Readonly<{ x: number; y: number }>;

const ROUTE_P0: Point = { x: 24, y: 52 };
const ROUTE_P1: Point = { x: 112, y: 52 };
const ROUTE_P2: Point = { x: 184, y: 26 };
const ROUTE_P3: Point = { x: 280, y: 26 };
const PROGRESS_T = 0.7;

function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function splitCubicBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  t: number,
) {
  const p01 = lerpPoint(p0, p1, t);
  const p12 = lerpPoint(p1, p2, t);
  const p23 = lerpPoint(p2, p3, t);
  const p012 = lerpPoint(p01, p12, t);
  const p123 = lerpPoint(p12, p23, t);
  const split = lerpPoint(p012, p123, t);

  return {
    first: [p0, p01, p012, split] as const,
    second: [split, p123, p23, p3] as const,
    split,
  };
}

function cubicPath(p0: Point, p1: Point, p2: Point, p3: Point): string {
  return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
}

function evalCubic(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  t: number,
): { x: number; y: number; angle: number } {
  const u = 1 - t;
  const x =
    u * u * u * p0.x +
    3 * u * u * t * p1.x +
    3 * u * t * t * p2.x +
    t * t * t * p3.x;
  const y =
    u * u * u * p0.y +
    3 * u * u * t * p1.y +
    3 * u * t * t * p2.y +
    t * t * t * p3.y;

  const dx =
    3 * u * u * (p1.x - p0.x) +
    6 * u * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);
  const dy =
    3 * u * u * (p1.y - p0.y) +
    6 * u * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);

  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

function sampleUniformCurve(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  steps: number,
) {
  const denseCount = 80;
  const dense: Array<{ t: number; dist: number }> = [{ t: 0, dist: 0 }];
  let prev = evalCubic(p0, p1, p2, p3, 0);
  let totalDist = 0;

  for (let i = 1; i <= denseCount; i += 1) {
    const t = i / denseCount;
    const curr = evalCubic(p0, p1, p2, p3, t);
    totalDist += Math.hypot(curr.x - prev.x, curr.y - prev.y);
    dense.push({ t, dist: totalDist });
    prev = curr;
  }

  const xs: number[] = [];
  const ys: number[] = [];
  const angles: number[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const targetDist = (i / steps) * totalDist;
    let segIdx = 0;
    while (segIdx < dense.length - 2 && dense[segIdx + 1].dist < targetDist) {
      segIdx += 1;
    }
    const a = dense[segIdx];
    const b = dense[segIdx + 1];
    const ratio =
      b.dist === a.dist ? 0 : (targetDist - a.dist) / (b.dist - a.dist);
    const t = a.t + (b.t - a.t) * ratio;
    const pt = evalCubic(p0, p1, p2, p3, t);
    xs.push(Number(pt.x.toFixed(2)));
    ys.push(Number(pt.y.toFixed(2)));
    angles.push(Number(pt.angle.toFixed(2)));
  }

  return { xs, ys, angles };
}

const ROUTE_SPLIT = splitCubicBezier(
  ROUTE_P0,
  ROUTE_P1,
  ROUTE_P2,
  ROUTE_P3,
  PROGRESS_T,
);

const COMPLETED_ROUTE_PATH = cubicPath(...ROUTE_SPLIT.first);
const REMAINING_ROUTE_PATH = cubicPath(...ROUTE_SPLIT.second);
const COURIER_TRACK = sampleUniformCurve(...ROUTE_SPLIT.first, 14);
const FINAL_COURIER = {
  x: COURIER_TRACK.xs[COURIER_TRACK.xs.length - 1],
  y: COURIER_TRACK.ys[COURIER_TRACK.ys.length - 1],
  angle: COURIER_TRACK.angles[COURIER_TRACK.angles.length - 1],
};

/* -------------------------------------------------------------------------- */
/* Bare Inline Dual-Tone SVG Icons (Zero Background Color)                    */
/* -------------------------------------------------------------------------- */

function PackageDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M10 2.75L16.25 6.2V13.8L10 17.25L3.75 13.8V6.2L10 2.75Z"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <path
        d="M10 2.75L16.25 6.2L10 9.65L3.75 6.2L10 2.75Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M10 2.75L16.25 6.2V13.8L10 17.25L3.75 13.8V6.2L10 2.75Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M3.9 6.3L10 9.65L16.1 6.3M10 9.65V17.1M6.85 4.5L13.15 7.95"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.75 4.75L11.25 11.25M11.25 4.75L4.75 11.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Architectural Transit Map Canvas                                           */
/* -------------------------------------------------------------------------- */

function DeliveryRouteMap({
  reducedMotion,
}: Readonly<{ reducedMotion: boolean }>) {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-[14px] bg-[#F7F6F2]"
    >
      <svg viewBox="0 0 324 76" fill="none" className="block h-[76px] w-full">
        {/* Subtle monochrome architectural map blocks */}
        <rect x="8" y="8" width="44" height="24" rx="4" fill="#F0EEE8" />
        <rect x="64" y="6" width="52" height="16" rx="4" fill="#F0EEE8" />
        <rect x="130" y="46" width="60" height="22" rx="4" fill="#F0EEE8" />
        <rect x="206" y="48" width="48" height="20" rx="4" fill="#F0EEE8" />
        <rect x="266" y="48" width="48" height="20" rx="4" fill="#F0EEE8" />

        {/* Quiet intersecting neighborhood street lines */}
        <path
          d="M 58 0 V 76 M 122 0 V 76 M 198 0 V 76 M 260 0 V 76"
          stroke="#ECE9E0"
          strokeWidth="1.25"
        />
        <path
          d="M 0 38 H 324 M 0 64 H 122 M 122 14 H 324"
          stroke="#ECE9E0"
          strokeWidth="1.25"
        />

        {/* Remaining route — crisp dashed path to destination */}
        <path
          d={REMAINING_ROUTE_PATH}
          stroke="#CFCBC0"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3.5 4.5"
        />

        {/* Completed route — smooth dark ink drawing behind courier */}
        <motion.path
          d={COMPLETED_ROUTE_PATH}
          stroke="#171717"
          strokeWidth="2.1"
          strokeLinecap="round"
          initial={reducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: reducedMotion ? 0 : 0.92,
            delay: reducedMotion ? 0 : 0.14,
            ease: EASE_OUT,
          }}
        />

        {/* Origin dispatch marker */}
        <circle
          cx={ROUTE_P0.x}
          cy={ROUTE_P0.y}
          r="3.2"
          fill="#171717"
          stroke="#F7F6F2"
          strokeWidth="1.5"
        />

        {/* Subtle resting ripple around the courier's live position */}
        {!reducedMotion ? (
          <motion.circle
            cx={FINAL_COURIER.x}
            cy={FINAL_COURIER.y}
            r="6"
            stroke="#171717"
            strokeWidth="1"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{
              opacity: [0, 0.22, 0],
              scale: [0.85, 2.2, 2.4],
            }}
            transition={{
              delay: 1.05,
              duration: 2.2,
              repeat: Number.POSITIVE_INFINITY,
              repeatDelay: 0.9,
              ease: EASE_OUT,
            }}
            style={{
              transformOrigin: `${FINAL_COURIER.x}px ${FINAL_COURIER.y}px`,
            }}
          />
        ) : null}

        {/* Destination bare dual-tone home mark (zero background container) */}
        <g transform="translate(287, 17)">
          <path
            d="M 2.5 7.6 L 8.5 2.75 L 14.5 7.6 V 14.25 C 14.5 14.8 14.05 15.25 13.5 15.25 H 3.5 C 2.95 15.25 2.5 14.8 2.5 14.25 V 7.6 Z"
            fill="#171717"
            fillOpacity="0.1"
            stroke="#525252"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M 6.75 15.25 V 10.75 H 10.25 V 15.25"
            stroke="#525252"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Courier delivery van gliding directly along the bezier curve */}
        <motion.g
          initial={
            reducedMotion
              ? {
                  x: FINAL_COURIER.x,
                  y: FINAL_COURIER.y,
                  rotate: FINAL_COURIER.angle,
                }
              : {
                  x: COURIER_TRACK.xs[0],
                  y: COURIER_TRACK.ys[0],
                  rotate: COURIER_TRACK.angles[0],
                }
          }
          animate={
            reducedMotion
              ? {
                  x: FINAL_COURIER.x,
                  y: FINAL_COURIER.y,
                  rotate: FINAL_COURIER.angle,
                }
              : {
                  x: COURIER_TRACK.xs,
                  y: COURIER_TRACK.ys,
                  rotate: COURIER_TRACK.angles,
                }
          }
          transition={{
            duration: reducedMotion ? 0 : 0.92,
            delay: reducedMotion ? 0 : 0.14,
            ease: EASE_OUT,
          }}
        >
          {/* Knockout stroke so street lines break cleanly around the silhouette */}
          <path
            d="M -9 -5.2 H 1.5 Q 2.5 -5.2 2.5 -4.2 V -2.8 H 6.2 Q 7.2 -2.8 7.8 -1.9 L 9.5 0.5 Q 9.9 1.1 9.9 1.8 V 2.6 Q 9.9 3.3 9.1 3.3 H -9 Q -10 3.3 -10 2.3 V -4.2 Q -10 -5.2 -9 -5.2 Z"
            fill="#F7F6F2"
            stroke="#F7F6F2"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Van cargo body */}
          <path
            d="M -9 -5.2 H 1.5 Q 2.5 -5.2 2.5 -4.2 V 3.2 H -9 Q -10 3.2 -10 2.2 V -4.2 Q -10 -5.2 -9 -5.2 Z"
            fill="#171717"
          />
          {/* Van cab */}
          <path
            d="M 2.5 -2.8 H 6.1 Q 7.1 -2.8 7.7 -1.9 L 9.4 0.5 Q 9.8 1.1 9.8 1.8 V 2.4 Q 9.8 3.2 9 3.2 H 2.5 Z"
            fill="#262626"
          />
          {/* Windshield cutout */}
          <path d="M 3.9 -1.5 H 6 L 7.5 0.6 H 3.9 Z" fill="#F7F6F2" />
          {/* Wheels */}
          <circle
            cx="-5.8"
            cy="3.4"
            r="2.15"
            fill="#171717"
            stroke="#F7F6F2"
            strokeWidth="1"
          />
          <circle cx="-5.8" cy="3.4" r="0.7" fill="#F7F6F2" />
          <circle
            cx="5.6"
            cy="3.4"
            r="2.15"
            fill="#171717"
            stroke="#F7F6F2"
            strokeWidth="1"
          />
          <circle cx="5.6" cy="3.4" r="0.7" fill="#F7F6F2" />
        </motion.g>
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Types & Component                                                          */
/* -------------------------------------------------------------------------- */

export type DeliveryNotificationBannerProps = Readonly<
  {
    status?: string;
    eta?: string;
    orderId?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const DeliveryNotificationBanner = forwardRef<
  HTMLOutputElement,
  DeliveryNotificationBannerProps
>(
  (
    {
      className,
      status = "Out for delivery",
      eta = "Arriving today by 6:15 pm",
      orderId = "#4821",
      showTriggerLabel = "Show delivery update",
      onDismiss,
      onShow,
      ...props
    },
    ref,
  ) => {
    const [open, setOpen] = useState(true);
    const reducedMotion = Boolean(useReducedMotion());

    const handleDismiss = () => {
      if (!open) return;
      setOpen(false);
      onDismiss?.();
    };

    const handleShow = () => {
      setOpen(true);
      onShow?.();
    };

    return (
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="trigger"
            type="button"
            onClick={handleShow}
            initial={
              reducedMotion ? false : { opacity: 0, y: 6, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, filter: "blur(3px)" }
            }
            transition={{
              duration: reducedMotion ? 0.1 : 0.24,
              ease: EASE_OUT,
            }}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 font-sans text-[12.5px] font-medium tracking-[-0.01em] text-neutral-700 shadow-[0_8px_22px_-8px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.06)] transition-[color,opacity] duration-150 hover:text-neutral-950 focus-visible:outline-none active:opacity-80",
              className,
            )}
          >
            <PackageDuotoneIcon className="h-4 w-4 text-neutral-800" />
            <span>{showTriggerLabel}</span>
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={
              reducedMotion ? false : { opacity: 0, y: -8, filter: "blur(5px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, filter: "blur(4px)" }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.34,
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="delivery-notification-banner"
              className={cn(
                "group relative block w-[356px] max-w-full overflow-hidden rounded-[22px] bg-white p-4 font-sans select-none",
                "shadow-[0_22px_50px_-16px_rgba(15,23,42,0.11),0_4px_14px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
                className,
              )}
              {...props}
            >
              {/* Top row: bare dual-tone package icon + status + order id + bare close */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <PackageDuotoneIcon className="mt-0.5 h-[19px] w-[19px] shrink-0 text-neutral-900" />

                  <div className="min-w-0">
                    <p className="truncate text-[14px] leading-snug font-semibold tracking-[-0.02em] text-neutral-950">
                      {status}
                    </p>
                    <p className="mt-0.5 truncate text-[12.5px] leading-snug text-neutral-500">
                      {eta}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 pt-0.5">
                  <span className="font-mono text-[11.5px] text-neutral-400 tabular-nums">
                    {orderId}
                  </span>

                  <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Dismiss notification"
                    className="-mr-0.5 flex size-5 cursor-pointer items-center justify-center text-neutral-400 transition-[color,opacity] duration-150 hover:text-neutral-950 focus-visible:outline-none active:opacity-75"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Minimalist borderless transit map with animated bezier courier */}
              <div className="mt-3.5">
                <DeliveryRouteMap reducedMotion={reducedMotion} />
              </div>

              {/* Clean sentence-case milestones — zero badges, zero uppercase */}
              <div className="mt-2.5 flex items-center justify-between px-0.5 text-[11.5px] tracking-[-0.01em]">
                <span className="text-neutral-400">Dispatched</span>

                <span className="flex items-center gap-1.5 font-medium text-neutral-900">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-neutral-900"
                  />
                  <span>On the way</span>
                </span>

                <span className="text-neutral-400">Delivered</span>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

DeliveryNotificationBanner.displayName = "DeliveryNotificationBanner";
