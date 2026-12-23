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

export type TextFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    containerClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"input">, "size">
>;

export const TextFieldInput = forwardRef<HTMLInputElement, TextFieldInputProps>(
  function TextFieldInput(
    {
      className,
      containerClassName,
      id,
      label = "Label",
      hint,
      error = false,
      errorMessage = "This field is required.",
      disabled,
      readOnly,
      required,
      minLength,
      pattern,
      type = "text",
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
    const [internal, setInternal] = useState(() => String(defaultValue ?? ""));
    const [focused, setFocused] = useState(false);
    const [touched, setTouched] = useState(false);
    const [nativeValid, setNativeValid] = useState(false);
    const [pasteKey, setPasteKey] = useState(0);
    const [shakeKey, setShakeKey] = useState(0);

    const current = isControlled ? String(value ?? "") : internal;
    const hasValue = current.length > 0;
    const hasValidationRule = Boolean(
      required || minLength !== undefined || pattern || type !== "text",
    );

    const syncValidity = useCallback((node: HTMLInputElement | null) => {
      if (!node) return false;
      const ok = node.checkValidity();
      setNativeValid(ok);
      return ok;
    }, []);

    useEffect(() => {
      if (isControlled) return;
      const form = localRef.current?.form;
      if (!form) return;
      const handleReset = () => {
        setInternal(String(defaultValue ?? ""));
        setTouched(false);
        setNativeValid(false);
      };
      form.addEventListener("reset", handleReset);
      return () => form.removeEventListener("reset", handleReset);
    }, [defaultValue, isControlled]);

    const internalInvalid = Boolean(
      touched &&
      ((required && current.trim().length === 0) || (hasValue && !nativeValid)),
    );
    const hasError = error || internalInvalid;
    const showValid = Boolean(
      !hasError && hasValue && hasValidationRule && nativeValid,
    );

    const handleChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
        const next = event.target.value;
        if (!isControlled) setInternal(next);
        const ok = syncValidity(event.currentTarget);
        if (touched && ok && (!required || next.trim().length > 0)) {
          setTouched(false);
        }
        onChange?.(event);
      },
      [isControlled, onChange, required, syncValidity, touched],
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
        const ok = syncValidity(event.currentTarget);
        const next = event.currentTarget.value;
        const invalidNow =
          (required && next.trim().length === 0) || (next.length > 0 && !ok);
        if (invalidNow) {
          setTouched(true);
          setShakeKey((prev) => prev + 1);
        }
        onBlur?.(event);
      },
      [onBlur, required, syncValidity],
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
        setNativeValid(false);
        setShakeKey((prev) => prev + 1);
        onInvalid?.(event);
      },
      [onInvalid],
    );

    const handleClear = useCallback(() => {
      if (!isControlled) setInternal("");
      setTouched(false);
      setNativeValid(false);
      onChange?.({
        target: { value: "", name: props.name ?? "" },
        currentTarget: { value: "", name: props.name ?? "" },
      } as ChangeEvent<HTMLInputElement>);
      localRef.current?.focus();
    }, [isControlled, onChange, props.name]);

    return (
      <div
        data-slot="text-field-input"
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
            "relative flex h-11 items-center overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-200",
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

          <input
            ref={mergeRefs(ref, localRef)}
            id={inputId}
            type={type}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            minLength={minLength}
            pattern={pattern}
            value={current}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : hint ? hintId : undefined}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onPaste={handlePaste}
            onInvalid={handleInvalid}
            className={cn(
              "h-full min-w-0 flex-1 bg-transparent px-3.5 font-sans text-base text-neutral-900 outline-none placeholder:text-neutral-400 md:text-sm",
              "read-only:cursor-default disabled:cursor-not-allowed disabled:text-neutral-400",
              AUTOFILL_CLEAR,
              className,
            )}
            {...props}
          />

          <div className="mr-2 flex shrink-0 items-center gap-1">
            <AnimatePresence mode="wait" initial={false}>
              {showValid ? (
                <motion.span
                  key="valid"
                  initial={
                    reducedMotion ? false : { opacity: 0, filter: "blur(2px)" }
                  }
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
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
              {hasValue && !disabled && !readOnly ? (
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

TextFieldInput.displayName = "TextFieldInput";
