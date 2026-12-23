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
  type ReactNode,
  type Ref,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const AUTOFILL_CLEAR =
  "[&:-webkit-autofill]:[-webkit-background-clip:text] [&:-webkit-autofill:hover]:[-webkit-background-clip:text] [&:-webkit-autofill:focus]:[-webkit-background-clip:text] [&:-webkit-autofill]:[-webkit-text-fill-color:#171717] [&:-webkit-autofill]:[box-shadow:none] [&:-webkit-autofill]:caret-neutral-900 [&:-webkit-autofill]:[transition:background-color_999999s_ease-in-out_0s]";

const DOMAIN_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+(?:\/[^\s]*)?$/;

function GlobeDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="9"
        cy="9"
        r="6.25"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <ellipse
        cx="9"
        cy="9"
        rx="2.8"
        ry="6.25"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M3.15 9H14.85"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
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

export type InputGroupFieldProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    prefix?: ReactNode;
    suffix?: ReactNode;
    containerClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"input">, "size">
>;

export const InputGroupField = forwardRef<
  HTMLInputElement,
  InputGroupFieldProps
>(function InputGroupField(
  {
    className,
    containerClassName,
    id,
    label = "Website",
    hint = "Include the path after your domain.",
    error = false,
    errorMessage = "Enter a valid URL.",
    prefix = "https://",
    suffix,
    disabled,
    required,
    type = "text",
    placeholder = "yoursite.com",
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
  const [touched, setTouched] = useState(false);
  const [pasteKey, setPasteKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const current = isControlled ? String(value ?? "") : internal;
  const isUrlGroup =
    typeof prefix === "string" && /^https?:\/\//i.test(prefix.trim());
  const isValidDomain =
    isUrlGroup &&
    current.trim().length > 0 &&
    DOMAIN_REGEX.test(current.trim());

  const internalInvalid = Boolean(
    touched &&
    ((required && current.trim().length === 0) ||
      (isUrlGroup &&
        current.trim().length > 0 &&
        !DOMAIN_REGEX.test(current.trim()))),
  );
  const hasError = error || internalInvalid;

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      if (!isControlled) setInternal(next);
      if (touched && (!isUrlGroup || DOMAIN_REGEX.test(next.trim())))
        setTouched(false);
      onChange?.(event);
    },
    [isControlled, isUrlGroup, onChange, touched],
  );

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      setPasteKey((prev) => prev + 1);
      if (isUrlGroup) {
        const raw = event.clipboardData.getData("text").trim();
        if (/^https?:\/\//i.test(raw)) {
          event.preventDefault();
          const cleaned = raw.replace(/^https?:\/\//i, "");
          if (!isControlled) setInternal(cleaned);
          onChange?.({
            target: { value: cleaned },
          } as ChangeEvent<HTMLInputElement>);
          if (DOMAIN_REGEX.test(cleaned)) setTouched(false);
          onPaste?.(event);
          return;
        }
      }
      onPaste?.(event);
    },
    [isControlled, isUrlGroup, onChange, onPaste],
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
      const next = e.currentTarget.value.trim();
      const invalidNow =
        (required && next.length === 0) ||
        (isUrlGroup && next.length > 0 && !DOMAIN_REGEX.test(next));
      if (invalidNow) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
      onBlur?.(e);
    },
    [isUrlGroup, onBlur, required],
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
    onChange?.({ target: { value: "" } } as ChangeEvent<HTMLInputElement>);
    localRef.current?.focus();
  }, [isControlled, onChange]);

  return (
    <div
      data-slot="input-group-field"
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

        {prefix ? (
          <span
            aria-hidden="true"
            className={cn(
              "flex shrink-0 items-center gap-1.5 bg-black/[0.04] px-3 font-mono text-[12.5px] text-neutral-500 transition-colors duration-200",
              focused && "bg-[#F4F3EF] text-neutral-800",
              disabled && "text-neutral-400",
            )}
          >
            {isUrlGroup ? (
              <GlobeDuotoneIcon
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-colors duration-200",
                  hasError
                    ? "text-red-500"
                    : focused
                      ? "text-neutral-900"
                      : "text-neutral-400",
                )}
              />
            ) : null}
            <span>{prefix}</span>
          </span>
        ) : null}

        <input
          ref={mergeRefs(ref, localRef)}
          id={inputId}
          type={type}
          disabled={disabled}
          required={required}
          value={current}
          placeholder={placeholder}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onPaste={handlePaste}
          onInvalid={handleInvalid}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent px-3 font-sans text-base text-neutral-900 outline-none placeholder:text-neutral-400 md:text-sm",
            "disabled:cursor-not-allowed disabled:text-neutral-400",
            AUTOFILL_CLEAR,
            className,
          )}
          {...props}
        />

        <div className="mr-2 flex shrink-0 items-center gap-1">
          <AnimatePresence mode="wait" initial={false}>
            {isValidDomain && !hasError ? (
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
            {current.length > 0 && !disabled ? (
              <motion.button
                key="clear"
                type="button"
                tabIndex={-1}
                aria-label="Clear input"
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

        {suffix ? (
          <span
            aria-hidden="true"
            className={cn(
              "flex shrink-0 items-center bg-black/[0.04] px-3 text-[12.5px] text-neutral-500",
              disabled && "text-neutral-400",
            )}
          >
            {suffix}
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

InputGroupField.displayName = "InputGroupField";
