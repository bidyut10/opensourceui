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

function PrismDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M10 3.25L17 15.5H3L10 3.25Z" fill="currentColor" />
      <path d="M10 3.25L17 15.5H10V3.25Z" fill="#000000" fillOpacity="0.22" />
    </svg>
  );
}

function BranchDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="4.5"
        cy="4"
        r="1.65"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle
        cx="11.5"
        cy="5"
        r="1.65"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle
        cx="4.5"
        cy="12"
        r="1.65"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M4.5 5.65V10.35M11.5 6.65C11.5 8.5 9.5 9.2 4.5 9.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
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

export type DeployNotificationBannerProps = Readonly<
  {
    appName?: string;
    project?: string;
    branch?: string;
    duration?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const DeployNotificationBanner = forwardRef<
  HTMLOutputElement,
  DeployNotificationBannerProps
>(
  (
    {
      className,
      appName = "Vercel",
      project = "app-ui",
      branch = "main",
      duration = "42s",
      showTriggerLabel = "Show deploy alert",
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
              "inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#F3F2EE] px-4 py-2 font-sans text-[12.5px] font-medium tracking-[-0.01em] text-neutral-700 transition-colors duration-150 hover:bg-[#EAE8E2] hover:text-neutral-950 focus-visible:outline-none",
              className,
            )}
          >
            <PrismDuotoneIcon className="h-3 w-3 text-neutral-900" />
            <span>{showTriggerLabel}</span>
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={
              reducedMotion
                ? false
                : {
                    opacity: 0,
                    y: -8,
                    clipPath: "inset(0% 0% 100% 0% round 18px)",
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              clipPath: "inset(0% 0% 0% 0% round 18px)",
            }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -6,
                    clipPath: "inset(0% 0% 100% 0% round 18px)",
                  }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.4,
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="deploy-notification-banner"
              className={cn(
                "group relative flex w-[336px] max-w-full items-center gap-3.5 overflow-hidden rounded-[18px] bg-[#FAF9F7] p-3 pr-9 font-sans select-none",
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

              {/* Machined dark prism tile with subtle specular pass */}
              <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-[#141416] text-white shadow-[0_8px_18px_-6px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)]">
                {!reducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: "-140%" }}
                    animate={{ x: "180%" }}
                    transition={{
                      duration: 0.7,
                      delay: 0.2,
                      ease: EASE_OUT,
                    }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-6 -skew-x-20 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  />
                )}
                <PrismDuotoneIcon className="relative z-10 h-[18px] w-[18px]" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="relative flex size-2 shrink-0 items-center justify-center">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                  </span>
                  <p className="truncate text-[13px] font-medium tracking-[-0.015em] text-neutral-900">
                    {project}
                    <span className="font-normal text-neutral-400">
                      {" "}
                      is live
                    </span>
                  </p>
                </div>

                <div className="mt-1 flex items-center gap-2.5 text-[11.5px] text-neutral-500">
                  <span className="truncate text-neutral-500">{appName}</span>
                  <span className="text-neutral-300">·</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-600">
                    <BranchDuotoneIcon className="h-3 w-3 text-neutral-400" />
                    {branch}
                  </span>
                  <span className="text-neutral-300">·</span>
                  <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
                    {duration}
                  </span>
                </div>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

DeployNotificationBanner.displayName = "DeployNotificationBanner";
