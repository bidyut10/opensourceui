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

export type TextareaFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    showCount?: boolean;
    containerClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"textarea">, "onChange">
> & {
  onChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void;
};

export const TextareaFieldInput = forwardRef<
  HTMLTextAreaElement,
  TextareaFieldInputProps
>(function TextareaFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Message",
    hint,
    error = false,
    errorMessage = "Message is too long.",
    showCount = true,
    disabled,
    readOnly,
    required,
    minLength,
    value,
    defaultValue = "",
    maxLength = 500,
    rows = 4,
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
  const countId = `${inputId}-count`;
  const localRef = useRef<HTMLTextAreaElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(() => String(defaultValue));
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [pasteKey, setPasteKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const current = isControlled ? String(value) : internal;
  const length = current.length;
  const safeMaxLength =
    maxLength === undefined
      ? undefined
      : Number.isFinite(maxLength)
        ? Math.max(0, Math.floor(maxLength))
        : 500;

  const progress =
    safeMaxLength && safeMaxLength > 0
      ? Math.min(1, length / safeMaxLength)
      : 0;
  const nearLimit =
    safeMaxLength !== undefined && safeMaxLength > 0 && progress >= 0.85;
  const atLimit =
    safeMaxLength !== undefined && safeMaxLength > 0 && length >= safeMaxLength;

  const internalInvalid = Boolean(
    touched &&
    ((required && current.trim().length === 0) ||
      (minLength !== undefined &&
        current.trim().length > 0 &&
        current.trim().length < minLength) ||
      (safeMaxLength !== undefined && length > safeMaxLength)),
  );
  const hasError = error || internalInvalid;

  useEffect(() => {
    if (isControlled) return;
    const form = localRef.current?.form;
    if (!form) return;
    const handleReset = () => {
      setInternal(String(defaultValue));
      setTouched(false);
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [defaultValue, isControlled]);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      const next = event.target.value;
      if (!isControlled) setInternal(next);
      if (
        touched &&
        (!required || next.trim().length > 0) &&
        (minLength === undefined || next.trim().length >= minLength) &&
        (safeMaxLength === undefined || next.length <= safeMaxLength)
      ) {
        setTouched(false);
      }
      onChange?.(next, event);
    },
    [isControlled, minLength, onChange, required, safeMaxLength, touched],
  );

  const handleFocus = useCallback(
    (event: FocusEvent<HTMLTextAreaElement>) => {
      setFocused(true);
      onFocus?.(event);
    },
    [onFocus],
  );

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLTextAreaElement>) => {
      setFocused(false);
      const next = event.currentTarget.value;
      const invalidNow =
        (required && next.trim().length === 0) ||
        (minLength !== undefined &&
          next.trim().length > 0 &&
          next.trim().length < minLength) ||
        (safeMaxLength !== undefined && next.length > safeMaxLength);
      if (invalidNow) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
      onBlur?.(event);
    },
    [minLength, onBlur, required, safeMaxLength],
  );

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLTextAreaElement>) => {
      setPasteKey((prev) => prev + 1);
      onPaste?.(event);
    },
    [onPaste],
  );

  const handleInvalid = useCallback(
    (event: FormEvent<HTMLTextAreaElement>) => {
      event.preventDefault();
      setTouched(true);
      setShakeKey((prev) => prev + 1);
      onInvalid?.(event);
    },
    [onInvalid],
  );

  const handleClear = useCallback(() => {
    if (!isControlled) setInternal("");
    setTouched(false);
    onChange?.("", {
      target: { value: "" },
    } as ChangeEvent<HTMLTextAreaElement>);
    localRef.current?.focus();
  }, [isControlled, onChange]);

  return (
    <div
      data-slot="textarea-field-input"
      data-error={hasError || undefined}
      className={cn("w-full max-w-sm font-sans", containerClassName)}
    >
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label
          htmlFor={inputId}
          className="text-[13px] font-medium tracking-[-0.01em] text-neutral-800"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-red-500" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>

        <div className="flex items-center gap-2">
          <AnimatePresence initial={false}>
            {length > 0 && !disabled && !readOnly ? (
              <motion.button
                key="clear"
                type="button"
                tabIndex={-1}
                aria-label="Clear message"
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
                className="flex size-5 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:text-neutral-800 focus-visible:outline-none"
              >
                <ClearDuotoneIcon className="h-3.5 w-3.5" />
              </motion.button>
            ) : null}
          </AnimatePresence>

          {showCount && safeMaxLength !== undefined ? (
            <span
              id={countId}
              className={cn(
                "font-mono text-[11px] tabular-nums transition-colors duration-200",
                atLimit || hasError
                  ? "font-medium text-red-600"
                  : nearLimit
                    ? "font-medium text-amber-600"
                    : "text-neutral-400",
              )}
            >
              {length}/{safeMaxLength}
            </span>
          ) : null}
        </div>
      </div>

      <motion.div
        animate={
          !reducedMotion && hasError && shakeKey > 0
            ? { x: [0, -4, 3.5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className={cn(
          "relative overflow-hidden rounded-[14px] transition-[background-color,box-shadow] duration-200",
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
            className="pointer-events-none absolute inset-y-0 left-0 w-24 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
          />
        )}

        <textarea
          ref={mergeRefs(ref, localRef)}
          id={inputId}
          rows={rows}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          minLength={minLength}
          value={current}
          maxLength={safeMaxLength}
          aria-invalid={hasError || undefined}
          aria-describedby={
            [
              hasError ? errorId : null,
              !hasError && hint ? hintId : null,
              showCount && safeMaxLength !== undefined ? countId : null,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPaste={handlePaste}
          onInvalid={handleInvalid}
          className={cn(
            "block min-h-[104px] w-full resize-y bg-transparent px-3.5 py-3 font-sans text-base leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400 md:text-sm",
            "read-only:cursor-default disabled:cursor-not-allowed disabled:text-neutral-400",
            AUTOFILL_CLEAR,
            className,
          )}
          {...props}
        />

        {/* Quiet hairline capacity bar tucked along the bottom edge */}
        {showCount && safeMaxLength !== undefined && safeMaxLength > 0 ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
          >
            <motion.span
              initial={false}
              animate={{ scaleX: progress }}
              transition={{
                duration: reducedMotion ? 0 : 0.22,
                ease: EASE_OUT,
              }}
              className={cn(
                "block h-full w-full origin-left transition-colors duration-200",
                atLimit || hasError
                  ? "bg-red-500"
                  : nearLimit
                    ? "bg-amber-500"
                    : "bg-neutral-900/15",
              )}
            />
          </span>
        ) : null}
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

TextareaFieldInput.displayName = "TextareaFieldInput";
