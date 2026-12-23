"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type SVGProps,
} from "react";
import { motion, useReducedMotion } from "motion/react";

import { Tooltip } from "@/app/_shared/tooltip";

export function ReactIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 228" {...props}>
      <path
        fill="currentColor"
        d="M210.483 73.824a172 172 0 0 0-8.24-2.597c.465-1.9.893-3.777 1.273-5.621c6.238-30.281 2.16-54.676-11.769-62.708c-13.355-7.7-35.196.329-57.254 19.526a171 171 0 0 0-6.375 5.848a156 156 0 0 0-4.241-3.917C100.759 3.829 77.587-4.822 63.673 3.233C50.33 10.957 46.379 33.89 51.995 62.588a171 171 0 0 0 1.892 8.48c-3.28.932-6.445 1.924-9.474 2.98C17.309 83.498 0 98.307 0 113.668c0 15.865 18.582 31.778 46.812 41.427a146 146 0 0 0 6.921 2.165a168 168 0 0 0-2.01 9.138c-5.354 28.2-1.173 50.591 12.134 58.266c13.744 7.926 36.812-.22 59.273-19.855a146 146 0 0 0 5.342-4.923a168 168 0 0 0 6.92 6.314c21.758 18.722 43.246 26.282 56.54 18.586c13.731-7.949 18.194-32.003 12.4-61.268a145 145 0 0 0-1.535-6.842c1.62-.48 3.21-.974 4.76-1.488c29.348-9.723 48.443-25.443 48.443-41.52c0-15.417-17.868-30.326-45.517-39.844m-6.365 70.984q-2.102.694-4.3 1.345c-3.24-10.257-7.612-21.163-12.963-32.432c5.106-11 9.31-21.767 12.459-31.957c2.619.758 5.16 1.557 7.61 2.4c23.69 8.156 38.14 20.213 38.14 29.504c0 9.896-15.606 22.743-40.946 31.14m-10.514 20.834c2.562 12.94 2.927 24.64 1.23 33.787c-1.524 8.219-4.59 13.698-8.382 15.893c-8.067 4.67-25.32-1.4-43.927-17.412a157 157 0 0 1-6.437-5.87c7.214-7.889 14.423-17.06 21.459-27.246c12.376-1.098 24.068-2.894 34.671-5.345q.785 3.162 1.386 6.193M87.276 214.515c-7.882 2.783-14.16 2.863-17.955.675c-8.075-4.657-11.432-22.636-6.853-46.752a157 157 0 0 1 1.869-8.499c10.486 2.32 22.093 3.988 34.498 4.994c7.084 9.967 14.501 19.128 21.976 27.15a135 135 0 0 1-4.877 4.492c-9.933 8.682-19.886 14.842-28.658 17.94M50.35 144.747c-12.483-4.267-22.792-9.812-29.858-15.863c-6.35-5.437-9.555-10.836-9.555-15.216c0-9.322 13.897-21.212 37.076-29.293c2.813-.98 5.757-1.905 8.812-2.773c3.204 10.42 7.406 21.315 12.477 32.332c-5.137 11.18-9.399 22.249-12.634 32.792a135 135 0 0 1-6.318-1.979m12.378-84.26c-4.811-24.587-1.616-43.134 6.425-47.789c8.564-4.958 27.502 2.111 47.463 19.835a144 144 0 0 1 3.841 3.545c-7.438 7.987-14.787 17.08-21.808 26.988c-12.04 1.116-23.565 2.908-34.161 5.309a160 160 0 0 1-1.76-7.887m110.427 27.268a348 348 0 0 0-7.785-12.803c8.168 1.033 15.994 2.404 23.343 4.08c-2.206 7.072-4.956 14.465-8.193 22.045a381 381 0 0 0-7.365-13.322m-45.032-43.861c5.044 5.465 10.096 11.566 15.065 18.186a322 322 0 0 0-30.257-.006c4.974-6.559 10.069-12.652 15.192-18.18M82.802 87.83a323 323 0 0 0-7.227 13.238c-3.184-7.553-5.909-14.98-8.134-22.152c7.304-1.634 15.093-2.97 23.209-3.984a322 322 0 0 0-7.848 12.897m8.081 65.352c-8.385-.936-16.291-2.203-23.593-3.793c2.26-7.3 5.045-14.885 8.298-22.6a321 321 0 0 0 7.257 13.246c2.594 4.48 5.28 8.868 8.038 13.147m37.542 31.03c-5.184-5.592-10.354-11.779-15.403-18.433c4.902.192 9.899.29 14.978.29c5.218 0 10.376-.117 15.453-.343c-4.985 6.774-10.018 12.97-15.028 18.486m52.198-57.817c3.422 7.8 6.306 15.345 8.596 22.52c-7.422 1.694-15.436 3.058-23.88 4.071a382 382 0 0 0 7.859-13.026a347 347 0 0 0 7.425-13.565m-16.898 8.101a359 359 0 0 1-12.281 19.815a329 329 0 0 1-23.444.823c-7.967 0-15.716-.248-23.178-.732a310 310 0 0 1-12.513-19.846h.001a307 307 0 0 1-10.923-20.627a310 310 0 0 1 10.89-20.637l-.001.001a307 307 0 0 1 12.413-19.761c7.613-.576 15.42-.876 23.31-.876H128c7.926 0 15.743.303 23.354.883a329 329 0 0 1 12.335 19.695a359 359 0 0 1 11.036 20.54a330 330 0 0 1-11 20.722m22.56-122.124c8.572 4.944 11.906 24.881 6.52 51.026q-.518 2.504-1.15 5.09c-10.622-2.452-22.155-4.275-34.23-5.408c-7.034-10.017-14.323-19.124-21.64-27.008a161 161 0 0 1 5.888-5.4c18.9-16.447 36.564-22.941 44.612-18.3M128 90.808c12.625 0 22.86 10.235 22.86 22.86s-10.235 22.86-22.86 22.86s-22.86-10.235-22.86-22.86s10.235-22.86 22.86-22.86"
      />
    </svg>
  );
}

export function TailwindIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 54 32.4"
      {...props}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M27 0c-7.2 0-11.7 3.6-13.5 10.8 2.7-3.6 5.85-4.95 9.45-4.05 2.054.513 3.522 2.004 5.147 3.653C30.744 13.09 33.808 16.2 40.5 16.2c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C36.756 3.11 33.692 0 27 0zM13.5 16.2C6.3 16.2 1.8 19.8 0 27c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C17.244 29.29 20.308 32.4 27 32.4c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C23.256 19.31 20.192 16.2 13.5 16.2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function NextjsIcon(props: SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/:/g, "");
  const gradDiag = `${uid}-diag`;
  const gradStem = `${uid}-stem`;
  const clipCircle = `${uid}-circle`;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" {...props}>
      <defs>
        <linearGradient
          id={gradDiag}
          x1="55.633%"
          x2="83.228%"
          y1="56.385%"
          y2="96.08%"
        >
          <stop offset="0%" stopColor="currentColor" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={gradStem}
          x1="50%"
          x2="49.953%"
          y1="0%"
          y2="73.438%"
        >
          <stop offset="0%" stopColor="currentColor" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <clipPath id={clipCircle}>
          <circle cx="128" cy="128" r="128" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipCircle})`}>
        <path
          fill={`url(#${gradDiag})`}
          d="M212.634 224.028L98.335 76.8H76.8v102.357h17.228V98.68L199.11 234.446a128 128 0 0 0 13.524-10.418"
        />
        <path
          fill={`url(#${gradStem})`}
          d="M163.556 76.8h17.067v102.4h-17.067z"
        />
      </g>
    </svg>
  );
}

export function MotionIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 25.364 9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M 9.587 0 L 4.57 9 L 0 9 L 3.917 1.972 C 4.524 0.883 6.039 0 7.301 0 Z M 20.794 2.25 C 20.794 1.007 21.817 0 23.079 0 C 24.341 0 25.364 1.007 25.364 2.25 C 25.364 3.493 24.341 4.5 23.079 4.5 C 21.817 4.5 20.794 3.493 20.794 2.25 Z M 10.443 0 L 15.013 0 L 9.997 9 L 5.427 9 Z M 15.841 0 L 20.411 0 L 16.494 7.028 C 15.887 8.117 14.372 9 13.11 9 L 10.825 9 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TypescriptIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" {...props}>
      <path
        fill="currentColor"
        d="M150.518 200.475v27.62q6.738 3.453 15.938 5.179T185.849 235q9.934 0 18.874-1.899t15.678-6.257q6.738-4.359 10.669-11.394q3.93-7.033 3.93-17.391q0-7.51-2.246-13.163a30.8 30.8 0 0 0-6.479-10.055q-4.232-4.402-10.149-7.898t-13.347-6.602q-5.442-2.245-9.761-4.359t-7.342-4.316q-3.024-2.2-4.665-4.661t-1.641-5.567q0-2.848 1.468-5.135q1.469-2.288 4.147-3.927t6.565-2.547q3.887-.906 8.638-.906q3.456 0 7.299.518q3.844.517 7.732 1.597a54 54 0 0 1 7.558 2.719a41.7 41.7 0 0 1 6.781 3.797v-25.807q-6.306-2.417-13.778-3.582T198.633 107q-9.847 0-18.658 2.115q-8.811 2.114-15.506 6.602q-6.694 4.49-10.582 11.437Q150 134.102 150 143.769q0 12.342 7.127 21.06t21.638 14.759a292 292 0 0 1 10.625 4.575q4.924 2.244 8.509 4.66t5.658 5.265t2.073 6.474a9.9 9.9 0 0 1-1.296 4.963q-1.295 2.287-3.93 3.97t-6.565 2.632t-9.2.95q-8.983 0-17.794-3.151t-16.327-9.451m-46.036-68.733H140V109H41v22.742h35.345V233h28.137z"
      />
    </svg>
  );
}

// Exact integer 8x8 Bayer grid over a 40x40 viewBox (5px per cell at 40px, 4px at 32px)
const MATRIX_GRID = 8;
const CANVAS_SIZE = 40;
const CELL_PITCH = CANVAS_SIZE / MATRIX_GRID; // 5

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

const MASK_CELLS = Array.from(
  { length: MATRIX_GRID * MATRIX_GRID },
  (_, index) => {
    const row = Math.floor(index / MATRIX_GRID);
    const col = index % MATRIX_GRID;
    const sweep =
      (col / (MATRIX_GRID - 1)) * 0.65 + (row / (MATRIX_GRID - 1)) * 0.35;
    const dither = BAYER_4X4[row % 4][col % 4] / 16;

    return {
      index,
      x: col * CELL_PITCH,
      y: row * CELL_PITCH,
      size: CELL_PITCH,
      delay: Number((sweep * 0.22 + dither * 0.16).toFixed(3)),
    };
  },
);

interface StackLogoConfig {
  id: string;
  label: string;
  top: string;
  mid: string;
  bottom: string;
  renderWhiteGlyph: () => ReactNode;
}

// Softer, balanced non-purple surfaces so the tile never feels harsh against light UI
const STACK_LOGOS: readonly StackLogoConfig[] = [
  {
    id: "react",
    label: "React",
    top: "#7DD3FC",
    mid: "#38BDF8",
    bottom: "#0284C7",
    renderWhiteGlyph: () => (
      <ReactIcon
        x={8}
        y={9.3}
        width={24}
        height={21.4}
        className="text-white"
      />
    ),
  },
  {
    id: "nextjs",
    label: "Next.js",
    top: "#4B5563",
    mid: "#1F2937",
    bottom: "#0F172A",
    renderWhiteGlyph: () => (
      <NextjsIcon x={1} y={1} width={38} height={38} className="text-white" />
    ),
  },
  {
    id: "tailwind",
    label: "Tailwind CSS",
    top: "#6EE7B7",
    mid: "#10B981",
    bottom: "#059669",
    renderWhiteGlyph: () => (
      <TailwindIcon
        x={7}
        y={12.2}
        width={26}
        height={15.6}
        className="text-white"
      />
    ),
  },
  {
    id: "typescript",
    label: "TypeScript",
    top: "#93C5FD",
    mid: "#3B82F6",
    bottom: "#2563EB",
    renderWhiteGlyph: () => (
      <TypescriptIcon
        x={5}
        y={5}
        width={30}
        height={30}
        className="text-white"
      />
    ),
  },
  {
    id: "motion",
    label: "Motion",
    top: "#FCD34D",
    mid: "#F59E0B",
    bottom: "#D97706",
    renderWhiteGlyph: () => (
      <MotionIcon
        x={6.5}
        y={15.2}
        width={27}
        height={9.6}
        className="text-white"
      />
    ),
  },
];

function SurfaceTileLayer({
  logo,
  uid,
}: {
  logo: StackLogoConfig;
  uid: string;
}) {
  const surfaceId = `${uid}-surface`;
  const sheenId = `${uid}-sheen`;
  const bevelId = `${uid}-bevel`;

  return (
    <>
      <defs>
        {/* Soft overhead directional 3D surface gradient */}
        <linearGradient id={surfaceId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={logo.top} />
          <stop offset="52%" stopColor={logo.mid} />
          <stop offset="100%" stopColor={logo.bottom} />
        </linearGradient>

        {/* Gentle domed top specular studio highlight */}
        <radialGradient id={sheenId} cx="50%" cy="-4%" r="76%" fx="50%" fy="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="52%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {/* Subtle hairline inner bevel */}
        <linearGradient id={bevelId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="75%" stopColor="#000000" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
        </linearGradient>
      </defs>

      <rect width="40" height="40" fill={`url(#${surfaceId})`} />
      <rect width="40" height="40" fill={`url(#${sheenId})`} />

      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="39"
        rx="9.5"
        fill="none"
        stroke={`url(#${bevelId})`}
        strokeWidth="1"
      />

      {logo.renderWhiteGlyph()}
    </>
  );
}

interface MorphState {
  id: number;
  from: number;
  to: number;
}

export interface HeroHeadlineProps {
  /** Auto-cycle interval in ms (default: 1500) */
  intervalMs?: number;
}

export function HeroHeadline({ intervalMs = 2400 }: HeroHeadlineProps) {
  const prefersReducedMotion = useReducedMotion();
  const baseId = useId().replace(/:/g, "");

  const [activeIndex, setActiveIndex] = useState(0);
  const [morph, setMorph] = useState<MorphState | null>(null);

  const indexRef = useRef(0);
  const morphIdRef = useRef(0);
  const cleanupRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const stepTo = useCallback(
    (nextIndex: number) => {
      const from = indexRef.current;
      const to =
        ((nextIndex % STACK_LOGOS.length) + STACK_LOGOS.length) %
        STACK_LOGOS.length;
      if (from === to) return;

      indexRef.current = to;
      setActiveIndex(to);

      if (cleanupRef.current !== null) {
        window.clearTimeout(cleanupRef.current);
        cleanupRef.current = null;
      }

      if (prefersReducedMotion) {
        setMorph(null);
        return;
      }

      morphIdRef.current += 1;
      setMorph({ id: morphIdRef.current, from, to });

      cleanupRef.current = window.setTimeout(() => {
        setMorph(null);
        cleanupRef.current = null;
      }, 620);
    },
    [prefersReducedMotion],
  );

  const resetCycle = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
    }
    intervalRef.current = window.setInterval(() => {
      if (document.hidden) return;
      stepTo(indexRef.current + 1);
    }, intervalMs);
  }, [intervalMs, stepTo]);

  useEffect(() => {
    resetCycle();
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
      if (cleanupRef.current !== null) {
        window.clearTimeout(cleanupRef.current);
      }
    };
  }, [resetCycle]);

  const handleManualStep = () => {
    stepTo(indexRef.current + 1);
    resetCycle();
  };

  const currentLogo = STACK_LOGOS[activeIndex];
  const outgoingLogo = morph ? STACK_LOGOS[morph.from] : null;
  const incomingLogo = morph ? STACK_LOGOS[morph.to] : null;
  const inMaskId = `${baseId}-in-mask-${morph?.id ?? 0}`;

  return (
    <div className="mt-24 flex flex-col items-center justify-center px-4 text-center md:mt-36">
      <h1 className="flex flex-col items-center gap-2.5 text-3xl leading-[1.12] font-light tracking-tighter text-stone-900 sm:text-5xl">
        {/* Line 1: UI + straight axis-aligned 3D surface badge + Components */}
        <span className="inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <span>UI</span>

          <Tooltip label={currentLogo.label} side="top">
            <motion.button
              type="button"
              onClick={handleManualStep}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              aria-label={`Built with ${currentLogo.label}`}
              className="relative inline-flex h-8 w-8 shrink-0 rotate-6 cursor-pointer items-center justify-center overflow-hidden rounded-[8px] align-middle outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50 sm:h-10 sm:w-10 sm:rounded-[10px]"
            >
              {morph && outgoingLogo && incomingLogo ? (
                <>
                  <svg
                    viewBox="0 0 40 40"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <SurfaceTileLayer
                      logo={outgoingLogo}
                      uid={`${baseId}-out-${morph.id}`}
                    />
                  </svg>

                  <svg
                    key={`in-${morph.id}`}
                    viewBox="0 0 40 40"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <mask id={inMaskId} maskUnits="userSpaceOnUse">
                        {MASK_CELLS.map((cell) => (
                          <motion.rect
                            key={cell.index}
                            x={cell.x}
                            y={cell.y}
                            width={cell.size}
                            height={cell.size}
                            fill="#ffffff"
                            shapeRendering="crispEdges"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{
                              duration: 0.2,
                              delay: cell.delay,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        ))}
                      </mask>
                    </defs>
                    <g mask={`url(#${inMaskId})`}>
                      <SurfaceTileLayer
                        logo={incomingLogo}
                        uid={`${baseId}-in-${morph.id}`}
                      />
                    </g>
                  </svg>
                </>
              ) : (
                <svg
                  viewBox="0 0 40 40"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  <SurfaceTileLayer
                    logo={currentLogo}
                    uid={`${baseId}-idle-${activeIndex}`}
                  />
                </svg>
              )}
            </motion.button>
          </Tooltip>

          <span>components</span>
        </span>

        {/* Line 2: Muted lead-in + solid-anchor selection frame + color-filled rounded dual-tone cursor */}
        <span className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 sm:gap-x-3">
          <span className="font-light">built for</span>

          <span className="relative inline-flex items-center px-2.5 py-0.5 text-stone-900 sm:px-3">
            {/* Animated drag-to-select marquee + corner handles + cursor */}
            <motion.span
              aria-hidden="true"
              initial={
                prefersReducedMotion
                  ? { width: "100%", height: "100%", opacity: 1 }
                  : { width: "0%", height: "0%", opacity: 0.5 }
              }
              animate={
                prefersReducedMotion
                  ? { width: "100%", height: "100%", opacity: 1 }
                  : {
                      width: ["0%", "100%", "100%", "100%"],
                      height: ["0%", "100%", "100%", "100%"],
                      opacity: [0.4, 1, 1, 0],
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : {
                      duration: 5.8,
                      delay: 0.2,
                      times: [0, 0.12, 0.9, 1],
                      repeat: Number.POSITIVE_INFINITY,
                      repeatDelay: 0.25,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              className="pointer-events-none absolute top-0 left-0 border border-blue-100 bg-stone-200/[0.04]"
            >
              <span className="pointer-events-none absolute -top-[3.5px] -left-[3.5px] h-[6px] w-[6px] bg-stone-300" />
              <span className="pointer-events-none absolute -top-[3.5px] -right-[3.5px] h-[6px] w-[6px] bg-stone-300" />
              <span className="pointer-events-none absolute -bottom-[3.5px] -left-[3.5px] h-[6px] w-[6px] bg-stone-300" />

              <motion.svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { scale: 0.9 }}
                animate={
                  prefersReducedMotion
                    ? { scale: 1 }
                    : { scale: [0.9, 1, 1, 1] }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : {
                        duration: 5.8,
                        delay: 0.2,
                        times: [0, 0.12, 0.9, 1],
                        repeat: Number.POSITIVE_INFINITY,
                        repeatDelay: 0.25,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
                className="pointer-events-none absolute -right-4 -bottom-4 h-5 w-5 sm:-right-[18px] sm:-bottom-[18px] sm:h-6 sm:w-6"
                fill="none"
              >
                <path
                  d="M4.46 6.76Q3.5 3.5 6.76 4.46L18.24 7.84Q21.5 8.8 19.2 10.02L15.67 11.89Q13.2 13.2 11.89 15.67L10.02 19.2Q8.8 21.5 7.84 18.24Z"
                  fill="#CFE2FF"
                  stroke="#8BB8FF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ fill: "#CFE2FF", stroke: "#8BB8FF" }}
                />
                <path
                  d="M5.3 9.62L4.46 6.76Q3.5 3.5 6.76 4.46L9.62 5.3"
                  stroke="#3982FE"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ stroke: "#3982FE" }}
                />
              </motion.svg>
            </motion.span>

            {/* Text transitioning from neutral ink to blue gradient as the selection sweeps across */}
            <span className="relative inline-block font-serif tracking-normal">
              <span className="text-stone-900">Design Engineers</span>
              <motion.span
                aria-hidden="true"
                initial={
                  prefersReducedMotion
                    ? { clipPath: "inset(0 0% 0 0)" }
                    : { clipPath: "inset(0 100% 0 0)" }
                }
                animate={
                  prefersReducedMotion
                    ? { clipPath: "inset(0 0% 0 0)", opacity: 1 }
                    : {
                        clipPath: [
                          "inset(0 100% 0 0)",
                          "inset(0 0% 0 0)",
                          "inset(0 0% 0 0)",
                          "inset(0 0% 0 0)",
                        ],
                        opacity: [1, 1, 1, 0],
                      }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : {
                        duration: 5.8,
                        delay: 0.2,
                        times: [0, 0.12, 0.9, 1],
                        repeat: Number.POSITIVE_INFINITY,
                        repeatDelay: 0.25,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#3982FE] to-[#0026ff] bg-clip-text text-transparent"
              >
                Design Engineers
              </motion.span>
            </span>
          </span>
        </span>
      </h1>
    </div>
  );
}
