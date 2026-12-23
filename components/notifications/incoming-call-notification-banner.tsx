"use client";

import {
  forwardRef,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
  type SVGProps,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function PhoneDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M5.4 3.5H7.65C8.12 3.5 8.53 3.83 8.63 4.29L9.2 6.85C9.29 7.26 9.11 7.68 8.76 7.9L7.45 8.72C8.32 10.52 9.48 11.68 11.28 12.55L12.1 11.24C12.32 10.89 12.74 10.71 13.15 10.8L15.71 11.37C16.17 11.47 16.5 11.88 16.5 12.35V14.6C16.5 15.65 15.61 16.47 14.56 16.36C8.55 15.73 4.27 11.45 3.64 5.44C3.53 4.39 4.35 3.5 5.4 3.5Z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhoneDeclineDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M3.25 11.75C5.25 9.75 7.45 8.85 10 8.85C12.55 8.85 14.75 9.75 16.75 11.75C17.18 12.18 17.16 12.88 16.71 13.28L15.2 14.6C14.77 14.98 14.12 14.94 13.73 14.52L12.7 13.4C12.42 13.1 12.41 12.64 12.66 12.32L12.95 11.95C11.98 11.58 11.02 11.4 10 11.4C8.98 11.4 8.02 11.58 7.05 11.95L7.34 12.32C7.59 12.64 7.58 13.1 7.3 13.4L6.27 14.52C5.88 14.94 5.23 14.98 4.8 14.6L3.29 13.28C2.84 12.88 2.82 12.18 3.25 11.75Z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatCallDuration(seconds: number): string {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export type IncomingCallNotificationBannerProps = Readonly<
  {
    caller?: string;
    callType?: string;
    avatarSrc?: string;
    avatarAlt?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onAccept?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const IncomingCallNotificationBanner = forwardRef<
  HTMLOutputElement,
  IncomingCallNotificationBannerProps
>(
  (
    {
      className,
      caller = "Sarah Chen",
      callType = "FaceTime Audio",
      avatarSrc = "/images/avatars/woman.webp",
      avatarAlt = "Caller",
      showTriggerLabel = "Show incoming call",
      onDismiss,
      onAccept,
      onShow,
      ...props
    },
    ref,
  ) => {
    const [status, setStatus] = useState<"ringing" | "connected" | "closed">(
      "ringing",
    );
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const reducedMotion = Boolean(useReducedMotion());

    useEffect(() => {
      if (status !== "connected") return;
      const timer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }, [status]);

    const handleDismiss = () => {
      if (status === "closed") return;
      setStatus("closed");
      setElapsedSeconds(0);
      onDismiss?.();
    };

    const handleAccept = () => {
      if (status !== "ringing") return;
      setElapsedSeconds(0);
      setStatus("connected");
      onAccept?.();
    };

    const handleShow = () => {
      setElapsedSeconds(0);
      setStatus("ringing");
      onShow?.();
    };

    return (
      <AnimatePresence mode="wait">
        {status === "closed" ? (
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
            <PhoneDuotoneIcon className="h-3.5 w-3.5 text-emerald-600" />
            <span>{showTriggerLabel}</span>
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={
              reducedMotion
                ? false
                : { opacity: 0, scaleX: 0.84, y: -10, filter: "blur(6px)" }
            }
            animate={{ opacity: 1, scaleX: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scaleX: 0.86, y: -8, filter: "blur(5px)" }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.42,
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="incoming-call-notification-banner"
              className={cn(
                "flex w-[336px] max-w-full items-center gap-3 rounded-full bg-white p-2 pr-2.5 font-sans select-none",
                "shadow-[0_24px_52px_-14px_rgba(15,23,42,0.14),0_6px_16px_-4px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)]",
                className,
              )}
              {...props}
            >
              {/* Avatar with silent acoustic pulse */}
              <div className="relative flex size-11 shrink-0 items-center justify-center">
                {!reducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={{
                      scale: [1, 1.38],
                      opacity: [0.35, 0],
                    }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className={cn(
                      "pointer-events-none absolute inset-0 rounded-full",
                      status === "connected"
                        ? "bg-emerald-400"
                        : "bg-emerald-500/70",
                    )}
                  />
                )}
                <span className="relative size-11 overflow-hidden rounded-full bg-neutral-100 shadow-[0_3px_10px_-2px_rgba(15,23,42,0.18)]">
                  <Image
                    src={avatarSrc}
                    alt={avatarAlt}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </span>
              </div>

              {/* Caller details / Live call timer */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] leading-tight font-medium tracking-[-0.015em] text-neutral-900">
                  {caller}
                </p>

                <AnimatePresence mode="wait" initial={false}>
                  {status === "connected" ? (
                    <motion.div
                      key="connected"
                      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="mt-0.5 flex items-center gap-2 text-[11.5px] font-medium text-emerald-600"
                    >
                      <span className="flex h-3 items-center gap-[2px]">
                        {[0, 1, 2].map((bar) => (
                          <motion.span
                            key={bar}
                            animate={
                              reducedMotion
                                ? undefined
                                : { height: ["4px", "10px", "4px"] }
                            }
                            transition={{
                              duration: 0.8,
                              delay: bar * 0.16,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="w-[2px] rounded-full bg-emerald-500"
                            style={{ height: 6 }}
                          />
                        ))}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatCallDuration(elapsedSeconds)}
                      </span>
                    </motion.div>
                  ) : (
                    <motion.p
                      key="ringing"
                      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="mt-0.5 truncate text-[12px] text-neutral-400"
                    >
                      {callType}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Sculpted circular hardware action buttons */}
              <div className="flex shrink-0 items-center gap-1.5">
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                  onClick={handleDismiss}
                  aria-label={
                    status === "connected" ? "End call" : "Decline call"
                  }
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#EF4444] text-white shadow-[0_6px_14px_-4px_rgba(239,68,68,0.48)] transition-colors duration-150 hover:bg-[#DC2626] focus-visible:outline-none"
                >
                  <PhoneDeclineDuotoneIcon className="h-[18px] w-[18px]" />
                </motion.button>

                <AnimatePresence initial={false}>
                  {status === "ringing" && (
                    <motion.button
                      key="accept-btn"
                      type="button"
                      initial={
                        reducedMotion
                          ? false
                          : { opacity: 0, scale: 0.7, width: 0 }
                      }
                      animate={{ opacity: 1, scale: 1, width: 40 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.7, width: 0 }
                      }
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                      onClick={handleAccept}
                      aria-label="Accept call"
                      className="flex h-10 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#10B981] text-white shadow-[0_6px_14px_-4px_rgba(16,185,129,0.48)] transition-colors duration-150 hover:bg-[#059669] focus-visible:outline-none"
                    >
                      <PhoneDuotoneIcon className="h-[18px] w-[18px] shrink-0" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

IncomingCallNotificationBanner.displayName = "IncomingCallNotificationBanner";
