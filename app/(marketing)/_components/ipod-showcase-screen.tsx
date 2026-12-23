"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const MENU_ITEMS = ["Music", "Photos", "Extras", "Settings"] as const;

const TRACKS = [
  { title: "Slow Mornings", artist: "Opensource UI" },
  { title: "Craft Bench", artist: "Geist Studio" },
  { title: "Paper Stage", artist: "Instrument" },
] as const;

const SCENES = [
  { id: "menu", duration: 3000 },
  { id: "library", duration: 3000 },
  { id: "now-playing", duration: 6000 },
] as const;

/** Center-weighted audio spectrum curves for natural, GPU-composited scaleY motion */
const VISUALIZER_BARS = [
  { keyframes: [0.22, 0.58, 0.28, 0.46, 0.22], duration: 1.05, delay: 0 },
  { keyframes: [0.3, 0.85, 0.4, 0.72, 0.3], duration: 0.92, delay: 0.08 },
  { keyframes: [0.24, 0.7, 0.32, 0.92, 0.24], duration: 1.18, delay: 0.14 },
  { keyframes: [0.38, 1.0, 0.48, 0.82, 0.38], duration: 0.86, delay: 0.04 },
  { keyframes: [0.28, 0.94, 0.36, 0.76, 0.28], duration: 1.08, delay: 0.18 },
  { keyframes: [0.34, 0.88, 0.42, 0.96, 0.34], duration: 0.96, delay: 0.1 },
  { keyframes: [0.22, 0.68, 0.3, 0.54, 0.22], duration: 1.14, delay: 0.22 },
  { keyframes: [0.26, 0.76, 0.32, 0.64, 0.26], duration: 0.98, delay: 0.06 },
  { keyframes: [0.2, 0.48, 0.26, 0.42, 0.2], duration: 1.1, delay: 0.16 },
] as const;

const EASE_APPLE = [0.32, 0.72, 0, 1] as const;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const SELECTION_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.65,
};

const MENU_ROW_HEIGHT = 19;
const TRACK_ROW_HEIGHT = 26;

const sceneVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? "100%" : "-28%",
    scale: direction >= 0 ? 1 : 0.96,
    opacity: direction >= 0 ? 0.95 : 0.4,
  }),
  center: {
    x: "0%",
    scale: 1,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? "-28%" : "100%",
    scale: direction >= 0 ? 0.96 : 1,
    opacity: direction >= 0 ? 0.35 : 0.95,
  }),
};

function IpodStatusBar({ title }: Readonly<{ title: string }>) {
  return (
    <div className="mb-1.5 flex items-center justify-between border-b border-neutral-100 pb-1">
      <span className="text-[7.5px] font-semibold tracking-[0.06em] text-neutral-400 uppercase">
        {title}
      </span>

      {/* Crisp minimal iPod battery icon */}
      <svg
        viewBox="0 0 16 8"
        fill="none"
        aria-hidden="true"
        className="h-[7px] w-[14px] text-neutral-400"
      >
        <rect
          x="0.6"
          y="0.6"
          width="12.3"
          height="6.8"
          rx="1.6"
          stroke="currentColor"
          strokeWidth="1"
        />
        <rect
          x="2.1"
          y="2.1"
          width="8.4"
          height="3.8"
          rx="0.7"
          fill="currentColor"
          fillOpacity="0.85"
        />
        <rect
          x="13.8"
          y="2.4"
          width="1.4"
          height="3.2"
          rx="0.6"
          fill="currentColor"
          fillOpacity="0.6"
        />
      </svg>
    </div>
  );
}

function MiniPlayingBars({
  reducedMotion,
}: Readonly<{ reducedMotion: boolean }>) {
  return (
    <span
      aria-hidden="true"
      className="flex h-2.5 items-end gap-[1.5px] text-[#3982FE]"
    >
      {[0, 1, 2].map((idx) => (
        <motion.span
          key={idx}
          className="h-full w-[1.5px] origin-bottom rounded-full bg-current will-change-transform"
          initial={{ scaleY: 0.45 }}
          animate={
            reducedMotion
              ? { scaleY: idx === 1 ? 0.85 : 0.5 }
              : {
                  scaleY:
                    idx === 0
                      ? [0.3, 0.95, 0.4, 0.75, 0.3]
                      : idx === 1
                        ? [0.55, 0.3, 1, 0.45, 0.55]
                        : [0.35, 0.8, 0.3, 0.9, 0.35],
                }
          }
          transition={{
            duration: 0.95 + idx * 0.14,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

function IpodVisualizer({
  active,
  reducedMotion,
}: Readonly<{ active: boolean; reducedMotion: boolean }>) {
  return (
    <div
      aria-hidden="true"
      className="flex h-3.5 items-end justify-center gap-[2px]"
    >
      {VISUALIZER_BARS.map((bar, barIndex) => (
        <motion.span
          key={barIndex}
          className="h-full w-[2px] origin-bottom rounded-full bg-neutral-800 will-change-transform"
          initial={{ scaleY: 0.25 }}
          animate={
            active && !reducedMotion
              ? { scaleY: [...bar.keyframes] }
              : { scaleY: bar.keyframes[1] * 0.45 }
          }
          transition={
            active && !reducedMotion
              ? {
                  duration: bar.duration,
                  delay: bar.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.25, ease: EASE_OUT_EXPO }
          }
        />
      ))}
    </div>
  );
}

function IpodMenu({
  active,
  paused,
  reducedMotion,
  onSelectMusic,
}: Readonly<{
  active: boolean;
  paused: boolean;
  reducedMotion: boolean;
  onSelectMusic: () => void;
}>) {
  const [selected, setSelected] = useState(
    reducedMotion ? 0 : MENU_ITEMS.length - 1,
  );

  useEffect(() => {
    if (!active || paused || reducedMotion) return;

    const timers = [
      globalThis.setTimeout(() => setSelected(2), 420),
      globalThis.setTimeout(() => setSelected(1), 840),
      globalThis.setTimeout(() => setSelected(0), 1260),
    ];

    return () => {
      for (const timer of timers) globalThis.clearTimeout(timer);
    };
  }, [active, paused, reducedMotion]);

  return (
    <div className="flex h-full w-full flex-col justify-center bg-white px-2.5 pt-2 pb-4 font-sans">
      <IpodStatusBar title="iPod" />

      <div className="relative">
        {/* GPU spring selection pill */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 rounded-[5px] bg-neutral-900 will-change-transform"
          style={{ height: MENU_ROW_HEIGHT }}
          initial={false}
          animate={{ y: selected * MENU_ROW_HEIGHT }}
          transition={reducedMotion ? { duration: 0 } : SELECTION_SPRING}
        />

        {MENU_ITEMS.map((item, itemIndex) => {
          const isSelected = itemIndex === selected;

          return (
            <motion.button
              key={item}
              type="button"
              onMouseEnter={() => setSelected(itemIndex)}
              onClick={() => {
                setSelected(itemIndex);
                if (itemIndex === 0) onSelectMusic();
              }}
              initial={reducedMotion ? false : { opacity: 0, x: 5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.34,
                delay: 0.06 + itemIndex * 0.04,
                ease: EASE_OUT_EXPO,
              }}
              style={{ height: MENU_ROW_HEIGHT }}
              className="relative flex w-full cursor-pointer items-center justify-between rounded-[5px] px-1.5 text-left outline-none"
            >
              <motion.span
                animate={{ x: isSelected && !reducedMotion ? 1.5 : 0 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className={cn(
                  "text-[9px] leading-none tracking-[-0.01em] transition-colors duration-200",
                  isSelected
                    ? "font-medium text-white"
                    : "font-normal text-neutral-600 hover:text-neutral-900",
                )}
              >
                {item}
              </motion.span>

              <motion.svg
                viewBox="0 0 8 8"
                fill="none"
                aria-hidden="true"
                initial={false}
                animate={{
                  opacity: isSelected ? 0.85 : 0,
                  x: isSelected ? 0 : -3,
                }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="size-[7px] shrink-0 text-white"
              >
                <path
                  d="M2.5 1.5L5.2 4L2.5 6.5"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </motion.svg>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function IpodLibrary({
  active,
  paused,
  reducedMotion,
  onPlayTrack,
}: Readonly<{
  active: boolean;
  paused: boolean;
  reducedMotion: boolean;
  onPlayTrack: () => void;
}>) {
  const [activeTrack, setActiveTrack] = useState(
    reducedMotion ? 0 : TRACKS.length - 1,
  );

  useEffect(() => {
    if (!active || paused || reducedMotion) return;

    const timers = [
      globalThis.setTimeout(() => setActiveTrack(1), 520),
      globalThis.setTimeout(() => setActiveTrack(0), 1040),
    ];

    return () => {
      for (const timer of timers) globalThis.clearTimeout(timer);
    };
  }, [active, paused, reducedMotion]);

  return (
    <div className="flex h-full w-full flex-col justify-center bg-white px-2.5 pt-2 pb-4 font-sans">
      <IpodStatusBar title="Songs" />

      <div className="relative">
        {/* Smooth spring track highlight */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 rounded-[5px] bg-neutral-100 will-change-transform"
          style={{ height: TRACK_ROW_HEIGHT }}
          initial={false}
          animate={{ y: activeTrack * TRACK_ROW_HEIGHT }}
          transition={reducedMotion ? { duration: 0 } : SELECTION_SPRING}
        />

        {TRACKS.map((track, trackIndex) => {
          const isSelected = trackIndex === activeTrack;

          return (
            <motion.button
              key={track.title}
              type="button"
              onMouseEnter={() => setActiveTrack(trackIndex)}
              onClick={() => {
                setActiveTrack(trackIndex);
                onPlayTrack();
              }}
              initial={reducedMotion ? false : { opacity: 0, x: 7 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.36,
                delay: 0.06 + trackIndex * 0.05,
                ease: EASE_OUT_EXPO,
              }}
              style={{ height: TRACK_ROW_HEIGHT }}
              className="relative flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-[5px] px-1.5 text-left outline-none"
            >
              <motion.div
                animate={{ x: isSelected && !reducedMotion ? 1.5 : 0 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="min-w-0 flex-1"
              >
                <p
                  className={cn(
                    "truncate text-[9px] leading-tight tracking-[-0.01em] transition-colors duration-200",
                    isSelected
                      ? "font-medium text-neutral-950"
                      : "font-normal text-neutral-600",
                  )}
                >
                  {track.title}
                </p>
                <p
                  className={cn(
                    "truncate text-[7px] leading-tight transition-colors duration-200",
                    isSelected ? "text-neutral-500" : "text-neutral-400",
                  )}
                >
                  {track.artist}
                </p>
              </motion.div>

              <AnimatePresence initial={false}>
                {isSelected ? (
                  <motion.span
                    key="playing-indicator"
                    initial={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.7 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.7 }
                    }
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="shrink-0"
                  >
                    <MiniPlayingBars reducedMotion={reducedMotion} />
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function IpodNowPlaying({
  active,
  reducedMotion,
}: Readonly<{ active: boolean; reducedMotion: boolean }>) {
  const [elapsedSeconds, setElapsedSeconds] = useState(72);

  useEffect(() => {
    if (!active || reducedMotion) return;

    const interval = globalThis.setInterval(() => {
      setElapsedSeconds((prev) => (prev >= 78 ? 72 : prev + 1));
    }, 1000);

    return () => globalThis.clearInterval(interval);
  }, [active, reducedMotion]);

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = String(elapsedSeconds % 60).padStart(2, "0");

  return (
    <div className="flex h-full w-full flex-col bg-white font-sans">
      {/* Album artwork stage with silky GPU Ken Burns drift */}
      <div className="relative flex-1 overflow-hidden bg-neutral-900">
        <motion.div
          className="absolute inset-0 will-change-transform"
          initial={{ scale: 1.04 }}
          animate={
            active && !reducedMotion
              ? { scale: [1.04, 1.11, 1.04], y: [0, -2, 0] }
              : { scale: 1.04, y: 0 }
          }
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Image
            src="/images/background/background6.webp"
            alt=""
            fill
            sizes="180px"
            className="object-cover"
          />
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/30 to-transparent px-2.5 pt-7 pb-2">
          <div className="overflow-hidden">
            <motion.p
              initial={reducedMotion ? false : { y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.42, delay: 0.14, ease: EASE_OUT_EXPO }}
              className="truncate text-[9.5px] leading-tight font-medium tracking-[-0.01em] text-white"
            >
              Slow Mornings
            </motion.p>
          </div>

          <div className="mt-0.5 overflow-hidden">
            <motion.p
              initial={reducedMotion ? false : { y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.42, delay: 0.22, ease: EASE_OUT_EXPO }}
              className="truncate text-[7.5px] leading-tight text-white/65"
            >
              Opensource UI
            </motion.p>
          </div>
        </div>
      </div>

      {/* Bottom visualizer & smooth GPU progress rail (with room for pagination dots) */}
      <div className="border-t border-neutral-100 bg-white px-2.5 pt-1.5 pb-3">
        <IpodVisualizer active={active} reducedMotion={reducedMotion} />

        <div className="mt-1.5 flex w-full items-center gap-1.5">
          {/* Rolling elapsed time */}
          <span className="relative inline-flex h-[9px] w-[19px] items-center overflow-hidden font-mono text-[7px] leading-none text-neutral-400 tabular-nums">
            <span>{mins}:</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={secs}
                initial={reducedMotion ? { opacity: 0 } : { y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { y: -5, opacity: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="inline-block"
              >
                {secs}
              </motion.span>
            </AnimatePresence>
          </span>

          <div className="relative h-[2.5px] flex-1 overflow-hidden rounded-full bg-neutral-100">
            <motion.div
              className="h-full w-full origin-left rounded-full bg-neutral-900 will-change-transform"
              initial={{ scaleX: 0.31 }}
              animate={
                active && !reducedMotion ? { scaleX: 0.62 } : { scaleX: 0.31 }
              }
              transition={{ duration: 6, ease: "linear" }}
            />
          </div>

          <span className="font-mono text-[7px] leading-none text-neutral-400 tabular-nums">
            3:48
          </span>
        </div>
      </div>
    </div>
  );
}

function IpodDots({
  index,
  reducedMotion,
  onSelect,
}: Readonly<{
  index: number;
  reducedMotion: boolean;
  onSelect: (nextIndex: number) => void;
}>) {
  return (
    <div className="absolute inset-x-0 bottom-1 z-20 flex items-center justify-center gap-1">
      {SCENES.map((scene, sceneIndex) => {
        const isCurrent = sceneIndex === index;
        return (
          <motion.button
            key={scene.id}
            type="button"
            aria-label={`Show ${scene.id} screen`}
            onClick={() => onSelect(sceneIndex)}
            initial={false}
            animate={{
              width: isCurrent ? 10 : 3,
              backgroundColor: isCurrent ? "#171717" : "#D4D4D4",
            }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.35, ease: EASE_APPLE }
            }
            className="h-[2.5px] cursor-pointer rounded-full outline-none"
          />
        );
      })}
    </div>
  );
}

export function IpodShowcaseScreen() {
  const reducedMotion = Boolean(useReducedMotion());
  const [{ index, direction }, setView] = useState({ index: 0, direction: 1 });
  const [hovered, setHovered] = useState(false);

  const activeIndex = reducedMotion ? 2 : index;

  const goToScene = (nextIndex: number) => {
    setView((current) => {
      if (nextIndex === current.index) return current;
      const isLoopReset =
        current.index === SCENES.length - 1 && nextIndex === 0;
      const nextDirection = isLoopReset
        ? -1
        : nextIndex > current.index
          ? 1
          : -1;
      return { index: nextIndex, direction: nextDirection };
    });
  };

  useEffect(() => {
    if (reducedMotion || hovered) return;

    const timeout = globalThis.setTimeout(() => {
      setView((current) => {
        const nextIndex = (current.index + 1) % SCENES.length;
        return {
          index: nextIndex,
          direction: nextIndex === 0 ? -1 : 1,
        };
      });
    }, SCENES[activeIndex].duration);

    return () => globalThis.clearTimeout(timeout);
  }, [activeIndex, hovered, reducedMotion]);

  const activeScene = SCENES[activeIndex];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative h-full w-full overflow-hidden bg-white select-none"
    >
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        <motion.div
          key={activeScene.id}
          custom={direction}
          variants={sceneVariants}
          initial={reducedMotion ? { opacity: 0 } : "enter"}
          animate={reducedMotion ? { opacity: 1 } : "center"}
          exit={reducedMotion ? { opacity: 0 } : "exit"}
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : { duration: 0.52, ease: EASE_APPLE }
          }
          className="absolute inset-0 will-change-transform"
        >
          {activeScene.id === "menu" ? (
            <IpodMenu
              active
              paused={hovered}
              reducedMotion={reducedMotion}
              onSelectMusic={() => goToScene(1)}
            />
          ) : activeScene.id === "library" ? (
            <IpodLibrary
              active
              paused={hovered}
              reducedMotion={reducedMotion}
              onPlayTrack={() => goToScene(2)}
            />
          ) : (
            <IpodNowPlaying active reducedMotion={reducedMotion} />
          )}
        </motion.div>
      </AnimatePresence>

      {!reducedMotion ? (
        <IpodDots
          index={activeIndex}
          reducedMotion={reducedMotion}
          onSelect={goToScene}
        />
      ) : null}
    </div>
  );
}
