"use client";

import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Default countdown when no targetDate or durationSeconds is passed (2d 14h 32m 18s). */
const DEFAULT_DURATION_SECONDS = 2 * 86_400 + 14 * 3_600 + 32 * 60 + 18;

type TimeParts = Readonly<{
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}>;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function parseTargetMs(targetDate: Date | string | number): number | null {
  const ms =
    targetDate instanceof Date
      ? targetDate.getTime()
      : typeof targetDate === "number"
        ? targetDate
        : Date.parse(targetDate);
  return Number.isFinite(ms) ? ms : null;
}

function splitSeconds(totalSeconds: number): TimeParts {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(safe / 86_400);
  const hours = Math.floor((safe % 86_400) / 3_600);
  const minutes = Math.floor((safe % 3_600) / 60);
  const seconds = safe % 60;
  return { days, hours, minutes, seconds, done: safe === 0 };
}

function RollingDigit({
  digit,
  reducedMotion,
}: {
  digit: string;
  reducedMotion: boolean;
}) {
  return (
    <span className="relative inline-flex h-[1.4em] w-[0.64em] items-center justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={digit}
          initial={
            reducedMotion
              ? false
              : { y: "-82%", opacity: 0, filter: "blur(2px)" }
          }
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={
            reducedMotion
              ? undefined
              : { y: "82%", opacity: 0, filter: "blur(2px)" }
          }
          transition={{
            duration: reducedMotion ? 0 : 0.36,
            ease: EASE_OUT,
          }}
          className="inline-block leading-none tabular-nums"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function TimeSegment({
  value,
  unit,
  reducedMotion,
}: {
  value: number;
  unit: string;
  reducedMotion: boolean;
}) {
  const digits = String(value).padStart(2, "0").split("");

  return (
    <span className="inline-flex items-baseline">
      <span className="inline-flex items-center font-medium tracking-[-0.02em] text-neutral-900">
        {digits.map((digit, index) => (
          <RollingDigit
            key={`${unit}-${index}`}
            digit={digit}
            reducedMotion={reducedMotion}
          />
        ))}
      </span>
      <span className="ml-[1.5px] text-[11px] font-normal text-neutral-400">
        {unit}
      </span>
    </span>
  );
}

function CompletedCheckIcon({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-[16px] w-[16px] shrink-0 text-emerald-600"
    >
      <circle cx="9" cy="9" r="7.25" fill="currentColor" fillOpacity="0.14" />
      <motion.path
        d="M6.1 9.2L8.05 11.15L12.1 6.95"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: reducedMotion ? 0 : 0.38,
          delay: reducedMotion ? 0 : 0.1,
          ease: EASE_OUT,
        }}
      />
    </svg>
  );
}

type NativeDivProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd" | "children"
>;

export type EventCountdownCardProps = Readonly<
  {
    /** Target date/time to count down to. Falls back to a built-in future timer if omitted. */
    targetDate?: Date | string | number;
    /** Relative duration in seconds (takes priority when targetDate is omitted). */
    durationSeconds?: number;
    /** Animated text shown once the countdown finishes (default: "Live now"). */
    completedText?: string;
    /** Show the days segment (default: true). */
    showDays?: boolean;
    /** Show the seconds segment (default: true). */
    showSeconds?: boolean;
    /** Called once when the countdown reaches zero. */
    onComplete?: () => void;
  } & NativeDivProps
>;

export const EventCountdownCard = forwardRef<
  HTMLDivElement,
  EventCountdownCardProps
>(
  (
    {
      className,
      targetDate,
      durationSeconds,
      completedText = "Live now",
      showDays = true,
      showSeconds = true,
      onComplete,
      ...props
    },
    ref,
  ) => {
    const reducedMotion = Boolean(useReducedMotion());
    const completedFiredRef = useRef(false);
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
      onCompleteRef.current = onComplete;
    }, [onComplete]);

    const parsedTarget = useMemo(
      () => (targetDate !== undefined ? parseTargetMs(targetDate) : null),
      [targetDate],
    );

    const fallbackSeconds = useMemo(() => {
      if (durationSeconds !== undefined) {
        return Math.max(0, Math.floor(durationSeconds));
      }
      return DEFAULT_DURATION_SECONDS;
    }, [durationSeconds]);

    const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
      if (parsedTarget !== null) {
        return Math.max(0, Math.ceil((parsedTarget - Date.now()) / 1000));
      }
      return fallbackSeconds;
    });

    useEffect(() => {
      completedFiredRef.current = false;

      const targetMs =
        parsedTarget !== null
          ? parsedTarget
          : Date.now() + fallbackSeconds * 1000;

      let timerId: ReturnType<typeof setTimeout> | null = null;

      const tick = () => {
        const diffMs = Math.max(0, targetMs - Date.now());
        const nextSeconds = Math.ceil(diffMs / 1000);

        setRemainingSeconds((prev) =>
          prev === nextSeconds ? prev : nextSeconds,
        );

        if (diffMs <= 0) {
          if (!completedFiredRef.current) {
            completedFiredRef.current = true;
            onCompleteRef.current?.();
          }
          return;
        }

        // Align next tick to the exact second boundary to prevent drift or skipped digits.
        const nextDelay = diffMs % 1000 || 1000;
        timerId = setTimeout(tick, nextDelay + 16);
      };

      tick();

      return () => {
        if (timerId !== null) clearTimeout(timerId);
      };
    }, [fallbackSeconds, parsedTarget]);

    const time = useMemo(
      () => splitSeconds(remainingSeconds),
      [remainingSeconds],
    );

    const segments = useMemo(() => {
      const items: Array<{ key: string; value: number; unit: string }> = [];

      if (showDays) {
        items.push({ key: "d", value: time.days, unit: "d" });
      }
      items.push({
        key: "h",
        value: showDays ? time.hours : time.days * 24 + time.hours,
        unit: "h",
      });
      items.push({ key: "m", value: time.minutes, unit: "m" });
      if (showSeconds) {
        items.push({ key: "s", value: time.seconds, unit: "s" });
      }
      return items;
    }, [
      showDays,
      showSeconds,
      time.days,
      time.hours,
      time.minutes,
      time.seconds,
    ]);

    const ariaTimeLabel = time.done
      ? completedText
      : `${time.days} days, ${time.hours} hours, ${time.minutes} minutes, ${time.seconds} seconds remaining`;

    return (
      <motion.div
        ref={ref}
        layout={!reducedMotion}
        transition={{
          layout: { duration: reducedMotion ? 0 : 0.42, ease: EASE_OUT },
        }}
        role="timer"
        aria-live={time.done ? "polite" : "off"}
        aria-label={ariaTimeLabel}
        data-slot="event-countdown-badge"
        data-state={time.done ? "completed" : "counting"}
        className={cx(
          "relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full bg-white px-4 font-sans text-[15px] select-none",
          "shadow-[0_12px_30px_-10px_rgba(15,23,42,0.12),0_2px_6px_-1px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.95)]",
          className,
        )}
        {...props}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {time.done ? (
            <motion.div
              key="completed"
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 10, filter: "blur(4px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, y: -10, filter: "blur(4px)" }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.38,
                ease: EASE_OUT,
              }}
              className="inline-flex items-center gap-2 pr-0.5 whitespace-nowrap"
            >
              <CompletedCheckIcon reducedMotion={reducedMotion} />
              <span className="text-[13.5px] font-medium tracking-[-0.01em] text-neutral-900">
                {completedText}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="counting"
              suppressHydrationWarning
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: -10, filter: "blur(4px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, y: 10, filter: "blur(4px)" }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.34,
                ease: EASE_OUT,
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap"
            >
              {segments.map((segment, index) => (
                <span
                  key={segment.key}
                  className="inline-flex items-center gap-2"
                >
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className="-mt-[1px] text-[12px] text-neutral-300"
                    >
                      :
                    </span>
                  )}
                  <TimeSegment
                    value={segment.value}
                    unit={segment.unit}
                    reducedMotion={reducedMotion}
                  />
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  },
);

EventCountdownCard.displayName = "EventCountdownCard";
