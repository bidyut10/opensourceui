"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MutableRefObject,
  type Ref,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Gooey dual-droplet thumb calibration (48×26 track, 3.5px pad, 19px lead, 15px trail):
 * Travel = 22px. Lead spring overshoots ~1.7px for a crisp bouncy arrival while staying
 * cleanly inside the track wall; trailing droplet lags behind so the SVG filter stretches
 * both circles into a smooth liquid bridge mid-flight, then merges them into one sphere.
 */
const GOOEY_THUMB = {
  blur: 2.6,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10",
  filterPad: 12,
  travel: 22,
  pressLean: 2.5,
} as const;

const LEAD_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 22,
  mass: 0.72,
};

const TRAIL_SPRING = {
  type: "spring" as const,
  stiffness: 255,
  damping: 23,
  mass: 0.95,
};

function AlertDuotoneIcon(props: SVGProps<SVGSVGElement>) {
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
        r="6.25"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M8 5.1V8.35"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="8" cy="10.75" r="0.8" fill="currentColor" />
    </svg>
  );
}

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

export type SwitchFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    containerClassName?: string;
    onCheckedChange?: (checked: boolean) => void;
  } & Omit<
    ComponentPropsWithoutRef<"button">,
    "size" | "type" | "role" | "onChange" | "defaultChecked"
  >
> & {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
};

export const SwitchFieldInput = forwardRef<
  HTMLButtonElement,
  SwitchFieldInputProps
>(function SwitchFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Email notifications",
    hint = "Receive product updates and release notes.",
    error = false,
    errorMessage = "This setting is required.",
    disabled = false,
    required,
    checked,
    defaultChecked = false,
    name,
    onCheckedChange,
    onClick,
    onKeyDown,
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    onBlur,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const safeId = switchId.replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `switch-goo-${safeId}`;
  const labelId = `${switchId}-label`;
  const hintId = `${switchId}-hint`;
  const errorId = `${switchId}-error`;
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const isControlled = checked !== undefined;
  const [internal, setInternal] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);
  const [touchedInvalid, setTouchedInvalid] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const isOn = isControlled ? checked : internal;
  const hasError = error || (touchedInvalid && !isOn);

  const toggle = useCallback(() => {
    if (disabled) return;
    const next = !isOn;
    if (!isControlled) setInternal(next);
    if (next) setTouchedInvalid(false);
    onCheckedChange?.(next);
  }, [disabled, isControlled, isOn, onCheckedChange]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    },
    [disabled, onKeyDown, toggle],
  );

  const baseX = isOn ? GOOEY_THUMB.travel : 0;
  const leadX =
    pressed && !disabled && !reducedMotion
      ? isOn
        ? baseX - GOOEY_THUMB.pressLean
        : baseX + GOOEY_THUMB.pressLean
      : baseX;

  return (
    <div
      data-slot="switch-field-input"
      data-error={hasError || undefined}
      data-checked={isOn || undefined}
      className={cn(
        "w-full max-w-sm font-sans select-none",
        containerClassName,
      )}
    >
      {name || required ? (
        <input
          type="checkbox"
          name={name}
          value="on"
          checked={isOn}
          required={required}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          onChange={() => undefined}
          onInvalid={(event) => {
            event.preventDefault();
            setTouchedInvalid(true);
            setShakeKey((prev) => prev + 1);
            buttonRef.current?.focus();
          }}
          className="sr-only"
        />
      ) : null}

      <motion.div
        animate={
          !reducedMotion && hasError && shakeKey > 0
            ? { x: [0, -4, 3.5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={cn(
          "flex items-start justify-between gap-4",
          disabled && "opacity-55",
        )}
      >
        <div className="min-w-0">
          <label
            id={labelId}
            htmlFor={switchId}
            className={cn(
              "block text-[13.5px] leading-snug font-medium tracking-[-0.01em] text-neutral-900",
              disabled ? "cursor-not-allowed" : "cursor-pointer",
            )}
          >
            {label}
            {required ? (
              <span className="ml-0.5 text-red-500" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
          {hint ? (
            <p
              id={hintId}
              className="mt-0.5 text-[12px] leading-snug text-neutral-500"
            >
              {hint}
            </p>
          ) : null}
        </div>

        <button
          ref={mergeRefs(ref, buttonRef)}
          id={switchId}
          type="button"
          role="switch"
          disabled={disabled}
          aria-checked={isOn}
          aria-required={required || undefined}
          aria-invalid={hasError || undefined}
          aria-labelledby={labelId}
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          onPointerDown={(event) => {
            onPointerDown?.(event);
            if (!disabled) setPressed(true);
          }}
          onPointerUp={(event) => {
            onPointerUp?.(event);
            setPressed(false);
          }}
          onPointerLeave={(event) => {
            onPointerLeave?.(event);
            setPressed(false);
          }}
          onPointerCancel={(event) => {
            onPointerCancel?.(event);
            setPressed(false);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setPressed(false);
          }}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) toggle();
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            "relative mt-0.5 inline-flex h-[26px] w-[48px] shrink-0 cursor-pointer items-center rounded-full transition-[background-color,box-shadow] duration-250 outline-none",
            "focus-visible:shadow-[0_0_0_3px_rgba(23,23,23,0.14)] disabled:cursor-not-allowed",
            isOn
              ? hasError
                ? "bg-red-500"
                : "bg-neutral-900"
              : hasError
                ? "bg-red-100 hover:bg-red-200/75"
                : "bg-[#E5E3DD] hover:bg-[#DBD8D0]",
            className,
          )}
          {...props}
        >
          {/* Inline SVG gooey filter for liquid dual-droplet stretching */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute h-0 w-0 overflow-hidden"
          >
            <defs>
              <filter
                id={filterId}
                x="-25%"
                y="-40%"
                width="150%"
                height="180%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={GOOEY_THUMB.blur}
                  result="blur"
                />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values={GOOEY_THUMB.matrix}
                  result="goo"
                />
              </filter>
            </defs>
          </svg>

          {/* Filtered Gooey Liquid Thumb Layer (unclipped by blur kernel, dynamic drop-shadow) */}
          <span
            aria-hidden="true"
            style={{ inset: -GOOEY_THUMB.filterPad }}
            className="pointer-events-none absolute z-10 [filter:drop-shadow(0_2px_4px_rgba(15,23,42,0.2))_drop-shadow(0_1px_1.5px_rgba(15,23,42,0.1))]"
          >
            <span
              className="relative block h-full w-full"
              style={{
                padding: GOOEY_THUMB.filterPad,
                filter: reducedMotion ? undefined : `url(#${filterId})`,
              }}
            >
              <span className="relative block h-full w-full">
                {/* Trailing liquid droplet: anchors slightly on press and lags mid-flight to stretch */}
                {!reducedMotion && (
                  <motion.span
                    initial={false}
                    animate={{ x: baseX }}
                    transition={TRAIL_SPRING}
                    style={{ top: 5.5, left: 5.5, willChange: "transform" }}
                    className="absolute block size-[15px] rounded-full bg-white"
                  />
                )}

                {/* Lead bouncy droplet */}
                <motion.span
                  initial={false}
                  animate={{ x: leadX }}
                  transition={
                    reducedMotion
                      ? { duration: 0.12, ease: "easeOut" }
                      : LEAD_SPRING
                  }
                  style={{ top: 3.5, left: 3.5, willChange: "transform" }}
                  className="absolute block size-[19px] rounded-full bg-white"
                />
              </span>
            </span>
          </span>

          {/* Crisp Unfiltered Checkmark riding centered inside the lead droplet */}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ x: leadX }}
            transition={
              reducedMotion ? { duration: 0.12, ease: "easeOut" } : LEAD_SPRING
            }
            style={{ top: 3.5, left: 3.5, willChange: "transform" }}
            className="pointer-events-none absolute z-20 flex size-[19px] items-center justify-center"
          >
            <svg
              viewBox="0 0 12 12"
              fill="none"
              className={cn(
                "h-2.5 w-2.5 transition-colors duration-200",
                hasError ? "text-red-500" : "text-neutral-900",
              )}
            >
              <motion.path
                d="M2.8 6.2L5 8.4L9.2 3.8"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={{
                  pathLength: isOn ? 1 : 0,
                  opacity: isOn ? 1 : 0,
                }}
                transition={{
                  pathLength: {
                    duration: reducedMotion ? 0 : isOn ? 0.22 : 0.12,
                    delay: reducedMotion ? 0 : isOn ? 0.08 : 0,
                    ease: EASE_OUT,
                  },
                  opacity: { duration: reducedMotion ? 0 : 0.12 },
                }}
              />
            </svg>
          </motion.span>
        </button>
      </motion.div>

      <AnimatePresence initial={false}>
        {hasError ? (
          <motion.p
            key="error"
            id={errorId}
            role="alert"
            initial={
              reducedMotion ? false : { opacity: 0, y: -4, filter: "blur(2px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -3, filter: "blur(2px)" }
            }
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE_OUT }}
            className="mt-1.5 flex items-center gap-1.5 text-[12px] text-red-600"
          >
            <AlertDuotoneIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

SwitchFieldInput.displayName = "SwitchFieldInput";
