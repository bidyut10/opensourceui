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

function IncomingPaymentDuotoneIcon({
  reducedMotion,
  className,
}: {
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle
        cx="10"
        cy="10"
        r="7.5"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.35"
      />
      <motion.path
        d="M12.75 7.25L7.5 12.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: reducedMotion ? 0 : 0.36,
          delay: reducedMotion ? 0 : 0.12,
          ease: EASE_OUT,
        }}
      />
      <motion.path
        d="M7.5 8.5V12.5H11.5"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: reducedMotion ? 0 : 0.3,
          delay: reducedMotion ? 0 : 0.2,
          ease: EASE_OUT,
        }}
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

export type PaymentNotificationBannerProps = Readonly<
  {
    appName?: string;
    amount?: string;
    from?: string;
    time?: string;
    showTriggerLabel?: string;
    onDismiss?: () => void;
    onShow?: () => void;
  } & ComponentPropsWithoutRef<"output">
>;

export const PaymentNotificationBanner = forwardRef<
  HTMLOutputElement,
  PaymentNotificationBannerProps
>(
  (
    {
      className,
      appName = "Stripe",
      amount = "$128.00",
      from = "Acme Corp",
      time = "now",
      showTriggerLabel = "Show payment alert",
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

    const amountChars = amount.split("");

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
            <IncomingPaymentDuotoneIcon
              reducedMotion
              className="h-4 w-4 text-neutral-800"
            />
            <span>{showTriggerLabel}</span>
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: -12, filter: "blur(5px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -10, filter: "blur(4px)" }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.38,
              ease: EASE_OUT,
            }}
            className="inline-block"
          >
            <output
              ref={ref}
              data-slot="payment-notification-banner"
              className={cn(
                "group relative block w-[328px] max-w-full overflow-hidden rounded-[20px] bg-white px-4 py-3.5 font-sans select-none",
                "shadow-[0_20px_48px_-14px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
                className,
              )}
              {...props}
            >
              {/* Top quiet metadata row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <IncomingPaymentDuotoneIcon
                    reducedMotion={reducedMotion}
                    className="h-[19px] w-[19px] shrink-0 text-neutral-900"
                  />
                  <span className="truncate text-[12px] font-medium tracking-[-0.01em] text-neutral-500">
                    {appName}
                  </span>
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

              {/* Clean ledger amount + sender row */}
              <div className="mt-2.5 flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium tracking-[-0.015em] text-neutral-900">
                    {from}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-neutral-400">
                    Payment received
                  </p>
                </div>

                {/* Masked per-character odometer settle */}
                <div className="flex shrink-0 items-baseline overflow-hidden font-mono text-[18px] leading-none font-medium tracking-[-0.03em] text-neutral-950 tabular-nums">
                  <span className="mr-0.5 text-[14px] text-emerald-600">+</span>
                  {amountChars.map((char, index) => (
                    <motion.span
                      key={`${char}-${index}`}
                      initial={
                        reducedMotion
                          ? false
                          : { y: 12, opacity: 0, filter: "blur(2px)" }
                      }
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.34,
                        delay: reducedMotion ? 0 : 0.08 + index * 0.024,
                        ease: EASE_OUT,
                      }}
                      className="inline-block"
                    >
                      {char}
                    </motion.span>
                  ))}
                </div>
              </div>
            </output>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

PaymentNotificationBanner.displayName = "PaymentNotificationBanner";
