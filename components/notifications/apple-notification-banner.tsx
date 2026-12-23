"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type SVGProps,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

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

function MessageDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M3 4.75C3 3.51 4.01 2.5 5.25 2.5H10.75C11.99 2.5 13 3.51 13 4.75V9.1C13 10.34 11.99 11.35 10.75 11.35H7.2L4.65 13.3C4.24 13.61 3.65 13.32 3.65 12.8V11.22C3.25 10.8 3 10.22 3 9.58V4.75Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M5.75 6.1H10.25M5.75 8.2H8.65"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type AppleNotificationBannerProps = Readonly<
  {
    title?: string;
    sender?: string;
    message?: string;
    time?: string;
    avatarSrc?: string;
    avatarAlt?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const AppleNotificationBanner = forwardRef<
  HTMLOutputElement,
  AppleNotificationBannerProps
>(
  (
    {
      className,
      title = "Messages",
      sender = "Sarah",
      message = "Hey! Are we still on for the design review today?",
      time = "now",
      avatarSrc = "/images/avatars/woman.webp",
      avatarAlt = "App",
      showTriggerLabel = "Show notification",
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
            data-slot="apple-notification-banner-trigger"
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
            <MessageDuotoneIcon className="h-3.5 w-3.5 text-emerald-600" />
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
                    y: -14,
                    scaleX: 0.88,
                    scaleY: 0.84,
                    filter: "blur(6px)",
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              scaleX: 1,
              scaleY: 1,
              filter: "blur(0px)",
            }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -10,
                    scaleX: 0.9,
                    scaleY: 0.88,
                    filter: "blur(5px)",
                  }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.42,
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="apple-notification-banner"
              className={cn(
                "group relative block w-[332px] max-w-full overflow-hidden rounded-[22px] bg-white/95 font-sans backdrop-blur-2xl select-none",
                "shadow-[0_22px_48px_-14px_rgba(15,23,42,0.12),0_6px_16px_-4px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)]",
                className,
              )}
              {...props}
            >
              <button
                type="button"
                data-slot="apple-notification-banner-dismiss"
                onClick={handleDismiss}
                aria-label="Dismiss notification"
                className="absolute top-2.5 right-2.5 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 opacity-75 transition-[opacity,color,background-color] duration-150 group-hover:opacity-100 hover:bg-neutral-900/[0.05] hover:text-neutral-800 focus-visible:opacity-100 focus-visible:outline-none"
              >
                <CloseDuotoneIcon className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-[2.625rem_minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 px-3.5 py-3 pr-9">
                <motion.div
                  data-slot="apple-notification-banner-avatar"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.34,
                    delay: reducedMotion ? 0 : 0.06,
                    ease: EASE_OUT,
                  }}
                  className="relative row-span-2 size-[42px] shrink-0"
                >
                  <span className="relative block size-full overflow-hidden rounded-[13px] bg-neutral-100 shadow-[0_3px_8px_-2px_rgba(15,23,42,0.18)]">
                    <Image
                      src={avatarSrc}
                      alt={avatarAlt}
                      fill
                      sizes="42px"
                      className="object-cover"
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -bottom-0.5 flex size-[15px] items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.15)]"
                  >
                    <MessageDuotoneIcon className="h-2.5 w-2.5 text-emerald-500" />
                  </span>
                </motion.div>

                <motion.div
                  data-slot="apple-notification-banner-header"
                  initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.3,
                    delay: reducedMotion ? 0 : 0.08,
                    ease: EASE_OUT,
                  }}
                  className="col-start-2 flex min-w-0 items-baseline justify-between gap-2"
                >
                  <p className="truncate text-[13px] leading-tight font-medium tracking-[-0.015em] text-neutral-900">
                    {sender}
                    <span className="ml-1.5 font-normal text-neutral-400">
                      · {title}
                    </span>
                  </p>
                  <span className="shrink-0 text-[11px] leading-none text-neutral-400">
                    {time}
                  </span>
                </motion.div>

                <motion.p
                  data-slot="apple-notification-banner-content"
                  initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.32,
                    delay: reducedMotion ? 0 : 0.12,
                    ease: EASE_OUT,
                  }}
                  className="col-start-2 line-clamp-2 text-[12.5px] leading-[1.42] text-neutral-600"
                >
                  {message}
                </motion.p>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

AppleNotificationBanner.displayName = "AppleNotificationBanner";
