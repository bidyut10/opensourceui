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

function StorageDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {/* Upper drive deck */}
      <path
        d="M3.5 11.75L5.15 5.4C5.4 4.43 6.27 3.75 7.27 3.75H12.73C13.73 3.75 14.6 4.43 14.85 5.4L16.5 11.75"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Opaque mask + dual-tone front chassis */}
      <rect x="3.25" y="11" width="13.5" height="5.25" rx="2" fill="white" />
      <rect
        x="3.25"
        y="11"
        width="13.5"
        height="5.25"
        rx="2"
        fill="currentColor"
        fillOpacity="0.13"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      {/* Drive slot */}
      <path
        d="M6 13.625H9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Warm amber capacity indicator LED */}
      <circle cx="13.75" cy="13.625" r="1.15" fill="#F59E0B" />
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
      <circle cx="8" cy="8" r="6.5" fill="currentColor" fillOpacity="0.08" />
      <path
        d="M5.75 5.75L10.25 10.25M10.25 5.75L5.75 10.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type SystemAlertBannerProps = Readonly<
  {
    appName?: string;
    title?: string;
    description?: string;
    time?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const SystemAlertBanner = forwardRef<
  HTMLOutputElement,
  SystemAlertBannerProps
>(
  (
    {
      className,
      appName = "Settings",
      title = "Storage",
      description = "Your device is almost full. You can manage storage in Settings.",
      time = "now",
      showTriggerLabel = "Show system alert",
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
              "inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 font-sans text-[12.5px] font-medium tracking-[-0.01em] text-neutral-700 shadow-[0_8px_22px_-8px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.06)] transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-none",
              className,
            )}
          >
            <StorageDuotoneIcon className="h-4 w-4 text-neutral-800" />
            <span>{showTriggerLabel}</span>
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: -10, filter: "blur(5px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1, y: 0, filter: "blur(0px)" }
                : {
                    opacity: 1,
                    y: 0,
                    x: [0, -2.5, 2, -1, 0],
                    filter: "blur(0px)",
                  }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.97, filter: "blur(4px)" }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.4,
              x: { duration: 0.34, delay: 0.12, ease: EASE_OUT },
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="system-alert-banner"
              className={cn(
                "group relative block w-[332px] max-w-full overflow-hidden rounded-[20px] bg-white px-4 py-3.5 font-sans select-none",
                "shadow-[0_20px_48px_-14px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
                className,
              )}
              {...props}
            >
              {/* Clean top row: inline dual-tone drive icon + title + metadata + close */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <StorageDuotoneIcon className="h-[19px] w-[19px] shrink-0 text-neutral-900" />
                  <p className="truncate text-[13px] font-medium tracking-[-0.015em] text-neutral-900">
                    {title}
                    <span className="ml-1.5 font-normal text-neutral-400">
                      · {appName}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="text-[11px] text-neutral-400">{time}</span>
                  <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Dismiss notification"
                    className="-mr-1 flex size-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 opacity-60 transition-[opacity,color,background-color] duration-150 group-hover:opacity-100 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:opacity-100 focus-visible:outline-none"
                  >
                    <CloseDuotoneIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Description */}
              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.28,
                  delay: reducedMotion ? 0 : 0.06,
                  ease: EASE_OUT,
                }}
                className="mt-2 text-[12.5px] leading-[1.46] text-neutral-500"
              >
                {description}
              </motion.p>

              {/* Capacity gauge */}
              <div className="mt-3 flex items-center gap-2.5">
                <div className="flex h-[5px] flex-1 overflow-hidden rounded-full bg-neutral-100">
                  <motion.span
                    initial={reducedMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: 0.91 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.72,
                      delay: reducedMotion ? 0 : 0.16,
                      ease: EASE_OUT,
                    }}
                    className="h-full w-full origin-left rounded-full bg-amber-500"
                  />
                </div>
                <span className="shrink-0 font-mono text-[11px] font-medium text-neutral-600 tabular-nums">
                  91%
                </span>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

SystemAlertBanner.displayName = "SystemAlertBanner";
