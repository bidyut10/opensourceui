"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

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

export type CheckboxFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    containerClassName?: string;
    onCheckedChange?: (
      checked: boolean,
      event: ChangeEvent<HTMLInputElement>,
    ) => void;
  } & Omit<ComponentPropsWithoutRef<"input">, "size" | "type" | "onChange">
>;

export const CheckboxFieldInput = forwardRef<
  HTMLInputElement,
  CheckboxFieldInputProps
>(function CheckboxFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "I agree to the terms and privacy policy",
    hint,
    error = false,
    errorMessage = "You must accept before continuing.",
    disabled,
    required,
    checked,
    defaultChecked = false,
    onCheckedChange,
    onInvalid,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const reducedMotion = Boolean(useReducedMotion());

  const isControlled = checked !== undefined;
  const [internal, setInternal] = useState(defaultChecked);
  const [touchedInvalid, setTouchedInvalid] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const isChecked = isControlled ? checked : internal;
  const hasError = error || (touchedInvalid && !isChecked);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.checked;
      if (!isControlled) setInternal(next);
      if (next) setTouchedInvalid(false);
      onCheckedChange?.(next, event);
    },
    [isControlled, onCheckedChange],
  );

  const handleInvalid = useCallback(
    (event: FormEvent<HTMLInputElement>) => {
      event.preventDefault();
      setTouchedInvalid(true);
      setShakeKey((prev) => prev + 1);
      onInvalid?.(event);
    },
    [onInvalid],
  );

  return (
    <div
      data-slot="checkbox-field-input"
      data-error={hasError || undefined}
      className={cn(
        "w-full max-w-sm font-sans select-none",
        containerClassName,
      )}
    >
      <motion.label
        htmlFor={inputId}
        animate={
          !reducedMotion && hasError && shakeKey > 0
            ? { x: [0, -4, 3.5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={cn(
          "group inline-flex cursor-pointer items-start gap-3",
          disabled && "cursor-not-allowed opacity-55",
        )}
      >
        <span className="relative mt-[2px] flex size-[18px] shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            disabled={disabled}
            required={required}
            checked={isControlled ? isChecked : undefined}
            defaultChecked={isControlled ? undefined : defaultChecked}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : hint ? hintId : undefined}
            onChange={handleChange}
            onInvalid={handleInvalid}
            className={cn(
              "peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed",
              className,
            )}
            {...props}
          />

          {/* Borderless recessed chamber with liquid bottom-up ink fill & SVG tick draw */}
          <span
            aria-hidden="true"
            className={cn(
              "relative flex size-[18px] items-center justify-center overflow-hidden rounded-[6px] transition-colors duration-200",
              hasError ? "bg-red-100" : "bg-[#EAE8E2] group-hover:bg-[#E1DFD8]",
              "peer-focus-visible:shadow-[0_0_0_3px_rgba(23,23,23,0.14)]",
              "peer-disabled:bg-neutral-200/70",
            )}
          >
            <motion.span
              initial={false}
              animate={{
                clipPath: isChecked
                  ? "inset(0% 0% 0% 0% round 6px)"
                  : "inset(100% 0% 0% 0% round 6px)",
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.22,
                ease: EASE_OUT,
              }}
              className={cn(
                "absolute inset-0",
                hasError ? "bg-red-500" : "bg-neutral-900",
              )}
            />

            <svg
              viewBox="0 0 14 14"
              fill="none"
              className="relative z-10 h-3 w-3 text-white"
            >
              <motion.path
                d="M3.1 7.3L5.7 9.9L10.9 4.3"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={{
                  pathLength: isChecked ? 1 : 0,
                  opacity: isChecked ? 1 : 0,
                }}
                transition={{
                  pathLength: {
                    duration: reducedMotion ? 0 : isChecked ? 0.24 : 0.14,
                    delay: reducedMotion ? 0 : isChecked ? 0.06 : 0,
                    ease: EASE_OUT,
                  },
                  opacity: { duration: reducedMotion ? 0 : 0.12 },
                }}
              />
            </svg>
          </span>
        </span>

        <span className="min-w-0">
          <span className="block text-[13.5px] leading-snug text-neutral-800 transition-colors duration-150 group-hover:text-neutral-950">
            {label}
            {required ? (
              <span className="ml-0.5 text-red-500" aria-hidden="true">
                *
              </span>
            ) : null}
          </span>
          {hint ? (
            <span
              id={hintId}
              className="mt-0.5 block text-[12px] text-neutral-500"
            >
              {hint}
            </span>
          ) : null}
        </span>
      </motion.label>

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

CheckboxFieldInput.displayName = "CheckboxFieldInput";
