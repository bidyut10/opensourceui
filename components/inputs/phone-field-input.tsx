"use client";

import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type FormEvent,
  type MutableRefObject,
  type Ref,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const AUTOFILL_CLEAR =
  "[&:-webkit-autofill]:[-webkit-background-clip:text] [&:-webkit-autofill:hover]:[-webkit-background-clip:text] [&:-webkit-autofill:focus]:[-webkit-background-clip:text] [&:-webkit-autofill]:[-webkit-text-fill-color:#171717] [&:-webkit-autofill]:[box-shadow:none] [&:-webkit-autofill]:caret-neutral-900 [&:-webkit-autofill]:[transition:background-color_999999s_ease-in-out_0s]";

function PhoneDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.85 3.15H6.9C7.33 3.15 7.7 3.45 7.79 3.86L8.3 6.18C8.38 6.55 8.22 6.93 7.9 7.13L6.7 7.88C7.5 9.5 8.5 10.5 10.12 11.3L10.87 10.1C11.07 9.78 11.45 9.62 11.82 9.7L14.14 10.21C14.55 10.3 14.85 10.67 14.85 11.1V13.15C14.85 14.1 14.04 14.84 13.1 14.74C7.68 14.17 3.83 10.32 3.26 4.9C3.16 3.96 3.9 3.15 4.85 3.15Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ValidCheckDuotoneIcon({
  reducedMotion,
  className,
}: {
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle cx="8" cy="8" r="6.25" fill="currentColor" fillOpacity="0.14" />
      <motion.path
        d="M5.25 8.15L7.1 10L10.85 6.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.26, ease: EASE_OUT }}
      />
    </svg>
  );
}

function ClearDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="8" cy="8" r="6" fill="currentColor" fillOpacity="0.1" />
      <path
        d="M5.85 5.85L10.15 10.15M10.15 5.85L5.85 10.15"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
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

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

export type PhoneFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    dialCode?: string;
    containerClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"input">, "size" | "type" | "onChange">
> & {
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
};

function formatPhoneDisplay(raw: string, dialCode: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 15);
  if (dialCode.replace(/\s/g, "") !== "+1") return digits;
  const trimmed = digits.slice(0, 10);
  if (trimmed.length <= 3) return trimmed;
  if (trimmed.length <= 6)
    return `(${trimmed.slice(0, 3)}) ${trimmed.slice(3)}`;
  return `(${trimmed.slice(0, 3)}) ${trimmed.slice(3, 6)}-${trimmed.slice(6)}`;
}

function digitsOnly(raw: string, dialCode: string): string {
  const cleaned = raw.replace(/\D/g, "");
  const codeDigits = dialCode.replace(/\D/g, "");
  if (codeDigits === "1" && cleaned.length === 11 && cleaned.startsWith("1")) {
    return cleaned.slice(1, 11);
  }
  return cleaned.slice(0, codeDigits === "1" ? 10 : 15);
}

function isPhoneValid(digits: string, dialCode: string): boolean {
  if (dialCode.replace(/\s/g, "") === "+1") return digits.length === 10;
  return digits.length >= 7 && digits.length <= 15;
}

export const PhoneFieldInput = forwardRef<
  HTMLInputElement,
  PhoneFieldInputProps
>(function PhoneFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Phone number",
    hint = "We will send a verification code by SMS.",
    error = false,
    errorMessage = "Enter a valid phone number.",
    dialCode = "+1",
    disabled,
    required,
    value,
    defaultValue = "",
    autoComplete = "tel-national",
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
  const localRef = useRef<HTMLInputElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(() =>
    digitsOnly(String(defaultValue), dialCode),
  );
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [pasteKey, setPasteKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const rawDigits = isControlled
    ? digitsOnly(String(value ?? ""), dialCode)
    : internal;
  const display = formatPhoneDisplay(rawDigits, dialCode);
  const isValid = isPhoneValid(rawDigits, dialCode);

  const hasError =
    error ||
    Boolean(
      touched &&
      ((required && rawDigits.length === 0) ||
        (rawDigits.length > 0 && !isValid)),
    );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextRaw = digitsOnly(event.target.value, dialCode);
      if (!isControlled) setInternal(nextRaw);
      if (touched && isPhoneValid(nextRaw, dialCode)) setTouched(false);
      onChange?.(nextRaw, event);
    },
    [dialCode, isControlled, onChange, touched],
  );

  const handlePaste = useCallback(
    (e: ClipboardEvent<HTMLInputElement>) => {
      setPasteKey((prev) => prev + 1);
      onPaste?.(e);
    },
    [onPaste],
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
      if (
        (required && rawDigits.length === 0) ||
        (rawDigits.length > 0 && !isValid)
      ) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
      onBlur?.(e);
    },
    [isValid, onBlur, rawDigits.length, required],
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

  const handleClear = useCallback(() => {
    if (!isControlled) setInternal("");
    setTouched(false);
    onChange?.("", { target: { value: "" } } as ChangeEvent<HTMLInputElement>);
    localRef.current?.focus();
  }, [isControlled, onChange]);

  return (
    <div
      data-slot="phone-field-input"
      data-error={hasError || undefined}
      className={cn("w-full max-w-sm font-sans", containerClassName)}
    >
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
      >
        {label}
        {required ? (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      <motion.div
        animate={
          !reducedMotion && hasError && shakeKey > 0
            ? { x: [0, -4, 3.5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={cn(
          "relative flex h-11 overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-200",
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
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
          />
        )}

        <span
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center gap-1.5 bg-black/[0.04] px-3 font-mono text-[12.5px] text-neutral-600 transition-colors duration-200",
            focused && "bg-[#F4F3EF] text-neutral-900",
            disabled && "text-neutral-400",
          )}
        >
          <PhoneDuotoneIcon
            className={cn(
              "h-3.5 w-3.5 shrink-0 transition-colors duration-200",
              hasError
                ? "text-red-500"
                : focused
                  ? "text-neutral-900"
                  : "text-neutral-400",
            )}
          />
          <span>{dialCode}</span>
        </span>

        <input
          ref={mergeRefs(ref, localRef)}
          id={inputId}
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          value={display}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          placeholder="(555) 000-0000"
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPaste={handlePaste}
          onInvalid={handleInvalid}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent px-3 font-sans text-base text-neutral-900 tabular-nums outline-none placeholder:text-neutral-400 md:text-sm",
            "disabled:cursor-not-allowed disabled:text-neutral-400",
            AUTOFILL_CLEAR,
            className,
          )}
          {...props}
        />

        <div className="mr-2 flex shrink-0 items-center gap-1">
          <AnimatePresence mode="wait" initial={false}>
            {isValid && !hasError ? (
              <motion.span
                key="valid"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex items-center justify-center text-emerald-600"
              >
                <ValidCheckDuotoneIcon
                  reducedMotion={reducedMotion}
                  className="h-4 w-4"
                />
              </motion.span>
            ) : null}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {rawDigits.length > 0 && !disabled ? (
              <motion.button
                key="clear"
                type="button"
                tabIndex={-1}
                aria-label="Clear phone number"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
                initial={
                  reducedMotion ? false : { opacity: 0, filter: "blur(2px)" }
                }
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, filter: "blur(2px)" }
                }
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="flex size-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:text-neutral-800 focus-visible:outline-none"
              >
                <ClearDuotoneIcon className="h-4 w-4" />
              </motion.button>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>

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

PhoneFieldInput.displayName = "PhoneFieldInput";
