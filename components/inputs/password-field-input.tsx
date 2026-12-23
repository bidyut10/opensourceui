"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type FormEvent,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const AUTOFILL_CLEAR =
  "[&:-webkit-autofill]:[-webkit-background-clip:text] [&:-webkit-autofill:hover]:[-webkit-background-clip:text] [&:-webkit-autofill:focus]:[-webkit-background-clip:text] [&:-webkit-autofill]:[-webkit-text-fill-color:#171717] [&:-webkit-autofill]:[box-shadow:none] [&:-webkit-autofill]:caret-neutral-900 [&:-webkit-autofill]:[transition:background-color_999999s_ease-in-out_0s]";

function LockDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="3.5"
        y="7.75"
        width="11"
        height="7.5"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M6 7.75V5.75C6 4.09 7.34 2.75 9 2.75C10.66 2.75 12 4.09 12 5.75V7.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="9" cy="11.5" r="1" fill="currentColor" />
    </svg>
  );
}

function EyeAnimatedDuotoneIcon({
  visible,
  reducedMotion,
  className,
}: {
  visible: boolean;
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
      <path
        d="M2.5 10C4.25 6.6 6.95 4.85 10 4.85C13.05 4.85 15.75 6.6 17.5 10C15.75 13.4 13.05 15.15 10 15.15C6.95 15.15 4.25 13.4 2.5 10Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="10"
        r="2.25"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <motion.path
        d="M3.75 3.75L16.25 16.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={false}
        animate={{ pathLength: visible ? 0 : 1, opacity: visible ? 0 : 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.22, ease: EASE_OUT }}
      />
    </svg>
  );
}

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

function evaluateStrength(password: string) {
  const hasLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  return { score: [hasLength, hasNumber, hasSymbol].filter(Boolean).length };
}

export type PasswordFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    showLabel?: string;
    hideLabel?: string;
    containerClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"input">, "size" | "type">
>;

export const PasswordFieldInput = forwardRef<
  HTMLInputElement,
  PasswordFieldInputProps
>(function PasswordFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Password",
    hint = "Use at least 8 characters with a number and symbol.",
    error = false,
    errorMessage = "Password does not meet requirements.",
    showLabel = "Show password",
    hideLabel = "Hide password",
    disabled,
    required,
    autoComplete = "current-password",
    value,
    defaultValue = "",
    onChange,
    onFocus,
    onBlur,
    onPaste,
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

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(() => String(defaultValue));
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [pasteKey, setPasteKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const current = isControlled ? String(value ?? "") : internal;
  const strength = evaluateStrength(current);

  const hasError =
    error ||
    Boolean(
      touched &&
      ((required && current.length === 0) ||
        (current.length > 0 && strength.score < 3)),
    );

  const toggleVisibility = useCallback(() => setVisible((prev) => !prev), []);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      if (!isControlled) setInternal(next);
      if (touched && evaluateStrength(next).score === 3) setTouched(false);
      onChange?.(event);
    },
    [isControlled, onChange, touched],
  );

  const handleFocus = useCallback(
    (e: FocusEvent<HTMLInputElement>) => {
      setFocused(true);
      onFocus?.(e);
    },
    [onFocus],
  );

  const handleBlur = useCallback(
    (e: FocusEvent<HTMLInputElement>) => {
      setFocused(false);
      const next = e.currentTarget.value;
      if (
        (required && next.length === 0) ||
        (next.length > 0 && evaluateStrength(next).score < 3)
      ) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
      onBlur?.(e);
    },
    [onBlur, required],
  );

  const handlePaste = useCallback(
    (e: ClipboardEvent<HTMLInputElement>) => {
      setPasteKey((prev) => prev + 1);
      onPaste?.(e);
    },
    [onPaste],
  );

  const handleInvalid = useCallback(
    (e: FormEvent<HTMLInputElement>) => {
      e.preventDefault();
      setTouched(true);
      setShakeKey((prev) => prev + 1);
      onInvalid?.(e);
    },
    [onInvalid],
  );

  const strengthLabel =
    strength.score === 3 ? "Strong" : strength.score === 2 ? "Fair" : "Weak";
  const segmentColor =
    strength.score === 3
      ? "bg-emerald-500"
      : strength.score === 2
        ? "bg-amber-400"
        : "bg-red-500";

  return (
    <div
      data-slot="password-field-input"
      data-error={hasError || undefined}
      className={cn("w-full max-w-sm font-sans", containerClassName)}
    >
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-red-500" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>

        <AnimatePresence mode="sync" initial={false}>
          {current.length > 0 ? (
            <motion.span
              key={strengthLabel}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: 3, filter: "blur(2px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className={cn(
                "text-[11px] font-medium",
                strength.score === 3
                  ? "text-emerald-600"
                  : strength.score === 2
                    ? "text-amber-600"
                    : "text-red-500",
              )}
            >
              {strengthLabel}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>

      <motion.div
        animate={
          !reducedMotion && hasError && shakeKey > 0
            ? { x: [0, -4, 3.5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={cn(
          "relative flex h-11 items-center overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-200",
          hasError
            ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
            : focused
              ? "bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)]"
              : "bg-[#F4F3EF] hover:bg-[#EEECE6]",
          disabled && "bg-neutral-100/75 opacity-60",
        )}
      >
        {!reducedMotion && pasteKey > 0 && (
          <motion.span
            key={pasteKey}
            aria-hidden="true"
            initial={{ x: "-120%", opacity: 0 }}
            animate={{ x: "220%", opacity: [0, 0.7, 0] }}
            transition={{ duration: 0.44, ease: EASE_OUT }}
            className="pointer-events-none absolute inset-y-0 left-0 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
          />
        )}

        <LockDuotoneIcon
          className={cn(
            "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
            hasError
              ? "text-red-500"
              : focused
                ? "text-neutral-900"
                : "text-neutral-400",
          )}
        />

        <input
          ref={ref}
          id={inputId}
          type={visible ? "text" : "password"}
          disabled={disabled}
          required={required}
          value={current}
          autoComplete={autoComplete}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPaste={handlePaste}
          onInvalid={handleInvalid}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent px-2.5 font-sans text-base text-neutral-900 outline-none placeholder:text-neutral-400 md:text-sm",
            "disabled:cursor-not-allowed disabled:text-neutral-400",
            AUTOFILL_CLEAR,
            className,
          )}
          {...props}
        />

        <button
          type="button"
          disabled={disabled}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          onClick={toggleVisibility}
          className="mr-2 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <EyeAnimatedDuotoneIcon
            visible={visible}
            reducedMotion={reducedMotion}
            className="h-[18px] w-[18px]"
          />
        </button>
      </motion.div>

      <AnimatePresence initial={false}>
        {current.length > 0 ? (
          <motion.div
            key="meter"
            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="mt-2 flex gap-1.5">
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-neutral-100"
                >
                  <motion.span
                    initial={false}
                    animate={{ scaleX: strength.score >= step ? 1 : 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.26,
                      ease: EASE_OUT,
                    }}
                    className={cn(
                      "absolute inset-0 origin-left rounded-full transition-colors duration-200",
                      segmentColor,
                    )}
                  />
                </span>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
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
        ) : hint ? (
          <motion.p
            key="hint"
            id={hintId}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="mt-1.5 text-[12px] text-neutral-500"
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

PasswordFieldInput.displayName = "PasswordFieldInput";
