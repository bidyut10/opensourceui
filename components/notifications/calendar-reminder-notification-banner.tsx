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

function CalendarDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.75"
        y="4.25"
        width="14.5"
        height="13"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M2.75 7.25C2.75 5.59 4.09 4.25 5.75 4.25H14.25C15.91 4.25 17.25 5.59 17.25 7.25V8.5H2.75V7.25Z"
        fill="currentColor"
        fillOpacity="0.32"
      />
      <rect
        x="2.75"
        y="4.25"
        width="14.5"
        height="13"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M6.5 2.5V5M13.5 2.5V5M3 8.5H17"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <circle cx="10" cy="12.75" r="1.2" fill="currentColor" />
    </svg>
  );
}

function ClockDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="8"
        cy="8"
        r="5.75"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M8 5.25V8.15L10.1 9.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="8" cy="8" r="6.5" fill="currentColor" fillOpacity="0.1" />
      <path
        d="M5.75 5.75L10.25 10.25M10.25 5.75L5.75 10.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type CalendarReminderNotificationBannerProps = Readonly<
  {
    appName?: string;
    event?: string;
    when?: string;
    time?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const CalendarReminderNotificationBanner = forwardRef<
  HTMLOutputElement,
  CalendarReminderNotificationBannerProps
>(
  (
    {
      className,
      appName = "Calendar",
      event = "Design review",
      when = "in 15 minutes",
      time = "now",
      showTriggerLabel = "Show calendar reminder",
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
      <div className="inline-block [perspective:900px]">
        <AnimatePresence mode="wait">
          {!open ? (
            <motion.button
              key="trigger"
              type="button"
              onClick={handleShow}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 6, filter: "blur(4px)" }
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
                "inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#F3F2EE] px-4 py-2 font-sans text-[12.5px] font-medium tracking-[-0.01em] text-neutral-700 transition-colors duration-150 hover:bg-[#EAE8E2] hover:text-neutral-950 focus-visible:outline-none",
                className,
              )}
            >
              <CalendarDuotoneIcon className="h-3.5 w-3.5 text-rose-600" />
              <span>{showTriggerLabel}</span>
            </motion.button>
          ) : (
            <motion.div
              key="banner"
              style={{ transformOrigin: "50% 0%" }}
              initial={
                reducedMotion
                  ? false
                  : {
                      opacity: 0,
                      rotateX: -22,
                      y: -12,
                      filter: "blur(4px)",
                    }
              }
              animate={{
                opacity: 1,
                rotateX: 0,
                y: 0,
                filter: "blur(0px)",
              }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      rotateX: 16,
                      y: -8,
                      filter: "blur(4px)",
                    }
              }
              transition={{
                duration: reducedMotion ? 0.12 : 0.44,
                ease: EASE_OUT,
              }}
            >
              <output
                ref={ref}
                data-slot="calendar-reminder-notification-banner"
                className={cn(
                  "group relative flex w-[332px] max-w-full items-center gap-3.5 overflow-hidden rounded-[20px] bg-[#FAF9F6] p-3 pr-9 font-sans select-none",
                  "shadow-[0_22px_48px_-14px_rgba(15,23,42,0.12),0_5px_14px_-3px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.95)]",
                  className,
                )}
                {...props}
              >
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss notification"
                  className="absolute top-2.5 right-2.5 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 opacity-75 transition-[opacity,color,background-color] duration-150 group-hover:opacity-100 hover:bg-neutral-900/[0.05] hover:text-neutral-800 focus-visible:opacity-100 focus-visible:outline-none"
                >
                  <CloseDuotoneIcon className="h-4 w-4" />
                </button>

                {/* Tactile paper calendar leaf */}
                <motion.div
                  initial={reducedMotion ? false : { rotate: -6, y: -4 }}
                  animate={{ rotate: 0, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.42,
                    delay: reducedMotion ? 0 : 0.08,
                    ease: EASE_OUT,
                  }}
                  className="flex size-[46px] shrink-0 flex-col overflow-hidden rounded-[12px] bg-white shadow-[0_4px_12px_-3px_rgba(225,29,72,0.16),0_1px_3px_rgba(15,23,42,0.06)]"
                >
                  <span className="flex h-[15px] w-full items-center justify-center bg-[#E11D48] text-[8.5px] font-semibold tracking-[0.08em] text-white/95 uppercase">
                    {appName.slice(0, 3)}
                  </span>
                  <span className="flex flex-1 items-center justify-center text-rose-600">
                    <CalendarDuotoneIcon className="h-[19px] w-[19px]" />
                  </span>
                </motion.div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[13.5px] leading-snug font-medium tracking-[-0.015em] text-neutral-900">
                      {event}
                    </p>
                    <span className="shrink-0 text-[11px] text-neutral-400">
                      {time}
                    </span>
                  </div>

                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.3,
                      delay: reducedMotion ? 0 : 0.14,
                      ease: EASE_OUT,
                    }}
                    className="mt-1 flex items-center gap-1.5 text-[12px] text-rose-600"
                  >
                    <ClockDuotoneIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate font-medium">Starts {when}</span>
                  </motion.div>
                </div>
              </output>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  },
);

CalendarReminderNotificationBanner.displayName =
  "CalendarReminderNotificationBanner";
