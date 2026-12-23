"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MutableRefObject,
  type Ref,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const AUTOFILL_CLEAR =
  "[&:-webkit-autofill]:[-webkit-background-clip:text] [&:-webkit-autofill:hover]:[-webkit-background-clip:text] [&:-webkit-autofill:focus]:[-webkit-background-clip:text] [&:-webkit-autofill]:[-webkit-text-fill-color:#171717] [&:-webkit-autofill]:[box-shadow:none] [&:-webkit-autofill]:caret-neutral-900 [&:-webkit-autofill]:[transition:background-color_999999s_ease-in-out_0s]";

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

export type ComboboxFieldOption = Readonly<{
  value: string;
  label: string;
  disabled?: boolean;
}>;

export type ComboboxFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    placeholder?: string;
    emptyMessage?: string;
    options?: readonly ComboboxFieldOption[];
    containerClassName?: string;
    name?: string;
    onValueChange?: (value: string) => void;
  } & Omit<
    ComponentPropsWithoutRef<"input">,
    "size" | "type" | "value" | "defaultValue" | "onChange" | "role"
  >
> & {
  value?: string;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

const DEFAULT_OPTIONS: readonly ComboboxFieldOption[] = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "angular", label: "Angular" },
  { value: "solid", label: "Solid" },
  { value: "next", label: "Next.js" },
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
  options: readonly ComboboxFieldOption[],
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

export const ComboboxFieldInput = forwardRef<
  HTMLInputElement,
  ComboboxFieldInputProps
>(function ComboboxFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Framework",
    hint,
    error = false,
    errorMessage = "Select a valid option.",
    placeholder = "Search frameworks…",
    emptyMessage = "No results found.",
    options = DEFAULT_OPTIONS,
    disabled,
    required,
    name,
    value,
    defaultValue = "",
    onChange,
    onValueChange,
    onFocus,
    onBlur,
    onPaste,
    onKeyDown,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const safeId = fieldId.replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `combo-goo-${safeId}`;
  const listboxId = `${fieldId}-listbox`;
  const pillLayoutId = `combo-pill-${safeId}`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const reducedMotion = Boolean(useReducedMotion());

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerWrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const blurTimerRef = useRef<number | null>(null);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(String(defaultValue));
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [touched, setTouched] = useState(false);
  const [pasteKey, setPasteKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const [triggerSize, setTriggerSize] = useState({ width: 320, height: 44 });
  const [panelHeight, setPanelHeight] = useState(232);

  const currentValue = isControlled ? String(value ?? "") : internalValue;
  const selectedOption = options.find((o) => o.value === currentValue);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((o) => o.label.toLowerCase().includes(normalized));
  }, [options, query]);

  const displayValue = open ? query : (selectedOption?.label ?? query);
  const hasError = error || Boolean(required && touched && !currentValue);

  useLayoutEffect(() => {
    const triggerEl = triggerWrapRef.current;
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
  }, [filtered.length]);

  const emitChange = useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
      onChange?.({ target: { value: next } } as ChangeEvent<HTMLInputElement>);
    },
    [isControlled, onChange, onValueChange],
  );

  const close = useCallback(
    (validate = false) => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
      setOpen(false);
      setHighlighted(-1);
      setQuery(selectedOption?.label ?? "");
      if (validate && required && !currentValue) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
    },
    [currentValue, required, selectedOption?.label],
  );

  const openList = useCallback(() => {
    if (disabled) return;
    setOpen(true);
    setQuery("");
    const idx = options.findIndex((o) => o.value === currentValue);
    if (idx >= 0 && !options[idx]?.disabled) {
      setHighlighted(idx);
      return;
    }
    setHighlighted(options.findIndex((o) => !o.disabled));
  }, [currentValue, disabled, options]);

  const selectOption = useCallback(
    (option: ComboboxFieldOption) => {
      if (option.disabled) return;
      emitChange(option.value);
      setQuery(option.label);
      setTouched(false);
      setOpen(false);
      setHighlighted(-1);
    },
    [emitChange],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(true);
    };
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        close(false);
        inputRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [close, open]);

  useEffect(() => {
    inputRef.current?.setCustomValidity(
      required && !currentValue ? errorMessage : "",
    );
  }, [currentValue, errorMessage, required]);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current !== null)
        window.clearTimeout(blurTimerRef.current);
    };
  }, []);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextQuery = event.target.value;
      setQuery(nextQuery);
      setOpen(true);
      const normalized = nextQuery.trim().toLowerCase();
      const nextList = normalized
        ? options.filter((o) => o.label.toLowerCase().includes(normalized))
        : options;
      setHighlighted(nextList.findIndex((o) => !o.disabled));
      if (!nextQuery.trim()) emitChange("");
    },
    [emitChange, options],
  );

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      setPasteKey((prev) => prev + 1);
      onPaste?.(event);
    },
    [onPaste],
  );

  const handleClear = useCallback(() => {
    emitChange("");
    setQuery("");
    setTouched(false);
    inputRef.current?.focus();
  }, [emitChange]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!open) return openList();
        const next = findNextEnabledIndex(
          filtered,
          highlighted < 0 ? -1 : highlighted,
          1,
        );
        if (next >= 0) setHighlighted(next);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) return openList();
        const next = findNextEnabledIndex(
          filtered,
          highlighted < 0 ? filtered.length : highlighted,
          -1,
        );
        if (next >= 0) setHighlighted(next);
      } else if (event.key === "Enter" && open && highlighted >= 0) {
        event.preventDefault();
        const opt = filtered[highlighted];
        if (opt) selectOption(opt);
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        close(false);
      }
    },
    [
      close,
      disabled,
      filtered,
      highlighted,
      onKeyDown,
      open,
      openList,
      selectOption,
    ],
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

  return (
    <div
      ref={rootRef}
      data-slot="combobox-field-input"
      data-error={hasError || undefined}
      data-open={open || undefined}
      className={cn(
        "relative w-full max-w-sm font-sans select-none",
        open ? "z-30" : "z-10",
        containerClassName,
      )}
    >
      {name ? (
        <input
          type="hidden"
          name={name}
          value={currentValue}
          disabled={disabled}
          readOnly
        />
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

        {/* Crisp Unfiltered Combobox Input (z-20) */}
        <div
          ref={triggerWrapRef}
          style={{ borderRadius: visualTriggerRadius }}
          className={cn(
            "relative z-20 flex h-11 w-full items-center overflow-hidden bg-transparent",
            disabled && "opacity-55",
          )}
        >
          {!reducedMotion && pasteKey > 0 && (
            <motion.span
              key={pasteKey}
              aria-hidden="true"
              initial={{ x: "-120%", opacity: 0 }}
              animate={{ x: "220%", opacity: [0, 0.7, 0] }}
              transition={{ duration: 0.42, ease: EASE_OUT }}
              className="pointer-events-none absolute inset-y-0 left-0 w-20 -skew-x-20 bg-gradient-to-r from-transparent via-neutral-900/[0.06] to-transparent"
            />
          )}

          <SearchDuotoneIcon
            className={cn(
              "pointer-events-none ml-3.5 h-4 w-4 shrink-0 transition-colors duration-200",
              hasError
                ? "text-red-500"
                : open
                  ? "text-neutral-900"
                  : "text-neutral-400",
            )}
          />

          <input
            ref={mergeRefs(ref, inputRef)}
            id={fieldId}
            type="text"
            role="combobox"
            autoComplete="off"
            disabled={disabled}
            required={required}
            value={displayValue}
            placeholder={placeholder}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={
              open && highlighted >= 0
                ? `${listboxId}-option-${highlighted}`
                : undefined
            }
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : hint ? hintId : undefined}
            onChange={handleInputChange}
            onPaste={handlePaste}
            onFocus={(e) => {
              onFocus?.(e);
              if (!disabled) openList();
            }}
            onBlur={(e) => {
              onBlur?.(e);
              if (e.defaultPrevented) return;
              blurTimerRef.current = window.setTimeout(() => close(true), 120);
            }}
            onInvalid={(e) => {
              e.preventDefault();
              setTouched(true);
              setShakeKey((prev) => prev + 1);
              inputRef.current?.focus();
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              "h-full min-w-0 flex-1 bg-transparent px-2.5 font-sans text-base text-neutral-900 outline-none placeholder:text-neutral-400 md:text-sm",
              "disabled:cursor-not-allowed disabled:text-neutral-400",
              AUTOFILL_CLEAR,
              className,
            )}
            {...props}
          />

          <div className="mr-2.5 flex shrink-0 items-center gap-1">
            <AnimatePresence initial={false}>
              {(displayValue.length > 0 || currentValue.length > 0) &&
              !disabled ? (
                <motion.button
                  key="clear"
                  type="button"
                  tabIndex={-1}
                  aria-label="Clear selection"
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

            <ChevronDownDuotoneIcon
              className={cn(
                "pointer-events-none h-4 w-4 text-neutral-400 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
                open && "rotate-180 text-neutral-700",
              )}
            />
          </div>
        </div>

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
            {filtered.length === 0 ? (
              <li className="px-3 py-2.5 text-[13px] text-neutral-400">
                {emptyMessage}
              </li>
            ) : (
              filtered.map((option, index) => {
                const isSelected = option.value === currentValue;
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
                    onClick={() => selectOption(option)}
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

                    <span className="relative z-10 truncate">
                      {option.label}
                    </span>

                    <AnimatedCheckIcon
                      checked={isSelected}
                      reducedMotion={reducedMotion}
                      className="relative z-10 h-3.5 w-3.5 shrink-0 text-neutral-900"
                    />
                  </li>
                );
              })
            )}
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

ComboboxFieldInput.displayName = "ComboboxFieldInput";
