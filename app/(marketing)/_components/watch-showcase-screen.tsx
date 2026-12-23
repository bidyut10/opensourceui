"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const FACES = ["clock", "weather", "breathe"] as const;
type FaceId = (typeof FACES)[number];

const FACE_DURATIONS_MS: Record<FaceId, number> = {
  clock: 5000,
  weather: 4800,
  breathe: 5200,
};

const EASE_APPLE = [0.32, 0.72, 0, 1] as const;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;
const EASE_BREATHE = [0.45, 0.05, 0.25, 1] as const;

const WATCH_TICKS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * 30 * Math.PI) / 180;
  const inner = 42;
  const outer = index % 3 === 0 ? 46 : 44;
  const format = (value: number) => value.toFixed(2);

  return {
    index,
    major: index % 3 === 0,
    x1: format(50 + inner * Math.sin(angle)),
    y1: format(50 - inner * Math.cos(angle)),
    x2: format(50 + outer * Math.sin(angle)),
    y2: format(50 - outer * Math.cos(angle)),
  };
});

const HOURLY_FORECAST = [
  { label: "Now", temp: "22°", kind: "partly" },
  { label: "1PM", temp: "24°", kind: "sun" },
  { label: "2PM", temp: "25°", kind: "sun" },
] as const;

/**
 * 8-petal Apple Watch Breathe geometry — precomputed unit vectors
 * centered at (0, 0) for zero-jank cross-browser SVG GPU transforms.
 */
const BREATHE_PETALS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * 45 * Math.PI) / 180;
  const cos = Number(Math.cos(angle).toFixed(4));
  const sin = Number(Math.sin(angle).toFixed(4));
  const palette = ["#2DD4BF", "#38BDF8", "#3982FE", "#4CE0B3"] as const;

  return {
    index,
    cos,
    sin,
    fill: palette[index % palette.length],
  };
});

function formatAngle(angle: number) {
  return angle.toFixed(2);
}

/** Hydration-safe watchOS status clock (falls back to 10:09 before mount). */
function useWatchStatusTime(active: boolean) {
  const [label, setLabel] = useState("10:09");

  useEffect(() => {
    if (!active) return;

    const update = () => {
      const now = new Date();
      const hours = now.getHours() % 12 || 12;
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setLabel(`${hours}:${minutes}`);
    };

    update();
    const interval = window.setInterval(update, 15000);
    return () => window.clearInterval(interval);
  }, [active]);

  return label;
}

function WatchAnalogFace({ active }: { active: boolean }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!active) return;

    let frame = 0;
    const tick = () => {
      setNow(Date.now());
      frame = globalThis.requestAnimationFrame(tick);
    };

    frame = globalThis.requestAnimationFrame(tick);
    return () => globalThis.cancelAnimationFrame(frame);
  }, [active]);

  const date = !active || now === null ? null : new Date(now);
  const hours = date ? date.getHours() % 12 : 0;
  const minutes = date ? date.getMinutes() : 0;
  const seconds = date ? date.getSeconds() + date.getMilliseconds() / 1000 : 0;
  const hourAngle = hours * 30 + minutes * 0.5;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const secondAngle = seconds * 6;

  return (
    <div className="flex h-full w-full items-center justify-center bg-black">
      <svg viewBox="0 0 100 100" className="size-[86%]" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.6"
          className="text-white/10"
        />
        {WATCH_TICKS.map((tick) => (
          <line
            key={tick.index}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="currentColor"
            strokeWidth={tick.major ? 1 : 0.5}
            className="text-white/35"
            strokeLinecap="round"
          />
        ))}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="34"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="text-white"
          transform={`rotate(${formatAngle(hourAngle)} 50 50)`}
        />
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="26"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="text-white/90"
          transform={`rotate(${formatAngle(minuteAngle)} 50 50)`}
        />
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="20"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeLinecap="round"
          className="text-rose-400"
          transform={`rotate(${formatAngle(secondAngle)} 50 50)`}
        />
        <circle cx="50" cy="50" r="1.6" className="fill-white" />
      </svg>
    </div>
  );
}

/**
 * watchOS Weather screen: sunlit blue sky with gently rotating solar rays,
 * dual-layer parallax clouds, floating light motes, crisp temperature reveal,
 * and animated frosted hourly forecast pill.
 */
function WatchWeatherFace({ active }: { active: boolean }) {
  const uid = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const statusTime = useWatchStatusTime(active);

  const sunGradId = `${uid}-sun`;
  const cloudGradId = `${uid}-cloud`;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-linear-to-b from-[#0E2448] via-[#173A73] to-[#2356A8] font-sans select-none">
      {/* Soft ambient sunlit glow */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={
          reducedMotion
            ? undefined
            : {
                opacity: [0.35, 0.58, 0.35],
                scale: [0.96, 1.06, 0.96],
              }
        }
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-amber-200/20 blur-2xl will-change-transform"
      />

      <svg
        viewBox="0 0 180 220"
        preserveAspectRatio="xMidYMid meet"
        className="relative z-10 h-full w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id={sunGradId} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#FFF3A1" />
            <stop offset="55%" stopColor="#FFD43B" />
            <stop offset="100%" stopColor="#FF9F0A" />
          </linearGradient>

          <linearGradient id={cloudGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#DCEBFF" stopOpacity="0.86" />
          </linearGradient>
        </defs>

        {/* Status bar */}
        <text
          x="20"
          y="31"
          fill="rgba(255,255,255,0.82)"
          fontSize="10.5"
          fontWeight="500"
          letterSpacing="-0.01em"
        >
          San Francisco
        </text>
        <text
          x="160"
          y="31"
          textAnchor="end"
          fill="rgba(255,255,255,0.9)"
          fontSize="10.5"
          fontWeight="600"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {statusTime}
        </text>

        {/* Temperature + condition + high/low */}
        <motion.g
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.06, ease: EASE_OUT_EXPO }}
        >
          <text
            x="19"
            y="88"
            fill="#FFFFFF"
            fontSize="44"
            fontWeight="300"
            letterSpacing="-0.045em"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            22°
          </text>
          <text
            x="21"
            y="105"
            fill="rgba(255,255,255,0.92)"
            fontSize="10.5"
            fontWeight="500"
          >
            Mostly Clear
          </text>
          <text
            x="21"
            y="119"
            fill="rgba(255,255,255,0.68)"
            fontSize="9.5"
            fontWeight="500"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            H:25° · L:17°
          </text>
        </motion.g>

        {/* Clean glowing sun + single softly drifting cloud */}
        <g>
          <g transform="translate(138 68)">
            <motion.circle
              cx="0"
              cy="0"
              r="21"
              fill="#FFE066"
              fillOpacity="0.18"
              initial={false}
              animate={
                reducedMotion
                  ? undefined
                  : { scale: [0.94, 1.1, 0.94], opacity: [0.14, 0.28, 0.14] }
              }
              transition={{
                duration: 3.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.circle
              cx="0"
              cy="0"
              r="13.5"
              fill={`url(#${sunGradId})`}
              initial={reducedMotion ? false : { scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.48,
                delay: 0.08,
                ease: EASE_OUT_EXPO,
              }}
            />
          </g>

          <motion.path
            d="M 118 90 H 148 C 152.5 90 155.8 86.8 155.8 82.6 C 155.8 78.7 152.8 75.5 149 75.1 C 147.9 69.4 142.8 65.4 136.8 65.4 C 131.1 65.4 126.4 69.1 124.9 74.3 C 124.2 74.1 123.5 74 122.7 74 C 117.8 74 113.8 77.9 113.8 82.8 C 113.8 86.9 115.9 90 118 90 Z"
            fill={`url(#${cloudGradId})`}
            initial={reducedMotion ? false : { x: 6, opacity: 0 }}
            animate={
              reducedMotion
                ? { x: 0, opacity: 1 }
                : {
                    x: [-2.5, 2.5, -2.5],
                    y: [0, -1.2, 0],
                    opacity: 1,
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    opacity: {
                      duration: 0.42,
                      delay: 0.14,
                      ease: EASE_OUT_EXPO,
                    },
                    x: { duration: 5.2, repeat: Infinity, ease: "easeInOut" },
                    y: { duration: 3.6, repeat: Infinity, ease: "easeInOut" },
                  }
            }
          />
        </g>

        {/* Bottom watchOS frosted hourly pill */}
        <motion.g
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.12, ease: EASE_OUT_EXPO }}
        >
          <rect
            x="16"
            y="134"
            width="148"
            height="66"
            rx="16"
            fill="rgba(255,255,255,0.1)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="0.6"
          />

          {/* Subtle active highlight for "Now" */}
          <rect
            x="22"
            y="140"
            width="40"
            height="54"
            rx="11"
            fill="rgba(255,255,255,0.1)"
          />

          {HOURLY_FORECAST.map((slot, idx) => {
            const cx = 42 + idx * 48;
            return (
              <motion.g
                key={slot.label}
                initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.36,
                  delay: 0.18 + idx * 0.05,
                  ease: EASE_OUT_EXPO,
                }}
              >
                <text
                  x={cx}
                  y="152"
                  textAnchor="middle"
                  fill={
                    idx === 0
                      ? "rgba(255,255,255,0.95)"
                      : "rgba(255,255,255,0.68)"
                  }
                  fontSize="9.5"
                  fontWeight={idx === 0 ? "600" : "500"}
                >
                  {slot.label}
                </text>

                {slot.kind === "partly" ? (
                  <g>
                    <circle cx={cx + 3} cy="165" r="4" fill="#FFD43B" />
                    <path
                      d={`M ${cx - 5.5} 171.5 H ${cx + 3.8} C ${cx + 5.7} 171.5 ${cx + 6.8} 170.3 ${cx + 6.8} 168.8 C ${cx + 6.8} 167.2 ${cx + 5.4} 166.1 ${cx + 3.8} 166.1 C ${cx + 3.2} 164.1 ${cx + 1.3} 162.7 ${cx - 0.9} 162.7 C ${cx - 3.4} 162.7 ${cx - 5.5} 164.7 ${cx - 5.6} 167.3 C ${cx - 6.9} 167.8 ${cx - 7.7} 168.8 ${cx - 7.7} 169.9 C ${cx - 7.7} 170.9 ${cx - 6.8} 171.5 ${cx - 5.5} 171.5 Z`}
                      fill="#FFFFFF"
                      fillOpacity="0.95"
                    />
                  </g>
                ) : (
                  <circle cx={cx} cy="167" r="4.4" fill="#FFD43B" />
                )}

                <text
                  x={cx}
                  y="188"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="600"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {slot.temp}
                </text>
              </motion.g>
            );
          })}
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * Iconic Apple Watch Mindfulness / Breathe screen:
 * pure OLED black stage with layered screen-blended cyan/aqua/blue petals
 * that bloom outward and rotate in sync with an Inhale -> Exhale breath rhythm.
 */
function WatchBreatheFace({ active }: { active: boolean }) {
  const reducedMotion = Boolean(useReducedMotion());
  const statusTime = useWatchStatusTime(active);
  const [phase, setPhase] = useState<"Inhale" | "Exhale">("Inhale");

  useEffect(() => {
    if (!active || reducedMotion) return;

    const toExhale = window.setTimeout(() => {
      setPhase("Exhale");
    }, 2500);

    return () => {
      window.clearTimeout(toExhale);
    };
  }, [active, reducedMotion]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-black font-sans select-none">
      {/* Breathing OLED ambient aura */}
      <motion.div
        aria-hidden="true"
        initial={
          reducedMotion
            ? { opacity: 0.45, scale: 1 }
            : { opacity: 0.18, scale: 0.65 }
        }
        animate={
          reducedMotion
            ? { opacity: 0.45, scale: 1 }
            : {
                opacity: [0.18, 0.55, 0.52, 0.16],
                scale: [0.65, 1.15, 1.12, 0.62],
              }
        }
        transition={{
          duration: 4.8,
          times: [0, 0.46, 0.56, 1],
          ease: EASE_BREATHE,
        }}
        className="pointer-events-none absolute top-[48%] left-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-[#38BDF8]/35 via-[#2DD4BF]/18 to-transparent blur-xl will-change-transform"
      />

      <svg
        viewBox="0 0 180 220"
        preserveAspectRatio="xMidYMid meet"
        className="relative z-10 h-full w-full"
        aria-hidden
      >
        {/* watchOS status bar */}
        <text
          x="20"
          y="31"
          fill="#5CE1E6"
          fontSize="10.5"
          fontWeight="600"
          letterSpacing="-0.01em"
        >
          Breathe
        </text>
        <text
          x="160"
          y="31"
          textAnchor="end"
          fill="rgba(255,255,255,0.72)"
          fontSize="10.5"
          fontWeight="500"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {statusTime}
        </text>

        {/* Centered iconic blooming lotus mandala at (90, 108) */}
        <g transform="translate(90 108)">
          {/* Delicate outer breath guide halo */}
          <motion.circle
            cx="0"
            cy="0"
            r="52"
            fill="none"
            stroke="#5CE1E6"
            strokeWidth="0.6"
            initial={
              reducedMotion
                ? { scale: 0.96, opacity: 0.16 }
                : { scale: 0.45, opacity: 0.04 }
            }
            animate={
              reducedMotion
                ? { scale: 0.96, opacity: 0.16 }
                : {
                    scale: [0.45, 1.02, 1.0, 0.44],
                    opacity: [0.04, 0.22, 0.18, 0.04],
                  }
            }
            transition={{
              duration: 4.8,
              times: [0, 0.46, 0.56, 1],
              ease: EASE_BREATHE,
            }}
          />

          {/* Primary 8-petal rotating lotus layer */}
          <motion.g
            style={{ mixBlendMode: "screen" }}
            initial={reducedMotion ? { rotate: 45 } : { rotate: -18 }}
            animate={
              reducedMotion ? { rotate: 45 } : { rotate: [-18, 102, 108, -18] }
            }
            transition={{
              duration: 4.8,
              times: [0, 0.46, 0.56, 1],
              ease: EASE_BREATHE,
            }}
          >
            {BREATHE_PETALS.map((petal) => (
              <motion.circle
                key={`outer-${petal.index}`}
                cx="0"
                cy="0"
                r="24"
                fill={petal.fill}
                style={{ mixBlendMode: "screen" }}
                initial={
                  reducedMotion
                    ? {
                        x: petal.cos * 21,
                        y: petal.sin * 21,
                        scale: 0.94,
                        opacity: 0.42,
                      }
                    : {
                        x: petal.cos * 5,
                        y: petal.sin * 5,
                        scale: 0.42,
                        opacity: 0.26,
                      }
                }
                animate={
                  reducedMotion
                    ? {
                        x: petal.cos * 21,
                        y: petal.sin * 21,
                        scale: 0.94,
                        opacity: 0.42,
                      }
                    : {
                        x: [
                          petal.cos * 5,
                          petal.cos * 23,
                          petal.cos * 22,
                          petal.cos * 5,
                        ],
                        y: [
                          petal.sin * 5,
                          petal.sin * 23,
                          petal.sin * 22,
                          petal.sin * 5,
                        ],
                        scale: [0.42, 0.98, 0.95, 0.42],
                        opacity: [0.26, 0.46, 0.44, 0.24],
                      }
                }
                transition={{
                  duration: 4.8,
                  times: [0, 0.46, 0.56, 1],
                  ease: EASE_BREATHE,
                }}
              />
            ))}
          </motion.g>

          {/* Secondary counter-rotating inner bloom for luminous Apple Watch depth */}
          <motion.g
            style={{ mixBlendMode: "screen" }}
            initial={reducedMotion ? { rotate: -22 } : { rotate: 22 }}
            animate={
              reducedMotion ? { rotate: -22 } : { rotate: [22, -68, -72, 22] }
            }
            transition={{
              duration: 4.8,
              times: [0, 0.46, 0.56, 1],
              ease: EASE_BREATHE,
            }}
          >
            {BREATHE_PETALS.filter((_, idx) => idx % 2 === 0).map((petal) => (
              <motion.circle
                key={`inner-${petal.index}`}
                cx="0"
                cy="0"
                r="17"
                fill="#7DD3FC"
                style={{ mixBlendMode: "screen" }}
                initial={
                  reducedMotion
                    ? {
                        x: petal.cos * 11,
                        y: petal.sin * 11,
                        scale: 0.85,
                        opacity: 0.34,
                      }
                    : {
                        x: petal.cos * 2.5,
                        y: petal.sin * 2.5,
                        scale: 0.35,
                        opacity: 0.2,
                      }
                }
                animate={
                  reducedMotion
                    ? {
                        x: petal.cos * 11,
                        y: petal.sin * 11,
                        scale: 0.85,
                        opacity: 0.34,
                      }
                    : {
                        x: [
                          petal.cos * 2.5,
                          petal.cos * 13,
                          petal.cos * 12.5,
                          petal.cos * 2.5,
                        ],
                        y: [
                          petal.sin * 2.5,
                          petal.sin * 13,
                          petal.sin * 12.5,
                          petal.sin * 2.5,
                        ],
                        scale: [0.35, 0.88, 0.85, 0.35],
                        opacity: [0.2, 0.38, 0.36, 0.2],
                      }
                }
                transition={{
                  duration: 4.8,
                  times: [0, 0.46, 0.56, 1],
                  ease: EASE_BREATHE,
                }}
              />
            ))}
          </motion.g>

          {/* Soft luminous core pearl */}
          <motion.circle
            cx="0"
            cy="0"
            r="6.5"
            fill="#E0F7FA"
            initial={
              reducedMotion
                ? { scale: 1, opacity: 0.65 }
                : { scale: 0.55, opacity: 0.45 }
            }
            animate={
              reducedMotion
                ? { scale: 1, opacity: 0.65 }
                : {
                    scale: [0.55, 1.15, 1.1, 0.52],
                    opacity: [0.45, 0.85, 0.8, 0.42],
                  }
            }
            transition={{
              duration: 4.8,
              times: [0, 0.46, 0.56, 1],
              ease: EASE_BREATHE,
            }}
          />
        </g>

        {/* Bottom synchronized breath prompt */}
        <g>
          <AnimatePresence mode="wait" initial={false}>
            <motion.text
              key={phase}
              x="90"
              y="186"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14.5"
              fontWeight="500"
              letterSpacing="-0.015em"
              initial={reducedMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 0.94, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
            >
              {phase}
            </motion.text>
          </AnimatePresence>

          <text
            x="90"
            y="201"
            textAnchor="middle"
            fill="rgba(255,255,255,0.42)"
            fontSize="9.5"
            fontWeight="500"
            letterSpacing="0.01em"
          >
            Mindfulness · 1 min
          </text>
        </g>
      </svg>
    </div>
  );
}

const FACE_COMPONENTS: Record<
  FaceId,
  React.ComponentType<{ active: boolean }>
> = {
  clock: WatchAnalogFace,
  weather: WatchWeatherFace,
  breathe: WatchBreatheFace,
};

export function WatchShowcaseScreen() {
  const reducedMotion = Boolean(useReducedMotion());
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;

    const timeout = globalThis.setTimeout(() => {
      setIndex((current) => (current + 1) % FACES.length);
    }, FACE_DURATIONS_MS[FACES[index]]);

    return () => globalThis.clearTimeout(timeout);
  }, [index, reducedMotion]);

  const activeFaceId = reducedMotion ? FACES[0] : FACES[index];
  const ActiveFace = FACE_COMPONENTS[activeFaceId];

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={activeFaceId}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { scale: 0.96, opacity: 0, filter: "blur(5px)" }
          }
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { scale: 1, opacity: 1, filter: "blur(0px)" }
          }
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { scale: 0.98, opacity: 0, filter: "blur(5px)" }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  duration: 0.65,
                  ease: EASE_APPLE,
                }
          }
          className="absolute inset-0 will-change-transform"
        >
          <ActiveFace active />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
