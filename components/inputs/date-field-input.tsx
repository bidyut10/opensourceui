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
  rawPanelRadius: 11,
  visualPanelRadius: 15,
} as const;

const SPRINGS = {
  detachOpen: {
    type: "spring" as const,
    stiffness: 295,
    damping: 22,
    mass: 0.88,
  },
  detachClose: {
    type: "spring" as const,
    stiffness: 430,
    damping: 33,
    mass: 0.78,
  },
  contentEnter: { duration: 0.2, delay: 0.05, ease: EASE_OUT },
  contentExit: { duration: 0.1, ease: [0.4, 0, 1, 1] as const },
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function CalendarDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.5"
        y="3.75"
        width="13"
        height="11.5"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M2.5 6.25C2.5 4.87 3.62 3.75 5 3.75H13C14.38 3.75 15.5 4.87 15.5 6.25V7.5H2.5V6.25Z"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <rect
        x="2.5"
        y="3.75"
        width="13"
        height="11.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M5.75 2.25V4.5M12.25 2.25V4.5M2.75 7.5H15.25"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronLeftDuotoneIcon(props: SVGProps<SVGSVGElement>) {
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
        d="M9.25 5.25L6.5 8L9.25 10.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightDuotoneIcon(props: SVGProps<SVGSVGElement>) {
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
        d="M6.75 5.25L9.5 8L6.75 10.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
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

export type DateFieldInputProps = Readonly<
  {
    label?: string;
    hint?: string;
    error?: boolean;
    errorMessage?: string;
    placeholder?: string;
    containerClassName?: string;
    openPickerLabel?: string;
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
  min?: string;
  max?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as MutableRefObject<T | null>).current = node;
    }
  };
}

function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(value: string): string {
  const date = parseIsoDate(value);
  if (!date) return value;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, count: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

function buildMonthGrid(month: Date): Date[] {
  const first = startOfMonth(month);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

function isDisabledDay(day: Date, min?: string, max?: string): boolean {
  const minDate = min ? parseIsoDate(min) : null;
  const maxDate = max ? parseIsoDate(max) : null;
  const time = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
  ).getTime();
  if (minDate && time < minDate.getTime()) return true;
  if (maxDate && time > maxDate.getTime()) return true;
  return false;
}

export const DateFieldInput = forwardRef<
  HTMLButtonElement,
  DateFieldInputProps
>(function DateFieldInput(
  {
    className,
    containerClassName,
    id,
    label = "Date of birth",
    hint,
    error = false,
    errorMessage = "Enter a valid date.",
    placeholder = "Select a date",
    openPickerLabel = "Open calendar",
    disabled,
    required,
    name,
    value,
    defaultValue = "",
    min,
    max,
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
  const filterId = `date-goo-${safeId}`;
  const calendarId = `${fieldId}-calendar`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const reducedMotion = Boolean(useReducedMotion());

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const today = useMemo(() => new Date(), []);

  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(String(defaultValue));
  const [open, setOpen] = useState(false);
  const [monthDir, setMonthDir] = useState(1);
  const [touched, setTouched] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [viewMonth, setViewMonth] = useState(() => {
    const initial = parseIsoDate(
      isControlled ? String(value ?? "") : String(defaultValue),
    );
    return startOfMonth(initial ?? today);
  });

  const [triggerSize, setTriggerSize] = useState({ width: 320, height: 44 });
  const [panelHeight, setPanelHeight] = useState(312);

  const current = isControlled ? String(value ?? "") : internal;
  const selectedDate = parseIsoDate(current);
  const hasValue = current.length > 0;
  const monthDays = useMemo(() => buildMonthGrid(viewMonth), [viewMonth]);
  const monthKey = `${viewMonth.getFullYear()}-${viewMonth.getMonth()}`;
  const monthLabel = viewMonth.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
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
  }, [monthKey]);

  const emitChange = useCallback(
    (next: string) => {
      if (!isControlled) setInternal(next);
      onValueChange?.(next);
      onChange?.({ target: { value: next } } as ChangeEvent<HTMLInputElement>);
    },
    [isControlled, onChange, onValueChange],
  );

  const close = useCallback(
    (validate = false) => {
      setOpen(false);
      if (validate && required && !hasValue) {
        setTouched(true);
        setShakeKey((prev) => prev + 1);
      }
    },
    [hasValue, required],
  );

  const selectDay = useCallback(
    (day: Date) => {
      if (isDisabledDay(day, min, max)) return;
      emitChange(toIsoDate(day));
      setTouched(false);
      close(false);
      triggerRef.current?.focus();
    },
    [close, emitChange, max, min],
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
        event.key === "Enter" ||
        event.key === " " ||
        event.key === "ArrowDown"
      ) {
        event.preventDefault();
        if (!open) {
          if (selectedDate) setViewMonth(startOfMonth(selectedDate));
          setOpen(true);
        }
      }
    },
    [disabled, onKeyDown, open, selectedDate],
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

  const displayLabel = hasValue ? formatDisplayDate(current) : placeholder;

  return (
    <div
      ref={rootRef}
      data-slot="date-field-input"
      data-error={hasError || undefined}
      data-open={open || undefined}
      className={cn(
        "relative w-full max-w-sm font-sans select-none",
        open ? "z-30" : "z-10",
        containerClassName,
      )}
    >
      <input
        type="text"
        name={name}
        value={current}
        disabled={disabled}
        required={required}
        aria-invalid={hasError || undefined}
        tabIndex={-1}
        aria-hidden="true"
        onInvalid={(e) => {
          e.preventDefault();
          setTouched(true);
          setShakeKey((prev) => prev + 1);
          triggerRef.current?.focus();
        }}
        className="sr-only"
        readOnly
      />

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
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={calendarId}
          aria-label={`${openPickerLabel}: ${label}`}
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          onClick={(e) => {
            onClick?.(e);
            if (e.defaultPrevented || disabled) return;
            if (open) close(false);
            else {
              if (selectedDate) setViewMonth(startOfMonth(selectedDate));
              setOpen(true);
            }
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

          <CalendarDuotoneIcon
            className={cn(
              "h-4 w-4 shrink-0 transition-colors duration-200",
              hasError
                ? "text-red-500"
                : open || hasValue
                  ? "text-neutral-900"
                  : "text-neutral-400",
            )}
          />
        </button>

        {/* Crisp Unfiltered Calendar Dialog (z-20) */}
        <motion.div
          ref={panelRef}
          id={calendarId}
          role="dialog"
          aria-label={`${label} calendar`}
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
          className="absolute z-20 overflow-hidden p-3.5"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="relative inline-grid overflow-hidden">
              <AnimatePresence mode="sync" initial={false}>
                <motion.p
                  key={monthKey}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: monthDir * 10, filter: "blur(2px)" }
                  }
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: monthDir * -10, filter: "blur(2px)" }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.2,
                    ease: EASE_OUT,
                  }}
                  className="col-start-1 row-start-1 text-[13.5px] font-semibold tracking-[-0.015em] text-neutral-900"
                >
                  {monthLabel}
                </motion.p>
              </AnimatePresence>
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                aria-label="Previous month"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setMonthDir(-1);
                  setViewMonth((prev) => addMonths(prev, -1));
                }}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <ChevronLeftDuotoneIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                aria-label="Next month"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setMonthDir(1);
                  setViewMonth((prev) => addMonths(prev, 1));
                }}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <ChevronRightDuotoneIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-1.5 grid grid-cols-7 gap-0.5">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-center text-[10px] font-medium tracking-[0.04em] text-neutral-400 uppercase"
              >
                {day}
              </span>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={monthKey}
              initial={reducedMotion ? false : { opacity: 0, x: monthDir * 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: monthDir * -10 }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.18,
                ease: EASE_OUT,
              }}
              className="grid grid-cols-7 gap-0.5"
            >
              {monthDays.map((day) => {
                const iso = toIsoDate(day);
                const inMonth = day.getMonth() === viewMonth.getMonth();
                const isSelected = selectedDate
                  ? isSameDay(day, selectedDate)
                  : false;
                const isToday = isSameDay(day, today);
                const isDisabled = isDisabledDay(day, min, max);

                return (
                  <button
                    key={iso}
                    type="button"
                    tabIndex={open && !isDisabled ? 0 : -1}
                    disabled={isDisabled}
                    aria-label={day.toLocaleDateString(undefined, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                    aria-pressed={isSelected}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectDay(day)}
                    className={cn(
                      "relative flex h-9 cursor-pointer items-center justify-center rounded-[9px] text-[13px] tabular-nums transition-colors duration-150 outline-none",
                      !inMonth && "text-neutral-300",
                      inMonth &&
                        !isSelected &&
                        !isDisabled &&
                        "text-neutral-700 hover:bg-neutral-900/[0.05] hover:text-neutral-950",
                      isToday &&
                        !isSelected &&
                        inMonth &&
                        "font-semibold text-neutral-950",
                      isSelected &&
                        "bg-neutral-900 font-medium text-white hover:bg-neutral-800",
                      isDisabled &&
                        "cursor-not-allowed text-neutral-300 hover:bg-transparent",
                    )}
                  >
                    <span>{day.getDate()}</span>
                    {isToday && !isSelected && inMonth ? (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 h-1 w-1 rounded-full bg-neutral-900"
                      />
                    ) : null}
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          <div className="mt-3 flex items-center justify-between pt-2">
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (!isDisabledDay(today, min, max)) selectDay(today);
              }}
              disabled={isDisabledDay(today, min, max)}
              className="cursor-pointer rounded-[7px] px-2 py-1 text-[12px] font-medium text-neutral-600 transition-colors duration-150 hover:bg-neutral-900/[0.05] hover:text-neutral-950 disabled:cursor-not-allowed disabled:text-neutral-300"
            >
              Today
            </button>

            {hasValue ? (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  emitChange("");
                  close(false);
                }}
                className="cursor-pointer rounded-[7px] px-2 py-1 text-[12px] font-medium text-neutral-400 transition-colors duration-150 hover:bg-neutral-900/[0.05] hover:text-neutral-900"
              >
                Clear
              </button>
            ) : null}
          </div>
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

DateFieldInput.displayName = "DateFieldInput";
