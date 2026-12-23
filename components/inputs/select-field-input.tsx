"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MutableRefObject,
  type Ref,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const GOOEY = {
  blur: 6,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12",
  filterPad: 44,
  detachGap: 10,
  dropInset: 4,
  rawTriggerRadius: 8,
  visualTriggerRadius: 12,
  rawPanelRadius: 10,
  visualPanelRadius: 14,
} as const;

const SPRINGS = {
  detachOpen: {
    type: "spring" as const,
    stiffness: 300,
    damping: 22,
    mass: 0.88,
  },
  detachClose: {
    type: "spring" as const,
    stiffness: 430,
    damping: 33,
    mass: 0.78,
  },
  hoverPill: {
    type: "spring" as const,
    stiffness: 490,
    damping: 36,
    mass: 0.66,
  },
  contentEnter: { duration: 0.2, delay: 0.05, ease: EASE_OUT },
  contentExit: { duration: 0.1, ease: [0.4, 0, 1, 1] as const },
};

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

function ChevronDownDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="8" cy="8" r="6" fill="currentColor" fillOpacity="0.08" />
      <path
        d="M5.25 6.85L8 9.6L10.75 6.85"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnimatedCheckIcon({
  checked,
  reducedMotion,
  className,
}: {
  checked: boolean;
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <motion.path
        d="M3 7.35L5.65 10L11 4.35"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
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

export type SelectFieldOption = Readonly<{
  value: string;
  label: string;
  disabled?: boolean;
}>;

export type SelectFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    placeholder?: string;
    options?: readonly SelectFieldOption[];
    containerClassName?: string;
    name?: string;
    required?: boolean;
    onValueChange?: (value: string) => void;
  } & Omit<
    ComponentPropsWithoutRef<"button">,
    "size" | "type" | "value" | "defaultValue" | "onChange" | "children"
  >
> & {
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
};

const DEFAULT_OPTIONS: readonly SelectFieldOption[] = [
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
  { value: "ca", label: "Canada" },
  { value: "au", label: "Australia" },
  { value: "de", label: "Germany" },
];

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

function findNextEnabledIndex(
  options: readonly SelectFieldOption[],
  start: number,
  direction: 1 | -1,
): number {
  const count = options.length;
  if (count === 0) return -1;
  for (let step = 1; step <= count; step += 1) {
    const index = (start + direction * step + count) % count;
    if (!options[index]?.disabled) return index;
  }
  return -1;
}

export const SelectFieldInput = forwardRef<
  HTMLButtonElement,
  SelectFieldInputProps
>(function SelectFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Country",
    hint,
    error = false,
    errorMessage = "Please select an option.",
    placeholder = "Select an option",
    options = DEFAULT_OPTIONS,
    disabled,
    required,
    name,
    value,
    defaultValue = "",
    onChange,
    onValueChange,
    onClick,
    onBlur,
    onKeyDown,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const safeId = fieldId.replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `select-goo-${safeId}`;
  const listboxId = `${fieldId}-listbox`;
  const pillLayoutId = `select-pill-${safeId}`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const reducedMotion = Boolean(useReducedMotion());

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(String(defaultValue));
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [touched, setTouched] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const [triggerSize, setTriggerSize] = useState({ width: 320, height: 44 });
  const [panelHeight, setPanelHeight] = useState(196);

  const current = isControlled ? String(value ?? "") : internal;
  const selectedOption = options.find((o) => o.value === current);
  const hasValue = current.length > 0;
  const hasError = error || Boolean(required && touched && !hasValue);

  useLayoutEffect(() => {
    const triggerEl = triggerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl && !panelEl) return;

    const measure = () => {
      if (triggerEl) {
        const w = triggerEl.offsetWidth;
        const h = triggerEl.offsetHeight;
        if (w > 0 && h > 0) {
          setTriggerSize((prev) =>
            prev.width === w && prev.height === h
              ? prev
              : { width: w, height: h },
          );
        }
      }
      if (panelEl) {
        const h = panelEl.offsetHeight;
        if (h > 0) setPanelHeight((prev) => (prev === h ? prev : h));
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (triggerEl) observer.observe(triggerEl);
    if (panelEl) observer.observe(panelEl);
    return () => observer.disconnect();
  }, [options]);

  const emitChange = useCallback(
    (next: string) => {
      if (!isControlled) setInternal(next);
      onValueChange?.(next);
      onChange?.({ target: { value: next } } as ChangeEvent<HTMLSelectElement>);
    },
    [isControlled, onChange, onValueChange],
  );

  const close = useCallback(
    (validate = false) => {
      setOpen(false);
      setHighlighted(-1);
      if (validate && required && !current) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
    },
    [current, required],
  );

  const openList = useCallback(() => {
    if (disabled) return;
    setOpen(true);
    const idx = options.findIndex((o) => o.value === current);
    if (idx >= 0 && !options[idx]?.disabled) {
      setHighlighted(idx);
      return;
    }
    setHighlighted(options.findIndex((o) => !o.disabled));
  }, [current, disabled, options]);

  const selectAt = useCallback(
    (index: number) => {
      const option = options[index];
      if (!option || option.disabled) return;
      emitChange(option.value);
      setTouched(false);
      close(false);
      triggerRef.current?.focus();
    },
    [close, emitChange, options],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(true);
    };
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        close(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [close, open]);

  const handleTriggerKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;

      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        if (!open) return openList();
      }
      if (!open) return;

      if (event.key === "ArrowDown") {
        const next = findNextEnabledIndex(
          options,
          highlighted < 0 ? -1 : highlighted,
          1,
        );
        if (next >= 0) setHighlighted(next);
      } else if (event.key === "ArrowUp") {
        const next = findNextEnabledIndex(
          options,
          highlighted < 0 ? options.length : highlighted,
          -1,
        );
        if (next >= 0) setHighlighted(next);
      } else if (event.key === "Home") {
        event.preventDefault();
        const next = findNextEnabledIndex(options, -1, 1);
        if (next >= 0) setHighlighted(next);
      } else if (event.key === "End") {
        event.preventDefault();
        const next = findNextEnabledIndex(options, options.length, -1);
        if (next >= 0) setHighlighted(next);
      } else if (
        (event.key === "Enter" || event.key === " ") &&
        highlighted >= 0
      ) {
        selectAt(highlighted);
      }
    },
    [disabled, highlighted, onKeyDown, open, openList, options, selectAt],
  );

  const {
    blur,
    matrix,
    filterPad,
    detachGap,
    dropInset,
    rawTriggerRadius,
    visualTriggerRadius,
    rawPanelRadius,
    visualPanelRadius,
  } = GOOEY;

  const openOffset = triggerSize.height + detachGap;
  const dropW = Math.max(24, triggerSize.width - dropInset * 2);
  const dropH = Math.max(20, triggerSize.height - dropInset * 2);
  const dropletTransition = reducedMotion
    ? { duration: 0.14, ease: "easeOut" as const }
    : open
      ? SPRINGS.detachOpen
      : SPRINGS.detachClose;

  const displayLabel = selectedOption?.label ?? placeholder;

  return (
    <div
      ref={rootRef}
      data-slot="select-field-input"
      data-error={hasError || undefined}
      data-open={open || undefined}
      className={cn(
        "relative w-full max-w-sm font-sans select-none",
        open ? "z-30" : "z-10",
        containerClassName,
      )}
    >
      {name || required ? (
        <select
          name={name}
          value={current}
          required={required}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          tabIndex={-1}
          aria-hidden="true"
          onChange={() => undefined}
          onInvalid={(e) => {
            e.preventDefault();
            setTouched(true);
            setShakeKey((prev) => prev + 1);
            triggerRef.current?.focus();
          }}
          className="sr-only"
        >
          <option value="" />
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
      ) : null}

      <label
        htmlFor={fieldId}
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
        className="relative"
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter
              id={filterId}
              x="-15%"
              y="-15%"
              width="130%"
              height="130%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={blur}
                result="blur"
              />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values={matrix}
                result="goo"
              />
            </filter>
          </defs>
        </svg>

        {/* Filtered Borderless Liquid Layer (z-10) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 [filter:drop-shadow(0_16px_34px_rgba(15,23,42,0.085))_drop-shadow(0_3px_8px_rgba(15,23,42,0.045))_drop-shadow(0_1px_2px_rgba(15,23,42,0.03))]"
          style={{
            top: -filterPad,
            left: -filterPad,
            width: triggerSize.width + filterPad * 2,
            height: openOffset + panelHeight + filterPad * 2,
          }}
        >
          <div
            className="relative h-full w-full"
            style={{ filter: reducedMotion ? undefined : `url(#${filterId})` }}
          >
            <div
              className={cn(
                "absolute transition-colors duration-200",
                hasError ? "bg-red-50" : open ? "bg-white" : "bg-[#F5F4F0]",
              )}
              style={{
                top: filterPad,
                left: filterPad,
                width: triggerSize.width,
                height: triggerSize.height,
                borderRadius: reducedMotion
                  ? visualTriggerRadius
                  : rawTriggerRadius,
              }}
            />

            <motion.div
              initial={false}
              animate={
                open
                  ? {
                      x: 0,
                      y: openOffset,
                      width: triggerSize.width,
                      height: panelHeight,
                      borderRadius: reducedMotion
                        ? visualPanelRadius
                        : rawPanelRadius,
                    }
                  : {
                      x: dropInset,
                      y: dropInset,
                      width: dropW,
                      height: dropH,
                      borderRadius: reducedMotion
                        ? Math.max(6, visualTriggerRadius - 2)
                        : Math.max(4, rawTriggerRadius - 2),
                    }
              }
              transition={dropletTransition}
              style={{
                top: filterPad,
                left: filterPad,
                willChange: "transform, width, height",
              }}
              className="absolute bg-white"
            />
          </div>
        </div>

        {/* Crisp Unfiltered Trigger Button (z-20) */}
        <button
          ref={mergeRefs(ref, triggerRef)}
          id={fieldId}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={
            open && highlighted >= 0
              ? `${listboxId}-option-${highlighted}`
              : undefined
          }
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          onClick={(e) => {
            onClick?.(e);
            if (e.defaultPrevented || disabled) return;
            if (open) close(false);
            else openList();
          }}
          onBlur={(e) => {
            onBlur?.(e);
            if (e.defaultPrevented) return;
            window.requestAnimationFrame(() => {
              if (!rootRef.current?.contains(document.activeElement))
                close(true);
            });
          }}
          onKeyDown={handleTriggerKeyDown}
          style={{ borderRadius: visualTriggerRadius }}
          className={cn(
            "relative z-20 flex h-11 w-full cursor-pointer items-center justify-between gap-2.5 bg-transparent px-3.5 text-left font-sans text-base outline-none md:text-sm",
            "disabled:cursor-not-allowed disabled:opacity-55",
            className,
          )}
          {...props}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2.5">
            <GlobeDuotoneIcon
              className={cn(
                "h-4 w-4 shrink-0 transition-colors duration-200",
                hasError
                  ? "text-red-500"
                  : open || hasValue
                    ? "text-neutral-900"
                    : "text-neutral-400",
              )}
            />

            <span className="relative inline-grid min-w-0 flex-1 items-center overflow-hidden">
              <AnimatePresence mode="sync" initial={false}>
                <motion.span
                  key={displayLabel}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 4, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -4, filter: "blur(3px)" }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.2,
                    ease: EASE_OUT,
                  }}
                  className={cn(
                    "col-start-1 row-start-1 truncate",
                    hasValue ? "text-neutral-900" : "text-neutral-400",
                  )}
                >
                  {displayLabel}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>

          <ChevronDownDuotoneIcon
            className={cn(
              "h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open && "rotate-180 text-neutral-700",
            )}
          />
        </button>

        {/* Crisp Unfiltered Listbox Panel — Zero Scrollbar (z-20) */}
        <motion.div
          ref={panelRef}
          aria-hidden={!open}
          initial={false}
          animate={
            open
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: reducedMotion ? 0 : -5 }
          }
          transition={
            open
              ? reducedMotion
                ? { duration: 0.12 }
                : SPRINGS.contentEnter
              : SPRINGS.contentExit
          }
          style={{
            top: openOffset,
            left: 0,
            width: "100%",
            borderRadius: visualPanelRadius,
            pointerEvents: open ? "auto" : "none",
          }}
          className="absolute z-20 overflow-hidden p-1.5"
        >
          <ul
            id={listboxId}
            role="listbox"
            aria-label={label}
            onMouseLeave={() => setHighlighted(-1)}
            className="flex [scrollbar-width:none] flex-col gap-0.5 overflow-hidden [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {options.map((option, index) => {
              const isSelected = option.value === current;
              const isHighlighted = open && index === highlighted;

              return (
                <li
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onMouseEnter={() => {
                    if (!option.disabled) setHighlighted(index);
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectAt(index)}
                  className={cn(
                    "relative flex h-[36px] cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 text-[13.5px] tracking-[-0.01em] transition-colors duration-150",
                    option.disabled && "cursor-not-allowed opacity-35",
                    isSelected
                      ? "font-medium text-neutral-950"
                      : isHighlighted
                        ? "text-neutral-950"
                        : "text-neutral-600",
                  )}
                >
                  {isHighlighted && !option.disabled ? (
                    <motion.span
                      layoutId={pillLayoutId}
                      aria-hidden="true"
                      transition={
                        reducedMotion ? { duration: 0.08 } : SPRINGS.hoverPill
                      }
                      className="pointer-events-none absolute inset-0 rounded-[9px] bg-neutral-900/[0.05]"
                    />
                  ) : null}

                  <span className="relative z-10 truncate">{option.label}</span>

                  <AnimatedCheckIcon
                    checked={isSelected}
                    reducedMotion={reducedMotion}
                    className="relative z-10 h-3.5 w-3.5 shrink-0 text-neutral-900"
                  />
                </li>
              );
            })}
          </ul>
        </motion.div>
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

SelectFieldInput.displayName = "SelectFieldInput";
