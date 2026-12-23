"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type SVGProps,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

const digitRollVariants: Variants = {
  enter: (direction: number) => ({
    y: direction >= 0 ? "80%" : "-80%",
    opacity: 0,
    filter: "blur(2px)",
  }),
  center: {
    y: "0%",
    opacity: 1,
    filter: "blur(0px)",
  },
  exit: (direction: number) => ({
    y: direction >= 0 ? "-80%" : "80%",
    opacity: 0,
    filter: "blur(2px)",
  }),
};

const slotRevealVariants: Variants = {
  enter: (direction: number) => ({
    width: 0,
    opacity: 0,
    y: direction >= 0 ? "45%" : "-45%",
  }),
  center: {
    width: "0.64em",
    opacity: 1,
    y: "0%",
  },
  exit: (direction: number) => ({
    width: 0,
    opacity: 0,
    y: direction >= 0 ? "-45%" : "45%",
  }),
};

function MinusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M3.75 8H12.25"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M8 3.75V12.25M3.75 8H12.25"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RollingDigitSlot({
  digit,
  direction,
  reducedMotion,
}: {
  digit: string;
  direction: number;
  reducedMotion: boolean;
}) {
  return (
    <motion.span
      custom={direction}
      variants={slotRevealVariants}
      initial={reducedMotion ? false : "enter"}
      animate="center"
      exit={reducedMotion ? undefined : "exit"}
      transition={{ duration: reducedMotion ? 0 : 0.22, ease: EASE_OUT }}
      className="relative inline-flex h-[1.5em] shrink-0 items-center justify-center overflow-hidden"
    >
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={digit}
          custom={direction}
          variants={digitRollVariants}
          initial={reducedMotion ? false : "enter"}
          animate="center"
          exit={reducedMotion ? undefined : "exit"}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: EASE_OUT }}
          className="inline-block leading-none tabular-nums"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

export type QuantityStepperButtonProps = Readonly<
  {
    /** Controlled quantity value. */
    value?: number;
    /** Initial value for uncontrolled usage (default: 1). */
    defaultValue?: number;
    /** Minimum allowed quantity (default: 0). */
    min?: number;
    /** Maximum allowed quantity (default: 99). */
    max?: number;
    /** Increment/decrement step size (default: 1). */
    step?: number;
    /** Disables both stepper controls. */
    disabled?: boolean;
    /** Fires whenever the quantity changes. */
    onChange?: (value: number) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "onChange">
>;

export const QuantityStepperButton = forwardRef<
  HTMLDivElement,
  QuantityStepperButtonProps
>(
  (
    {
      className,
      value: controlledValue,
      defaultValue = 1,
      min = 0,
      max = 99,
      step = 1,
      disabled = false,
      onChange,
      ...props
    },
    ref,
  ) => {
    const reducedMotion = Boolean(useReducedMotion());
    const isControlled = controlledValue !== undefined;

    const [uncontrolledValue, setUncontrolledValue] = useState(() =>
      clamp(defaultValue, min, max),
    );

    const currentValue = clamp(
      isControlled ? controlledValue : uncontrolledValue,
      min,
      max,
    );

    // Pure state tracking for direction — works for both controlled & uncontrolled updates.
    const [tracker, setTracker] = useState({
      prev: currentValue,
      direction: 0,
    });

    if (currentValue !== tracker.prev) {
      setTracker({
        prev: currentValue,
        direction: currentValue > tracker.prev ? 1 : -1,
      });
    }

    const direction = tracker.direction;

    const latestRef = useRef({
      value: currentValue,
      min,
      max,
      step,
      disabled,
      isControlled,
      onChange,
    });

    useEffect(() => {
      latestRef.current = {
        value: currentValue,
        min,
        max,
        step,
        disabled,
        isControlled,
        onChange,
      };
    }, [currentValue, disabled, isControlled, max, min, onChange, step]);

    const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const pointerHandledRef = useRef(false);

    const clearHoldTimers = useCallback(() => {
      if (holdTimeoutRef.current !== null) {
        clearTimeout(holdTimeoutRef.current);
        holdTimeoutRef.current = null;
      }
      if (holdIntervalRef.current !== null) {
        clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
      }
    }, []);

    useEffect(() => {
      if (disabled || currentValue <= min || currentValue >= max) {
        clearHoldTimers();
      }
    }, [clearHoldTimers, currentValue, disabled, max, min]);

    useEffect(() => {
      return () => clearHoldTimers();
    }, [clearHoldTimers]);

    const applyDelta = useCallback((deltaSign: 1 | -1) => {
      const state = latestRef.current;
      if (state.disabled) return false;

      const next = clamp(
        state.value + deltaSign * state.step,
        state.min,
        state.max,
      );

      if (next === state.value) return false;

      if (!state.isControlled) {
        setUncontrolledValue(next);
      }
      state.onChange?.(next);
      return true;
    }, []);

    const handleButtonPointerDown = useCallback(
      (event: PointerEvent<HTMLButtonElement>, deltaSign: 1 | -1) => {
        if (event.button !== 0 || disabled) return;

        pointerHandledRef.current = true;
        const changed = applyDelta(deltaSign);
        if (!changed) return;

        clearHoldTimers();

        holdTimeoutRef.current = setTimeout(() => {
          holdIntervalRef.current = setInterval(() => {
            const didContinue = applyDelta(deltaSign);
            if (!didContinue) {
              clearHoldTimers();
            }
          }, 85);
        }, 380);

        const stopOnGlobalRelease = () => {
          clearHoldTimers();
          window.removeEventListener("pointerup", stopOnGlobalRelease);
          window.removeEventListener("pointercancel", stopOnGlobalRelease);
        };

        window.addEventListener("pointerup", stopOnGlobalRelease);
        window.addEventListener("pointercancel", stopOnGlobalRelease);
      },
      [applyDelta, clearHoldTimers, disabled],
    );

    const handleButtonClick = useCallback(
      (deltaSign: 1 | -1) => {
        if (pointerHandledRef.current) {
          pointerHandledRef.current = false;
          return;
        }
        applyDelta(deltaSign);
      },
      [applyDelta],
    );

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;

        if (event.key === "ArrowUp" || event.key === "ArrowRight") {
          event.preventDefault();
          applyDelta(1);
        } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
          event.preventDefault();
          applyDelta(-1);
        } else if (event.key === "Home") {
          event.preventDefault();
          if (currentValue !== min) {
            if (!isControlled) setUncontrolledValue(min);
            onChange?.(min);
          }
        } else if (event.key === "End") {
          event.preventDefault();
          if (currentValue !== max) {
            if (!isControlled) setUncontrolledValue(max);
            onChange?.(max);
          }
        }
      },
      [applyDelta, currentValue, disabled, isControlled, max, min, onChange],
    );

    const isAtMin = disabled || currentValue <= min;
    const isAtMax = disabled || currentValue >= max;
    const isNegative = currentValue < 0;
    const absDigits = String(Math.abs(currentValue)).split("");

    const keyClass = cx(
      "group relative flex w-10 cursor-pointer items-center justify-center rounded-[9px] bg-white text-neutral-600",
      "transition-[box-shadow,color,background-color,transform] duration-150 ease-[cubic-bezier(0.32,0.72,0,1)]",
      "shadow-[0_1px_1px_rgba(0,0,0,0.08),0_2px_4px_-1px_rgba(0,0,0,0.09),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1.5px_2px_rgba(0,0,0,0.06)]",
      "hover:text-neutral-950",
      "active:translate-y-[0.5px] active:bg-neutral-50 active:shadow-[0_1px_1px_rgba(0,0,0,0.05),inset_0_1px_2px_rgba(0,0,0,0.08),inset_0_-1px_1px_rgba(0,0,0,0.04)]",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/25 focus-visible:ring-offset-1",
      "disabled:cursor-default disabled:bg-transparent disabled:text-neutral-300 disabled:shadow-none disabled:active:translate-y-0",
    );

    const iconClass = cx(
      "h-[15px] w-[15px] shrink-0 transition-transform duration-150",
      "filter-[drop-shadow(0_1px_0.5px_rgba(0,0,0,0.12))]",
      "group-disabled:filter-none",
    );

    return (
      <div
        ref={ref}
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label="Quantity"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-disabled={disabled}
        data-slot="quantity-stepper-button"
        onKeyDown={handleKeyDown}
        className={cx(
          "inline-flex h-11 items-stretch gap-1 rounded-[13px] bg-neutral-100/95 p-1 font-sans text-[15px] font-medium select-none",
          "shadow-[inset_0_1px_2px_rgba(0,0,0,0.08),inset_0_2px_4px_rgba(0,0,0,0.04),inset_0_-1.5px_2px_rgba(0,0,0,0.04),0_1px_0_rgba(255,255,255,0.9)]",
          "focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-2 focus-visible:outline-none",
          disabled && "opacity-60",
          className,
        )}
        {...props}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Decrease quantity"
          disabled={isAtMin}
          onPointerDown={(e) => handleButtonPointerDown(e, -1)}
          onPointerLeave={() => {
            clearHoldTimers();
            pointerHandledRef.current = false;
          }}
          onPointerCancel={() => {
            clearHoldTimers();
            pointerHandledRef.current = false;
          }}
          onClick={() => handleButtonClick(-1)}
          className={keyClass}
        >
          <MinusIcon className={iconClass} />
        </button>

        {/* Masked Per-Digit Mechanical Odometer Aperture */}
        <span
          aria-live="polite"
          aria-atomic="true"
          className="relative flex min-w-11 items-center justify-center [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_80%,transparent_100%)] px-2 text-neutral-900 tabular-nums [text-shadow:0_1px_0_rgba(255,255,255,0.85)]"
        >
          <span className="inline-flex items-center justify-center">
            <AnimatePresence initial={false} custom={direction}>
              {isNegative && (
                <motion.span
                  key="sign"
                  custom={direction}
                  variants={slotRevealVariants}
                  initial={reducedMotion ? false : "enter"}
                  animate="center"
                  exit={reducedMotion ? undefined : "exit"}
                  transition={{
                    duration: reducedMotion ? 0 : 0.2,
                    ease: EASE_OUT,
                  }}
                  className="inline-flex h-[1.5em] shrink-0 items-center justify-center overflow-hidden"
                >
                  −
                </motion.span>
              )}

              {absDigits.map((digit, index) => {
                // Key by place value from right (ones = 0, tens = 1, hundreds = 2)
                // so unchanged higher digits remain stationary while lower digits roll.
                const place = absDigits.length - 1 - index;
                return (
                  <RollingDigitSlot
                    key={`place-${place}`}
                    digit={digit}
                    direction={direction}
                    reducedMotion={reducedMotion}
                  />
                );
              })}
            </AnimatePresence>
          </span>
        </span>

        <button
          type="button"
          tabIndex={-1}
          aria-label="Increase quantity"
          disabled={isAtMax}
          onPointerDown={(e) => handleButtonPointerDown(e, 1)}
          onPointerLeave={() => {
            clearHoldTimers();
            pointerHandledRef.current = false;
          }}
          onPointerCancel={() => {
            clearHoldTimers();
            pointerHandledRef.current = false;
          }}
          onClick={() => handleButtonClick(1)}
          className={keyClass}
        >
          <PlusIcon className={iconClass} />
        </button>
      </div>
    );
  },
);

QuantityStepperButton.displayName = "QuantityStepperButton";
