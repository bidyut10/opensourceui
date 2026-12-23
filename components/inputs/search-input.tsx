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
  type KeyboardEvent,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const AUTOFILL_CLEAR =
  "[&:-webkit-autofill]:[-webkit-background-clip:text] [&:-webkit-autofill:hover]:[-webkit-background-clip:text] [&:-webkit-autofill:focus]:[-webkit-background-clip:text] [&:-webkit-autofill]:[-webkit-text-fill-color:#171717] [&:-webkit-autofill]:[box-shadow:none] [&:-webkit-autofill]:caret-neutral-900 [&:-webkit-autofill]:[transition:background-color_999999s_ease-in-out_0s]";

function SearchDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="8.25"
        cy="8.25"
        r="5"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M12.1 12.1L15.25 15.25"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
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

export type SearchInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    clearLabel?: string;
    containerClassName?: string;
    onClear?: () => void;
  } & Omit<ComponentPropsWithoutRef<"input">, "size" | "type" | "onChange">
> & {
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(
    {
      className,
      containerClassName,
      id,
      label = "Search",
      hint,
      error = false,
      errorMessage = "Enter a valid search term.",
      clearLabel = "Clear search",
      disabled,
      required,
      minLength,
      value,
      defaultValue = "",
      placeholder = "Search…",
      onChange,
      onClear,
      onFocus,
      onBlur,
      onPaste,
      onKeyDown,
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
    const [internal, setInternal] = useState(String(defaultValue));
    const [focused, setFocused] = useState(false);
    const [touched, setTouched] = useState(false);
    const [pasteKey, setPasteKey] = useState(0);
    const [shakeKey, setShakeKey] = useState(0);

    const current = isControlled ? String(value) : internal;
    const hasValue = current.length > 0;

    const hasError =
      error ||
      Boolean(
        touched &&
        ((required && current.trim().length === 0) ||
          (minLength !== undefined &&
            current.trim().length > 0 &&
            current.trim().length < minLength)),
      );

    const handleChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
        const next = event.target.value;
        if (!isControlled) setInternal(next);
        if (touched) setTouched(false);
        onChange?.(next, event);
      },
      [isControlled, onChange, touched],
    );

    const handleClear = useCallback(() => {
      if (!isControlled) setInternal("");
      setTouched(false);
      onChange?.("", {
        target: { value: "" },
      } as ChangeEvent<HTMLInputElement>);
      onClear?.();
      localRef.current?.focus();
    }, [isControlled, onChange, onClear]);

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
        const trimmed = e.currentTarget.value.trim();
        if (
          (required && trimmed.length === 0) ||
          (minLength !== undefined &&
            trimmed.length > 0 &&
            trimmed.length < minLength)
        ) {
          setTouched(true);
          setShakeKey((prev) => prev + 1);
        }
        onBlur?.(e);
      },
      [minLength, onBlur, required],
    );

    const handlePaste = useCallback(
      (e: ClipboardEvent<HTMLInputElement>) => {
        setPasteKey((prev) => prev + 1);
        onPaste?.(e);
      },
      [onPaste],
    );

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === "Escape" && hasValue) {
          e.preventDefault();
          handleClear();
        }
      },
      [handleClear, hasValue, onKeyDown],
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

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        localRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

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

    return (
      <div
        data-slot="search-input"
        data-error={hasError || undefined}
        className={cn("w-full max-w-sm font-sans", containerClassName)}
      >
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>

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

          <SearchDuotoneIcon
            className={cn(
              "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
              hasError
                ? "text-red-500"
                : focused || hasValue
                  ? "text-neutral-900"
                  : "text-neutral-400",
            )}
          />

          <input
            ref={setRefs}
            id={inputId}
            type="search"
            role="searchbox"
            disabled={disabled}
            required={required}
            minLength={minLength}
            value={current}
            placeholder={placeholder}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : hint ? hintId : undefined}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            onInvalid={handleInvalid}
            className={cn(
              "h-full min-w-0 flex-1 bg-transparent px-2.5 font-sans text-base text-neutral-900 outline-none placeholder:text-neutral-400 md:text-sm",
              "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
              "disabled:cursor-not-allowed disabled:text-neutral-400",
              AUTOFILL_CLEAR,
              className,
            )}
            {...props}
          />

          <div className="mr-2 flex shrink-0 items-center">
            <AnimatePresence initial={false}>
              {hasValue && !disabled ? (
                <motion.button
                  key="clear"
                  type="button"
                  aria-label={clearLabel}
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
                reducedMotion
                  ? false
                  : { opacity: 0, y: -4, filter: "blur(2px)" }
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
  },
);

SearchInput.displayName = "SearchInput";
