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

function MailDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.25"
        y="4"
        width="13.5"
        height="10"
        rx="2.25"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M2.6 5.2L8.2 9.1C8.68 9.43 9.32 9.43 9.8 9.1L15.4 5.2C15.14 4.5 14.47 4 13.68 4H4.32C3.53 4 2.86 4.5 2.6 5.2Z"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <rect
        x="2.25"
        y="4"
        width="13.5"
        height="10"
        rx="2.25"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M3 5.75L8.22 9.25C8.69 9.57 9.31 9.57 9.78 9.25L15 5.75"
        stroke="currentColor"
        strokeWidth="1.35"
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

export type EmailNotificationBannerProps = Readonly<
  {
    appName?: string;
    from?: string;
    subject?: string;
    preview?: string;
    time?: string;
    avatarSrc?: string;
    avatarAlt?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const EmailNotificationBanner = forwardRef<
  HTMLOutputElement,
  EmailNotificationBannerProps
>(
  (
    {
      className,
      appName = "Mail",
      from = "Alex Morgan",
      subject = "Re: Q3 roadmap draft",
      preview = "Looks good — I left two notes on the timeline slide. Can you take a look before Thursday?",
      time = "9:41 AM",
      avatarSrc = "/images/avatars/woman.webp",
      avatarAlt = "Sender",
      showTriggerLabel = "Show email alert",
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
            <MailDuotoneIcon className="h-3.5 w-3.5 text-blue-600" />
            <span>{showTriggerLabel}</span>
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 16, rotate: -1.4, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, rotate: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -12, rotate: 1, filter: "blur(4px)" }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.42,
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="email-notification-banner"
              className={cn(
                "group relative block w-[340px] max-w-full overflow-hidden rounded-[20px] bg-[#FFFDF9] font-sans select-none",
                "shadow-[0_22px_48px_-14px_rgba(15,23,42,0.12),0_5px_14px_-3px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,1)]",
                className,
              )}
              {...props}
            >
              {/* Warm recessed envelope header band */}
              <div className="flex items-center justify-between gap-2 bg-[#F5F2EB]/85 px-3.5 py-2 pr-9">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="relative size-5 shrink-0 overflow-hidden rounded-full bg-neutral-200">
                    <Image
                      src={avatarSrc}
                      alt={avatarAlt}
                      fill
                      sizes="20px"
                      className="object-cover"
                    />
                  </span>
                  <span className="truncate text-[12px] font-medium text-neutral-800">
                    {from}
                  </span>
                  <span className="text-neutral-300">·</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-neutral-500">
                    <MailDuotoneIcon className="h-3 w-3 text-blue-600" />
                    {appName}
                  </span>
                </div>

                <span className="shrink-0 font-mono text-[10.5px] text-neutral-400">
                  {time}
                </span>

                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss notification"
                  className="absolute top-1.5 right-2 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 opacity-75 transition-[opacity,color,background-color] duration-150 group-hover:opacity-100 hover:bg-neutral-900/[0.06] hover:text-neutral-800 focus-visible:opacity-100 focus-visible:outline-none"
                >
                  <CloseDuotoneIcon className="h-4 w-4" />
                </button>
              </div>

              {/* Letter copy */}
              <div className="px-3.5 py-3">
                <motion.p
                  initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.28,
                    delay: reducedMotion ? 0 : 0.08,
                    ease: EASE_OUT,
                  }}
                  className="truncate text-[13px] font-medium tracking-[-0.015em] text-neutral-900"
                >
                  {subject}
                </motion.p>
                <motion.p
                  initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.3,
                    delay: reducedMotion ? 0 : 0.13,
                    ease: EASE_OUT,
                  }}
                  className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-neutral-500"
                >
                  {preview}
                </motion.p>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

EmailNotificationBanner.displayName = "EmailNotificationBanner";
