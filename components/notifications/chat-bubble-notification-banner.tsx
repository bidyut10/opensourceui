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

function ChatDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M2.75 7.6C2.75 4.92 5.1 2.75 8 2.75C10.9 2.75 13.25 4.92 13.25 7.6C13.25 10.28 10.9 12.45 8 12.45C7.17 12.45 6.38 12.27 5.68 11.96L3.25 12.85L3.96 10.6C3.2 9.78 2.75 8.74 2.75 7.6Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="6.25" cy="7.65" r="0.75" fill="currentColor" />
      <circle cx="8" cy="7.65" r="0.75" fill="currentColor" />
      <circle cx="9.75" cy="7.65" r="0.75" fill="currentColor" />
    </svg>
  );
}

export type ChatBubbleNotificationBannerProps = Readonly<
  {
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

export const ChatBubbleNotificationBanner = forwardRef<
  HTMLOutputElement,
  ChatBubbleNotificationBannerProps
>(
  (
    {
      className,
      sender = "Maya",
      message = "Running 5 min late — start without me if you need to",
      time = "just now",
      avatarSrc = "/images/avatars/woman.webp",
      avatarAlt = "Maya",
      showTriggerLabel = "Show chat alert",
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
            <ChatDuotoneIcon className="h-3.5 w-3.5 text-neutral-700" />
            <span>{showTriggerLabel}</span>
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -10, y: 6, filter: "blur(4px)" }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.24,
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="chat-bubble-notification-banner"
              className={cn(
                "group relative block w-[300px] max-w-full font-sans select-none",
                className,
              )}
              {...props}
            >
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss"
                className="absolute top-4 -right-2 z-10 flex size-6 cursor-pointer items-center justify-center rounded-full bg-white text-neutral-400 opacity-0 shadow-[0_4px_12px_-2px_rgba(15,23,42,0.16)] transition-[opacity,color] duration-150 group-hover:opacity-100 hover:text-neutral-800 focus-visible:opacity-100 focus-visible:outline-none"
              >
                <CloseDuotoneIcon className="h-4 w-4" />
              </button>

              <div className="flex items-end gap-2.5">
                <motion.div
                  initial={
                    reducedMotion ? false : { opacity: 0, x: -8, scale: 0.86 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.34,
                    ease: EASE_OUT,
                  }}
                  className="relative mb-4 size-8 shrink-0 overflow-hidden rounded-full bg-neutral-200 shadow-[0_4px_10px_-2px_rgba(15,23,42,0.16)]"
                >
                  <Image
                    src={avatarSrc}
                    alt={avatarAlt}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </motion.div>

                <div className="min-w-0 flex-1">
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.26,
                      delay: reducedMotion ? 0 : 0.05,
                      ease: EASE_OUT,
                    }}
                    className="mb-1 flex items-center justify-between px-1"
                  >
                    <p className="text-[11.5px] font-medium tracking-[-0.01em] text-neutral-600">
                      {sender}
                    </p>
                  </motion.div>

                  <motion.div
                    style={{ transformOrigin: "0% 100%" }}
                    initial={
                      reducedMotion
                        ? false
                        : {
                            opacity: 0,
                            scale: 0.9,
                            x: -6,
                            y: 8,
                            filter: "blur(4px)",
                          }
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                      x: 0,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 26,
                      mass: 0.85,
                      delay: reducedMotion ? 0 : 0.04,
                    }}
                    className="rounded-[20px] rounded-bl-[6px] bg-[#F3F2EE] px-4 py-2.5 text-[13px] leading-[1.48] text-neutral-800 shadow-[0_12px_28px_-10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.85)]"
                  >
                    {message}
                  </motion.div>

                  <motion.p
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.26,
                      delay: reducedMotion ? 0 : 0.16,
                    }}
                    className="mt-1 px-1 text-right text-[10.5px] text-neutral-400"
                  >
                    {time}
                  </motion.p>
                </div>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

ChatBubbleNotificationBanner.displayName = "ChatBubbleNotificationBanner";
