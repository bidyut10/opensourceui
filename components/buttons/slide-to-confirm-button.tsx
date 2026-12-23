"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type SVGProps,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

import { cn } from "@/lib/cn";

const PAD = 4;
const KNOB = 48;
const DEFAULT_TRACK_WIDTH = 288;
const CONFIRM_THRESHOLD = 0.86;
const PRESS_NUDGE = 3;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Gooey multi-droplet knob calibration (56px track, 4px pad, 48px lead knob):
 * Lead droplet tracks pointer tightly; two nested trailing droplets (38px & 28px)
 * sit completely invisible inside the 48px sphere at rest, then lag behind during
 * fast drags and spring releases to stretch the knob into a smooth liquid capsule.
 */
const GOOEY = {
  blur: 5,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10",
  filterPad: 20,
} as const;

const LEAD_SPRING = {
  stiffness: 680,
  damping: 42,
  mass: 0.45,
};

const TRAIL_SPRING = {
  stiffness: 260,
  damping: 25,
  mass: 0.88,
};

const TRAIL_SECONDARY_SPRING = {
  stiffness: 175,
  damping: 22,
  mass: 1.05,
};

/* -------------------------------------------------------------------------- */
/* Inline Dual-Tone & Animated SVG Icons                                      */
/* -------------------------------------------------------------------------- */

function ArrowRightDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {/* Subtle dual-tone motion wake behind the shaft */}
      <circle
        cx="5.25"
        cy="10"
        r="1.35"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <path
        d="M7.25 10H15.25"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <path
        d="M11.5 6.25L15.25 10L11.5 13.75"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckAnimatedDuotoneIcon({
  reducedMotion,
  className,
}: Readonly<{
  reducedMotion: boolean;
  className?: string;
}>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="10" cy="10" r="7.5" fill="currentColor" fillOpacity="0.14" />
      <motion.path
        d="M6.4 10.25L8.9 12.75L13.8 7.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: reducedMotion ? 0 : 0.34,
          delay: reducedMotion ? 0 : 0.08,
          ease: EASE_OUT,
        }}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type SlideToConfirmButtonProps = Readonly<
  {
    label?: string;
    confirmedLabel?: string;
    onConfirm?: () => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "onConfirm">
>;

/* -------------------------------------------------------------------------- */
/* SlideToConfirmButton Component                                             */
/* -------------------------------------------------------------------------- */

// Slide-to-confirm — drag the liquid knob across the track to commit an action.
export const SlideToConfirmButton = forwardRef<
  HTMLDivElement,
  SlideToConfirmButtonProps
>(
  (
    {
      className,
      label = "Slide to confirm",
      confirmedLabel = "Confirmed",
      onConfirm,
      ...props
    },
    ref,
  ) => {
    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
    const filterId = `slide-confirm-goo-${safeId}`;
    const reducedMotion = Boolean(useReducedMotion());

    const trackRef = useRef<HTMLDivElement>(null);
    const draggingRef = useRef(false);
    const confirmedRef = useRef(false);
    const commitZoneRef = useRef(false);
    const pointerIdRef = useRef<number | null>(null);
    const startClientXRef = useRef(0);
    const startXRef = useRef(0);

    const [trackWidth, setTrackWidth] = useState(DEFAULT_TRACK_WIDTH);
    const [dragging, setDragging] = useState(false);
    const [inCommitZone, setInCommitZone] = useState(false);
    const [confirmed, setConfirmed] = useState(false);

    const maxX = Math.max(0, trackWidth - KNOB - PAD * 2);

    const rawX = useMotionValue(0);
    const maxXMotion = useMotionValue(DEFAULT_TRACK_WIDTH - KNOB - PAD * 2);

    const leadX = useSpring(rawX, LEAD_SPRING);
    const trailX = useSpring(rawX, TRAIL_SPRING);
    const trailSecondaryX = useSpring(rawX, TRAIL_SECONDARY_SPRING);

    const activeKnobX = reducedMotion ? rawX : leadX;

    // Progress wash width tracks the center of the moving knob smoothly
    const fillWidth = useTransform(activeKnobX, (v) =>
      Math.max(0, v + PAD + KNOB / 2),
    );

    // Resting label fades smoothly out as the knob glides across the track
    const labelOpacity = useTransform(
      [activeKnobX, maxXMotion],
      ([v, m]: number[]) => {
        if (m <= 0) return 1;
        return Math.max(0, 1 - (v / m) * 1.45);
      },
    );

    // Measure actual rendered track width (supports custom className widths & resizes)
    useLayoutEffect(() => {
      const node = trackRef.current;
      if (!node) return;

      const measure = () => {
        const w = node.offsetWidth;
        if (w > 0) {
          setTrackWidth((prev) => (prev === w ? prev : w));
        }
      };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }, []);

    // Keep MotionValues synchronized if the track resizes mid-life or after confirmation
    useEffect(() => {
      maxXMotion.set(maxX);
      if (confirmedRef.current) {
        rawX.jump(maxX);
      } else if (!draggingRef.current && rawX.get() > maxX) {
        rawX.set(maxX);
      }
    }, [maxX, maxXMotion, rawX]);

    const commit = useCallback(() => {
      if (confirmedRef.current) return;
      confirmedRef.current = true;
      commitZoneRef.current = false;
      setInCommitZone(false);
      setConfirmed(true);
      rawX.set(maxX);
      onConfirm?.();
    }, [maxX, onConfirm, rawX]);

    const finishDrag = useCallback(
      (cancelled: boolean, target?: HTMLButtonElement | null) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        setDragging(false);

        const activeId = pointerIdRef.current;
        pointerIdRef.current = null;
        if (target && activeId !== null && target.hasPointerCapture(activeId)) {
          try {
            target.releasePointerCapture(activeId);
          } catch {
            // Pointer already released by browser
          }
        }

        if (confirmedRef.current) return;

        const current = rawX.get();
        if (!cancelled && maxX > 0 && current >= maxX * CONFIRM_THRESHOLD) {
          commit();
          return;
        }

        commitZoneRef.current = false;
        setInCommitZone(false);
        rawX.set(0);
      },
      [commit, maxX, rawX],
    );

    const handleDown = useCallback(
      (event: ReactPointerEvent<HTMLButtonElement>) => {
        if (confirmedRef.current) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;

        draggingRef.current = true;
        pointerIdRef.current = event.pointerId;
        startClientXRef.current = event.clientX;
        startXRef.current = rawX.get();
        setDragging(true);

        event.currentTarget.setPointerCapture(event.pointerId);

        // Subtle liquid anticipation pull when first gripping at origin
        if (!reducedMotion && startXRef.current < 1 && maxX > PRESS_NUDGE) {
          rawX.set(PRESS_NUDGE);
        }
      },
      [maxX, rawX, reducedMotion],
    );

    const handleMove = useCallback(
      (event: ReactPointerEvent<HTMLButtonElement>) => {
        if (!draggingRef.current || confirmedRef.current) return;
        if (
          pointerIdRef.current !== null &&
          event.pointerId !== pointerIdRef.current
        ) {
          return;
        }

        const delta = event.clientX - startClientXRef.current;
        const clamped = Math.min(Math.max(startXRef.current + delta, 0), maxX);
        rawX.set(clamped);

        const nearEnd = maxX > 0 && clamped >= maxX * CONFIRM_THRESHOLD;
        if (nearEnd !== commitZoneRef.current) {
          commitZoneRef.current = nearEnd;
          setInCommitZone(nearEnd);
        }
      },
      [maxX, rawX],
    );

    const handleKeyDown = useCallback(
      (event: ReactKeyboardEvent<HTMLButtonElement>) => {
        if (confirmedRef.current) return;
        if (event.key === "Enter" || event.key === " " || event.key === "End") {
          event.preventDefault();
          commit();
        }
      },
      [commit],
    );

    return (
      <div
        ref={ref}
        data-slot="slide-to-confirm-button"
        data-confirmed={confirmed || undefined}
        data-dragging={dragging || undefined}
        className="inline-block font-sans select-none"
        {...props}
      >
        <div
          ref={trackRef}
          className={cn(
            // Outer track stays overflow-visible so the SVG gooey blur kernel
            // never clips flat at the left/right edges; inner fill clips cleanly.
            "relative isolate h-14 w-72 touch-none rounded-full p-1 transition-[background-color,box-shadow] duration-300",
            confirmed
              ? "bg-emerald-600 shadow-[inset_0_2px_6px_rgba(0,0,0,0.16),0_12px_28px_-12px_rgba(5,150,105,0.45)]"
              : inCommitZone
                ? "bg-[#E9F3EE] shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)]"
                : "bg-[#F2F0EB] shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)]",
            className,
          )}
        >
          {/* Clipped inner surface for progressive drag wash & track labels */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
            {/* Soft progress wake following the liquid knob */}
            {!confirmed ? (
              <motion.div
                aria-hidden="true"
                style={{ width: fillWidth }}
                className={cn(
                  "absolute inset-y-0 left-0 rounded-full transition-colors duration-250",
                  inCommitZone
                    ? "bg-emerald-500/[0.16]"
                    : "bg-neutral-900/[0.045]",
                )}
              />
            ) : null}

            {/* Label Layer — Overlapping blur-glide crossfade with directional shimmer */}
            <AnimatePresence mode="sync" initial={false}>
              {confirmed ? (
                <motion.span
                  key="confirmed-label"
                  role="status"
                  aria-live="polite"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: -8, filter: "blur(4px)" }
                  }
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={{
                    duration: reducedMotion ? 0.1 : 0.32,
                    delay: reducedMotion ? 0 : 0.06,
                    ease: EASE_OUT,
                  }}
                  className="absolute inset-0 flex items-center justify-center pr-8 text-[13.5px] font-medium tracking-[-0.015em] text-white"
                >
                  {confirmedLabel}
                </motion.span>
              ) : (
                <motion.span
                  key="prompt-label"
                  aria-hidden="true"
                  style={{ opacity: labelOpacity }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, filter: "blur(3px)" }
                  }
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                  className="absolute inset-0 flex items-center justify-center pl-8 text-[13.5px] font-medium tracking-[-0.015em]"
                >
                  <span className="relative inline-block">
                    <span className="text-neutral-500">{label}</span>

                    {!reducedMotion && !dragging ? (
                      <motion.span
                        className="pointer-events-none absolute inset-0 bg-clip-text text-transparent"
                        style={{
                          backgroundImage:
                            "linear-gradient(105deg, transparent 34%, #171717 50%, transparent 66%)",
                          backgroundSize: "300% 100%",
                          WebkitBackgroundClip: "text",
                        }}
                        initial={{ backgroundPosition: "100% 0%" }}
                        animate={{ backgroundPosition: "0% 0%" }}
                        transition={{
                          duration: 1.9,
                          repeat: Number.POSITIVE_INFINITY,
                          repeatDelay: 0.7,
                          ease: [0.37, 0, 0.63, 1],
                        }}
                      >
                        {label}
                      </motion.span>
                    ) : null}
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Inline SVG Gooey Liquid Filter */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute h-0 w-0 overflow-hidden"
          >
            <defs>
              <filter
                id={filterId}
                x="-25%"
                y="-40%"
                width="150%"
                height="180%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={GOOEY.blur}
                  result="blur"
                />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values={GOOEY.matrix}
                  result="goo"
                />
              </filter>
            </defs>
          </svg>

          {/* Filtered Gooey Liquid Knob Layer (z-10) — unclipped with dynamic shadow */}
          <div
            aria-hidden="true"
            style={{ inset: -GOOEY.filterPad }}
            className={cn(
              "pointer-events-none absolute z-10 transition-[filter] duration-250",
              confirmed
                ? "[filter:drop-shadow(0_3px_10px_rgba(4,120,87,0.28))_drop-shadow(0_1px_2px_rgba(0,0,0,0.1))]"
                : "[filter:drop-shadow(0_4px_10px_rgba(15,23,42,0.12))_drop-shadow(0_1px_2.5px_rgba(15,23,42,0.08))]",
            )}
          >
            <div
              className="relative h-full w-full"
              style={{
                padding: GOOEY.filterPad,
                filter: reducedMotion ? undefined : `url(#${filterId})`,
              }}
            >
              <div className="relative h-full w-full">
                {/* Secondary trailing droplet — creates organic liquid wake on fast swipes */}
                {!reducedMotion ? (
                  <motion.span
                    style={{
                      x: trailSecondaryX,
                      top: PAD + 10,
                      left: PAD + 10,
                      width: 28,
                      height: 28,
                      willChange: "transform",
                    }}
                    className="absolute block rounded-full bg-white"
                  />
                ) : null}

                {/* Primary trailing droplet — stretches the knob mid-drag and on snap-back */}
                {!reducedMotion ? (
                  <motion.span
                    style={{
                      x: trailX,
                      top: PAD + 5,
                      left: PAD + 5,
                      width: 38,
                      height: 38,
                      willChange: "transform",
                    }}
                    className="absolute block rounded-full bg-white"
                  />
                ) : null}

                {/* Lead liquid sphere */}
                <motion.span
                  style={{
                    x: activeKnobX,
                    top: PAD,
                    left: PAD,
                    width: KNOB,
                    height: KNOB,
                    willChange: "transform",
                  }}
                  className="absolute block rounded-full bg-white"
                />
              </div>
            </div>
          </div>

          {/* Crisp Unfiltered Interactive Knob Hitbox & Icon Layer (z-20) */}
          <motion.button
            type="button"
            aria-label={confirmed ? confirmedLabel : label}
            aria-disabled={confirmed || undefined}
            disabled={confirmed}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={(event) => finishDrag(false, event.currentTarget)}
            onPointerCancel={(event) => finishDrag(true, event.currentTarget)}
            onLostPointerCapture={(event) =>
              finishDrag(false, event.currentTarget)
            }
            onKeyDown={handleKeyDown}
            style={{
              x: activeKnobX,
              top: PAD,
              left: PAD,
              width: KNOB,
              height: KNOB,
              willChange: "transform",
            }}
            className={cn(
              "absolute z-20 flex touch-none items-center justify-center rounded-full bg-transparent outline-none",
              "focus-visible:shadow-[0_0_0_3px_rgba(23,23,23,0.16)]",
              confirmed
                ? "cursor-default"
                : dragging
                  ? "cursor-grabbing"
                  : "cursor-grab",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {confirmed ? (
                <motion.span
                  key="check"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="flex items-center justify-center text-emerald-600"
                >
                  <CheckAnimatedDuotoneIcon
                    reducedMotion={reducedMotion}
                    className="h-5 w-5"
                  />
                </motion.span>
              ) : (
                <motion.span
                  key="arrow"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, filter: "blur(2px)" }
                  }
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className={cn(
                    "flex items-center justify-center transition-colors duration-200",
                    inCommitZone
                      ? "text-emerald-600"
                      : dragging
                        ? "text-neutral-950"
                        : "text-neutral-700",
                  )}
                >
                  <ArrowRightDuotoneIcon className="h-[19px] w-[19px]" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    );
  },
);

SlideToConfirmButton.displayName = "SlideToConfirmButton";
