"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M3.1 5.65L8.25 9.1C8.7 9.4 9.3 9.4 9.75 9.1L14.9 5.65"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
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

export type FloatingLabelFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    containerClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"input">, "size" | "placeholder">
>;

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

export const FloatingLabelFieldInput = forwardRef<
  HTMLInputElement,
  FloatingLabelFieldInputProps
>(function FloatingLabelFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Email address",
    hint,
    error = false,
    errorMessage = "Enter a valid email address.",
    disabled,
    readOnly,
    required,
    type = "email",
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
  const localRef = useRef<HTMLInputElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(() => String(defaultValue));
  const [focused, setFocused] = useState(false);
  const [autofilled, setAutofilled] = useState(false);
  const [touched, setTouched] = useState(false);
  const [pasteKey, setPasteKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const current = isControlled ? String(value ?? "") : internal;
  const floated = focused || current.length > 0 || autofilled;

  const isFormatValid =
    current.trim().length > 0 &&
    (type === "email" ? EMAIL_REGEX.test(current.trim()) : true);

  const internalInvalid = Boolean(
    touched &&
    ((required && current.trim().length === 0) ||
      (type === "email" &&
        current.trim().length > 0 &&
        !EMAIL_REGEX.test(current.trim()))),
  );

  const hasError = error || internalInvalid;
  const showValid = Boolean(!hasError && type === "email" && isFormatValid);

  useEffect(() => {
    if (isControlled) return;
    const frame = requestAnimationFrame(() =>
      setInternal(String(defaultValue)),
    );
    return () => cancelAnimationFrame(frame);
  }, [defaultValue, isControlled]);

  useEffect(() => {
    const node = localRef.current;
    if (!node) return;
    const syncFromDom = () => {
      if (node.value.length > 0) {
        if (!isControlled) setInternal(node.value);
        setAutofilled(true);
      }
    };
    syncFromDom();
    const t1 = window.setTimeout(syncFromDom, 120);
    const t2 = window.setTimeout(syncFromDom, 520);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isControlled]);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      if (!isControlled) setInternal(next);
      setAutofilled(false);
      if (touched && (type !== "email" || EMAIL_REGEX.test(next.trim()))) {
        setTouched(false);
      }
      onChange?.(event);
    },
    [isControlled, onChange, touched, type],
  );

  const handleFocus = useCallback(
    (event: FocusEvent<HTMLInputElement>) => {
      setFocused(true);
      onFocus?.(event);
    },
    [onFocus],
  );

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLInputElement>) => {
      setFocused(false);
      const next = event.currentTarget.value;
      if (!isControlled) setInternal(next);
      if (next.length > 0) setAutofilled(true);
      const invalidNow =
        (required && next.trim().length === 0) ||
        (type === "email" &&
          next.trim().length > 0 &&
          !EMAIL_REGEX.test(next.trim()));
      if (invalidNow) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
      onBlur?.(event);
    },
    [isControlled, onBlur, required, type],
  );

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      setPasteKey((prev) => prev + 1);
      onPaste?.(event);
    },
    [onPaste],
  );

  const handleInvalid = useCallback(
    (event: FormEvent<HTMLInputElement>) => {
      event.preventDefault();
      setTouched(true);
      setShakeKey((prev) => prev + 1);
      onInvalid?.(event);
    },
    [onInvalid],
  );

  const handleClear = useCallback(() => {
    if (!isControlled) setInternal("");
    setAutofilled(false);
    setTouched(false);
    onChange?.({ target: { value: "" } } as ChangeEvent<HTMLInputElement>);
    localRef.current?.focus();
  }, [isControlled, onChange]);

  const showEmailIcon = type === "email";

  return (
    <div
      data-slot="floating-label-field-input"
      data-error={hasError || undefined}
      data-floated={floated || undefined}
      className={cn("w-full max-w-sm font-sans", containerClassName)}
    >
      <motion.div
        animate={
          !reducedMotion && hasError && shakeKey > 0
            ? { x: [0, -4, 3.5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={cn(
          "relative flex h-[54px] items-center overflow-hidden rounded-[14px] transition-[background-color,box-shadow] duration-200",
          hasError
            ? "bg-red-50/90 shadow-[0_6px_20px_-10px_rgba(239,68,68,0.18)]"
            : focused
              ? "bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.14),0_2px_8px_-2px_rgba(15,23,42,0.06)]"
              : "bg-[#F4F3EF] hover:bg-[#EEECE6]",
          (disabled || readOnly) && "bg-neutral-100/75 opacity-65",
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

        {showEmailIcon ? (
          <MailDuotoneIcon
            className={cn(
              "pointer-events-none ml-3.5 h-[17px] w-[17px] shrink-0 transition-colors duration-200",
              hasError
                ? "text-red-500"
                : focused
                  ? "text-neutral-900"
                  : "text-neutral-400",
            )}
          />
        ) : null}

        <div className="relative flex h-full min-w-0 flex-1 items-center">
          <input
            ref={mergeRefs(ref, localRef)}
            id={inputId}
            type={type}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            value={current}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : hint ? hintId : undefined}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onPaste={handlePaste}
            onInvalid={handleInvalid}
            className={cn(
              "h-full w-full bg-transparent pt-4 pb-1 font-sans text-base text-neutral-900 outline-none md:text-sm",
              showEmailIcon ? "pr-2 pl-2.5" : "pr-2 pl-3.5",
              "read-only:cursor-default disabled:cursor-not-allowed disabled:text-neutral-400",
              AUTOFILL_CLEAR,
              className,
            )}
            {...props}
          />

          <motion.label
            htmlFor={inputId}
            initial={false}
            animate={
              floated
                ? { y: -11, fontSize: "11px" }
                : { y: 0, fontSize: "13.5px" }
            }
            transition={{ duration: reducedMotion ? 0 : 0.2, ease: EASE_OUT }}
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 truncate leading-none tracking-[-0.01em] transition-colors duration-200",
              showEmailIcon
                ? "left-2.5 max-w-[calc(100%-0.75rem)]"
                : "left-3.5 max-w-[calc(100%-1rem)]",
              floated ? "font-medium" : "font-normal",
              hasError
                ? "text-red-500"
                : floated && focused
                  ? "text-neutral-900"
                  : floated
                    ? "text-neutral-500"
                    : "text-neutral-400",
              disabled && "text-neutral-400",
            )}
          >
            {label}
            {required ? (
              <span className="ml-0.5 text-red-500" aria-hidden="true">
                *
              </span>
            ) : null}
          </motion.label>
        </div>

        <div className="mr-2.5 flex shrink-0 items-center gap-1">
          <AnimatePresence mode="wait" initial={false}>
            {showValid ? (
              <motion.span
                key="valid"
                initial={
                  reducedMotion ? false : { opacity: 0, filter: "blur(2px)" }
                }
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-center text-emerald-600"
              >
                <ValidCheckDuotoneIcon
                  reducedMotion={reducedMotion}
                  className="h-4 w-4"
                />
              </motion.span>
            ) : hasError ? (
              <motion.span
                key="err-icon"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex items-center justify-center text-red-500"
              >
                <AlertDuotoneIcon className="h-4 w-4" />
              </motion.span>
            ) : null}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {current.length > 0 && !disabled && !readOnly ? (
              <motion.button
                key="clear"
                type="button"
                tabIndex={-1}
                aria-label="Clear field"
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

FloatingLabelFieldInput.displayName = "FloatingLabelFieldInput";
