"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type SVGProps,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAYS_SUN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const WEEKDAYS_MON = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

type DayCell = Readonly<{
  year: number;
  month: number;
  day: number;
  outside: boolean;
}>;

type CalendarView = Readonly<{
  year: number;
  month: number;
  direction: number;
}>;

type PickerMode = "days" | "months";

type ValidationResult =
  { valid: true; days: number } | { valid: false; reason: string };

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function toDayCell(date: Date, outside = false): DayCell {
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
    outside,
  };
}

function toLocalDate(cell: Pick<DayCell, "year" | "month" | "day">): Date {
  return new Date(cell.year, cell.month, cell.day);
}

/** DST-safe UTC day timestamp for exact comparisons and day counts. */
function toStamp(cell: Pick<DayCell, "year" | "month" | "day">): number {
  return Date.UTC(cell.year, cell.month, cell.day);
}

function toKey(cell: Pick<DayCell, "year" | "month" | "day">): string {
  return `${cell.year}-${cell.month}-${cell.day}`;
}

function sameDay(
  a: Pick<DayCell, "year" | "month" | "day"> | null | undefined,
  b: Pick<DayCell, "year" | "month" | "day"> | null | undefined,
): boolean {
  if (!a || !b) return false;
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function inclusiveDayCount(a: DayCell, b: DayCell): number {
  const diff = Math.abs(toStamp(b) - toStamp(a));
  return Math.round(diff / 86_400_000) + 1;
}

function addDays(cell: DayCell, delta: number): DayCell {
  return toDayCell(new Date(cell.year, cell.month, cell.day + delta));
}

function formatShortDate(cell: DayCell, includeYear = false): string {
  return toLocalDate(cell).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

function formatFullAriaDate(cell: DayCell): string {
  return toLocalDate(cell).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** Always builds 42 cells (6 rows) so height never jumps between months. */
function buildCalendarGrid(
  year: number,
  month: number,
  weekStartsOn: 0 | 1,
): DayCell[] {
  const firstWeekday = new Date(year, month, 1).getDay();
  const leadingCount = (firstWeekday - weekStartsOn + 7) % 7;
  const daysInCurrent = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const prevDate = new Date(year, month - 1, 1);
  const nextDate = new Date(year, month + 1, 1);
  const cells: DayCell[] = [];

  for (let i = leadingCount - 1; i >= 0; i -= 1) {
    cells.push({
      year: prevDate.getFullYear(),
      month: prevDate.getMonth(),
      day: daysInPrev - i,
      outside: true,
    });
  }

  for (let day = 1; day <= daysInCurrent; day += 1) {
    cells.push({ year, month, day, outside: false });
  }

  const trailingCount = 42 - cells.length;
  for (let day = 1; day <= trailingCount; day += 1) {
    cells.push({
      year: nextDate.getFullYear(),
      month: nextDate.getMonth(),
      day,
      outside: true,
    });
  }

  return cells;
}

const monthGridVariants: Variants = {
  enter: (direction: number) => ({
    x: direction === 0 ? 0 : direction > 0 ? 18 : -18,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction === 0 ? 0 : direction > 0 ? -18 : 18,
    opacity: 0,
  }),
};

const headerLabelVariants: Variants = {
  enter: (direction: number) => ({
    y: direction === 0 ? 0 : direction > 0 ? 5 : -5,
    opacity: 0,
  }),
  center: {
    y: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    y: direction === 0 ? 0 : direction > 0 ? -5 : 5,
    opacity: 0,
  }),
};

function ChevronLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M9.75 3.75L5.5 8L9.75 12.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M6.25 3.75L10.5 8L6.25 12.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.5 6.25L8 9.75L11.5 6.25"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type DateRangePickerCardProps = Readonly<
  {
    /** Initial visible year (defaults to selected start date or current year). */
    defaultYear?: number;
    /** Initial visible month 0-11 (defaults to selected start date or current month). */
    defaultMonth?: number;
    /** Uncontrolled initial start date. Defaults to today unless explicitly set to null. */
    defaultStartDate?: Date | null;
    /** Uncontrolled initial end date. Defaults to today when defaultStartDate is omitted. */
    defaultEndDate?: Date | null;
    /** Controlled start date. */
    startDate?: Date | null;
    /** Controlled end date. */
    endDate?: Date | null;
    /** Earliest selectable date (inclusive). */
    minDate?: Date;
    /** Latest selectable date (inclusive). */
    maxDate?: Date;
    /** Minimum inclusive days allowed in a range (default: 1). */
    minDays?: number;
    /** Maximum inclusive days allowed in a range. */
    maxDays?: number;
    /** Custom predicate to disable specific dates. */
    isDateDisabled?: (date: Date) => boolean;
    /** Allow a selected range to span across disabled dates (default: false). */
    allowDisabledInRange?: boolean;
    /** Start week on Sunday (0) or Monday (1). Default: 0. */
    weekStartsOn?: 0 | 1;
    /** Fires whenever the start or end date changes. */
    onChange?: (start: Date | null, end: Date | null) => void;
    /** Fires when a user attempts an invalid selection. */
    onValidationError?: (reason: string) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "onChange">
>;

export const DateRangePickerCard = forwardRef<
  HTMLDivElement,
  DateRangePickerCardProps
>(
  (
    {
      className,
      defaultYear,
      defaultMonth,
      defaultStartDate,
      defaultEndDate,
      startDate: controlledStart,
      endDate: controlledEnd,
      minDate,
      maxDate,
      minDays = 1,
      maxDays,
      isDateDisabled,
      allowDisabledInRange = false,
      weekStartsOn = 0,
      onChange,
      onValidationError,
      ...props
    },
    ref,
  ) => {
    const reducedMotion = Boolean(useReducedMotion());
    const today = useMemo(() => toDayCell(new Date()), []);
    const gridRef = useRef<HTMLDivElement | null>(null);
    const pendingFocusRef = useRef<string | null>(null);

    const minStamp = useMemo(
      () => (minDate ? toStamp(toDayCell(minDate)) : null),
      [minDate],
    );
    const maxStamp = useMemo(
      () => (maxDate ? toStamp(toDayCell(maxDate)) : null),
      [maxDate],
    );

    const checkDayDisabled = useCallback(
      (cell: DayCell): boolean => {
        const stamp = toStamp(cell);
        if (minStamp !== null && stamp < minStamp) return true;
        if (maxStamp !== null && stamp > maxStamp) return true;
        if (isDateDisabled && isDateDisabled(toLocalDate(cell))) return true;
        return false;
      },
      [isDateDisabled, maxStamp, minStamp],
    );

    const isControlled =
      controlledStart !== undefined || controlledEnd !== undefined;

    const todayAvailable = useMemo(
      () => !checkDayDisabled(today),
      [checkDayDisabled, today],
    );

    const initialStart = useMemo<DayCell | null>(() => {
      if (defaultStartDate !== undefined) {
        return defaultStartDate ? toDayCell(defaultStartDate) : null;
      }
      return todayAvailable ? today : null;
    }, [defaultStartDate, today, todayAvailable]);

    const initialEnd = useMemo<DayCell | null>(() => {
      if (defaultEndDate !== undefined) {
        return defaultEndDate ? toDayCell(defaultEndDate) : null;
      }
      if (defaultStartDate === undefined && todayAvailable) {
        return today;
      }
      return null;
    }, [defaultEndDate, defaultStartDate, today, todayAvailable]);

    const [uncontrolledStart, setUncontrolledStart] = useState<DayCell | null>(
      initialStart,
    );
    const [uncontrolledEnd, setUncontrolledEnd] = useState<DayCell | null>(
      initialEnd,
    );

    const start = isControlled
      ? controlledStart
        ? toDayCell(controlledStart)
        : null
      : uncontrolledStart;
    const end = isControlled
      ? controlledEnd
        ? toDayCell(controlledEnd)
        : null
      : uncontrolledEnd;

    const [view, setView] = useState<CalendarView>(() => ({
      year: defaultYear ?? initialStart?.year ?? today.year,
      month: defaultMonth ?? initialStart?.month ?? today.month,
      direction: 0,
    }));

    const [mode, setMode] = useState<PickerMode>("days");
    const [hoveredCell, setHoveredCell] = useState<DayCell | null>(null);
    const [focusedKey, setFocusedKey] = useState<string>(() =>
      toKey(initialStart ?? today),
    );
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
      if (!pendingFocusRef.current || mode !== "days") return;
      const targetKey = pendingFocusRef.current;
      pendingFocusRef.current = null;
      const targetButton = gridRef.current?.querySelector<HTMLButtonElement>(
        `button[data-day-key="${targetKey}"]`,
      );
      targetButton?.focus();
    }, [focusedKey, mode, view.month, view.year]);

    const validateRange = useCallback(
      (from: DayCell, to: DayCell): ValidationResult => {
        const [a, b] = toStamp(from) <= toStamp(to) ? [from, to] : [to, from];
        const days = inclusiveDayCount(a, b);

        if (minDays > 1 && days < minDays) {
          return { valid: false, reason: `Minimum ${minDays} days` };
        }

        if (maxDays !== undefined && days > maxDays) {
          return { valid: false, reason: `Maximum ${maxDays} days` };
        }

        if (!allowDisabledInRange) {
          let cursor = a;
          const endStamp = toStamp(b);
          while (toStamp(cursor) <= endStamp) {
            if (checkDayDisabled(cursor)) {
              return {
                valid: false,
                reason: "Includes unavailable dates",
              };
            }
            cursor = addDays(cursor, 1);
          }
        }

        return { valid: true, days };
      },
      [allowDisabledInRange, checkDayDisabled, maxDays, minDays],
    );

    const commitRange = useCallback(
      (nextStart: DayCell | null, nextEnd: DayCell | null) => {
        if (!isControlled) {
          setUncontrolledStart(nextStart);
          setUncontrolledEnd(nextEnd);
        }
        onChange?.(
          nextStart ? toLocalDate(nextStart) : null,
          nextEnd ? toLocalDate(nextEnd) : null,
        );
      },
      [isControlled, onChange],
    );

    const cells = useMemo(
      () => buildCalendarGrid(view.year, view.month, weekStartsOn),
      [view.year, view.month, weekStartsOn],
    );

    const weekdays = weekStartsOn === 1 ? WEEKDAYS_MON : WEEKDAYS_SUN;

    const monthName = useMemo(
      () =>
        new Date(view.year, view.month, 1).toLocaleDateString("en-US", {
          month: "long",
        }),
      [view.year, view.month],
    );

    const canGoPrevMonth = useMemo(() => {
      if (minStamp === null) return true;
      return toStamp(toDayCell(new Date(view.year, view.month, 0))) >= minStamp;
    }, [minStamp, view.month, view.year]);

    const canGoNextMonth = useMemo(() => {
      if (maxStamp === null) return true;
      return (
        toStamp(toDayCell(new Date(view.year, view.month + 1, 1))) <= maxStamp
      );
    }, [maxStamp, view.month, view.year]);

    const shiftMonth = useCallback((delta: number) => {
      setView((prev) => {
        const next = new Date(prev.year, prev.month + delta, 1);
        return {
          year: next.getFullYear(),
          month: next.getMonth(),
          direction: delta,
        };
      });
    }, []);

    const shiftYear = useCallback((delta: number) => {
      setView((prev) => ({
        year: prev.year + delta,
        month: prev.month,
        direction: delta,
      }));
    }, []);

    const jumpToMonth = useCallback((year: number, month: number) => {
      setView((prev) => {
        const prevIndex = prev.year * 12 + prev.month;
        const nextIndex = year * 12 + month;
        return {
          year,
          month,
          direction:
            nextIndex === prevIndex ? 0 : nextIndex > prevIndex ? 1 : -1,
        };
      });
      setMode("days");
    }, []);

    const handleSelectCell = useCallback(
      (cell: DayCell) => {
        if (checkDayDisabled(cell)) {
          const msg = "Date unavailable";
          setValidationError(msg);
          onValidationError?.(msg);
          return;
        }

        if (cell.outside) {
          jumpToMonth(cell.year, cell.month);
        }

        setFocusedKey(toKey(cell));

        if (!start || (start && end)) {
          setValidationError(null);
          commitRange(cell, null);
          return;
        }

        const result = validateRange(start, cell);
        if (!result.valid) {
          setValidationError(result.reason);
          onValidationError?.(result.reason);
          return;
        }

        setValidationError(null);
        const [orderedStart, orderedEnd] =
          toStamp(cell) < toStamp(start) ? [cell, start] : [start, cell];
        commitRange(orderedStart, orderedEnd);
        setHoveredCell(null);
      },
      [
        checkDayDisabled,
        commitRange,
        end,
        jumpToMonth,
        onValidationError,
        start,
        validateRange,
      ],
    );

    const handleJumpToday = useCallback(() => {
      setValidationError(null);
      setHoveredCell(null);
      setMode("days");
      if (view.year !== today.year || view.month !== today.month) {
        jumpToMonth(today.year, today.month);
      }
      if (!checkDayDisabled(today)) {
        commitRange(today, today);
        setFocusedKey(toKey(today));
      }
    }, [
      checkDayDisabled,
      commitRange,
      jumpToMonth,
      today,
      view.month,
      view.year,
    ]);

    const handleClear = useCallback(() => {
      setValidationError(null);
      setHoveredCell(null);
      commitRange(null, null);
    }, [commitRange]);

    const handleDayKeyDown = useCallback(
      (event: KeyboardEvent<HTMLButtonElement>, cell: DayCell) => {
        let delta: number | null = null;

        switch (event.key) {
          case "ArrowLeft":
            delta = -1;
            break;
          case "ArrowRight":
            delta = 1;
            break;
          case "ArrowUp":
            delta = -7;
            break;
          case "ArrowDown":
            delta = 7;
            break;
          case "PageUp":
            event.preventDefault();
            if (canGoPrevMonth) shiftMonth(-1);
            return;
          case "PageDown":
            event.preventDefault();
            if (canGoNextMonth) shiftMonth(1);
            return;
          case "Escape":
            if (start && !end) {
              event.preventDefault();
              handleClear();
            }
            return;
          default:
            return;
        }

        if (delta !== null) {
          event.preventDefault();
          const nextCell = addDays(cell, delta);
          const nextKey = toKey(nextCell);
          pendingFocusRef.current = nextKey;
          if (nextCell.month !== view.month || nextCell.year !== view.year) {
            jumpToMonth(nextCell.year, nextCell.month);
          }
          setFocusedKey(nextKey);
        }
      },
      [
        canGoNextMonth,
        canGoPrevMonth,
        end,
        handleClear,
        jumpToMonth,
        shiftMonth,
        start,
        view.month,
        view.year,
      ],
    );

    // Live hover preview while choosing an end date
    const previewInfo = useMemo(() => {
      if (!start || end || !hoveredCell) return null;
      const result = validateRange(start, hoveredCell);
      const [pStart, pEnd] =
        toStamp(hoveredCell) < toStamp(start)
          ? [hoveredCell, start]
          : [start, hoveredCell];
      return {
        start: pStart,
        end: pEnd,
        valid: result.valid,
        reason: result.valid ? null : result.reason,
        days: inclusiveDayCount(pStart, pEnd),
      };
    }, [end, hoveredCell, start, validateRange]);

    const activeStart = previewInfo ? previewInfo.start : start;
    const activeEnd = previewInfo ? previewInfo.end : end;
    const isPreviewing = Boolean(previewInfo);
    const isPreviewInvalid = Boolean(previewInfo && !previewInfo.valid);

    const activeStartStamp = activeStart ? toStamp(activeStart) : null;
    const activeEndStamp = activeEnd ? toStamp(activeEnd) : null;

    const isViewingTodayMonth =
      view.year === today.year && view.month === today.month;
    const isTodaySelectedOnly = sameDay(start, today) && sameDay(end, today);
    const activeError = previewInfo?.reason ?? validationError;

    // Single crisp typographic readout — zero boxes or badges
    const statusReadout = useMemo(() => {
      if (activeError) {
        return {
          key: `err-${activeError}`,
          primary: activeError,
          secondary: null,
          isError: true,
        };
      }

      if (previewInfo) {
        const showYear = previewInfo.start.year !== previewInfo.end.year;
        const primary = sameDay(previewInfo.start, previewInfo.end)
          ? formatShortDate(previewInfo.start, showYear)
          : `${formatShortDate(previewInfo.start, showYear)} – ${formatShortDate(previewInfo.end, showYear)}`;
        return {
          key: `prev-${primary}`,
          primary,
          secondary: `${previewInfo.days} ${previewInfo.days === 1 ? "day" : "days"}`,
          isError: false,
        };
      }

      if (start && end) {
        if (sameDay(start, end)) {
          return {
            key: `single-${toKey(start)}`,
            primary: formatShortDate(start, start.year !== today.year),
            secondary: sameDay(start, today) ? "Today" : "1 day",
            isError: false,
          };
        }
        const showYear = start.year !== end.year;
        const count = inclusiveDayCount(start, end);
        return {
          key: `range-${toKey(start)}-${toKey(end)}`,
          primary: `${formatShortDate(start, showYear)} – ${formatShortDate(end, showYear)}`,
          secondary: `${count} days`,
          isError: false,
        };
      }

      if (start) {
        return {
          key: `start-${toKey(start)}`,
          primary: `${formatShortDate(start)} –`,
          secondary: "Pick end date",
          isError: false,
        };
      }

      return {
        key: "empty",
        primary: `Today, ${formatShortDate(today)}`,
        secondary: null,
        isError: false,
      };
    }, [activeError, end, previewInfo, start, today]);

    return (
      <div
        ref={ref}
        data-slot="date-range-picker-card"
        className={cx(
          "w-[308px] max-w-full overflow-hidden rounded-[20px] bg-white p-5 font-sans text-neutral-900 select-none",
          "shadow-[0_20px_50px_-14px_rgba(15,23,42,0.10),0_4px_14px_-4px_rgba(15,23,42,0.05)]",
          className,
        )}
        {...props}
      >
        {/* Header: Month/Year Trigger + Minimal Navigation */}
        <div className="mb-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
              setMode((prev) => (prev === "days" ? "months" : "days"))
            }
            aria-expanded={mode === "months"}
            aria-label={
              mode === "days"
                ? `Choose month and year, currently ${monthName} ${view.year}`
                : "Return to day calendar"
            }
            className="group -ml-1.5 inline-flex h-8 cursor-pointer items-center gap-1 rounded-[9px] px-1.5 text-[15px] font-medium tracking-[-0.015em] text-neutral-900 transition-colors duration-150 hover:bg-neutral-100/80 focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:outline-none"
          >
            <span className="inline-flex overflow-hidden">
              <AnimatePresence
                mode="wait"
                initial={false}
                custom={view.direction}
              >
                <motion.span
                  key={
                    mode === "days" ? `${view.year}-${view.month}` : view.year
                  }
                  custom={view.direction}
                  variants={headerLabelVariants}
                  initial={reducedMotion ? false : "enter"}
                  animate="center"
                  exit={reducedMotion ? undefined : "exit"}
                  transition={{
                    duration: reducedMotion ? 0 : 0.16,
                    ease: EASE_OUT,
                  }}
                  className="inline-block whitespace-nowrap"
                >
                  {mode === "days" ? `${monthName} ${view.year}` : view.year}
                </motion.span>
              </AnimatePresence>
            </span>
            <ChevronDownIcon
              className={cx(
                "h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 group-hover:text-neutral-700",
                mode === "months" && "rotate-180 text-neutral-900",
              )}
            />
          </button>

          <div className="-mr-1 flex items-center gap-0.5">
            <button
              type="button"
              aria-label={mode === "days" ? "Previous month" : "Previous year"}
              disabled={mode === "days" && !canGoPrevMonth}
              onClick={() => (mode === "days" ? shiftMonth(-1) : shiftYear(-1))}
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label={mode === "days" ? "Next month" : "Next year"}
              disabled={mode === "days" && !canGoNextMonth}
              onClick={() => (mode === "days" ? shiftMonth(1) : shiftYear(1))}
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Clean Single-Line Readout + Quiet Action Link (Zero Badges) */}
        <div className="mb-4 flex h-5 items-center justify-between gap-2 text-[12.5px]">
          <div
            role={statusReadout.isError ? "alert" : "status"}
            aria-live="polite"
            className="min-w-0 truncate"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={statusReadout.key}
                initial={reducedMotion ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -3 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.14,
                  ease: EASE_OUT,
                }}
                className={cx(
                  "truncate tabular-nums",
                  statusReadout.isError
                    ? "font-medium text-rose-500"
                    : "text-neutral-600",
                )}
              >
                <span>{statusReadout.primary}</span>
                {statusReadout.secondary && (
                  <span className="text-neutral-400">
                    {" "}
                    · {statusReadout.secondary}
                  </span>
                )}
              </motion.p>
            </AnimatePresence>
          </div>

          {!isViewingTodayMonth || (!start && !end) ? (
            <button
              type="button"
              onClick={handleJumpToday}
              className="shrink-0 cursor-pointer text-[12px] font-medium text-neutral-400 transition-colors duration-150 hover:text-neutral-900 focus-visible:underline focus-visible:outline-none"
            >
              Today
            </button>
          ) : !isTodaySelectedOnly && (start || end) ? (
            <button
              type="button"
              onClick={handleClear}
              className="shrink-0 cursor-pointer text-[12px] font-medium text-neutral-400 transition-colors duration-150 hover:text-neutral-900 focus-visible:underline focus-visible:outline-none"
            >
              Clear
            </button>
          ) : null}
        </div>

        {/* Locked-Height Calendar Viewport */}
        <div className="relative h-[248px] overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {mode === "days" ? (
              <motion.div
                key="mode-days"
                initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -5 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.16,
                  ease: EASE_OUT,
                }}
                className="flex h-full flex-col"
              >
                {/* Weekday Header */}
                <div
                  role="row"
                  className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-normal text-neutral-400"
                >
                  {weekdays.map((day) => (
                    <span key={day} role="columnheader" className="py-1">
                      {day}
                    </span>
                  ))}
                </div>

                {/* Directional Month Grid */}
                <div
                  ref={gridRef}
                  role="grid"
                  aria-label={`${monthName} ${view.year}`}
                  onMouseLeave={() => setHoveredCell(null)}
                  className="relative flex-1 overflow-hidden"
                >
                  <AnimatePresence
                    mode="popLayout"
                    initial={false}
                    custom={view.direction}
                  >
                    <motion.div
                      key={`${view.year}-${view.month}`}
                      custom={view.direction}
                      variants={monthGridVariants}
                      initial={reducedMotion ? false : "enter"}
                      animate="center"
                      exit={reducedMotion ? undefined : "exit"}
                      transition={{
                        duration: reducedMotion ? 0 : 0.18,
                        ease: EASE_OUT,
                      }}
                      className="grid grid-cols-7 gap-y-0.5"
                    >
                      {cells.map((cell, index) => {
                        const key = toKey(cell);
                        const stamp = toStamp(cell);
                        const colIndex = index % 7;
                        const disabled = checkDayDisabled(cell);
                        const isTodayCell = sameDay(cell, today);

                        const isEndpointStart =
                          activeStartStamp !== null &&
                          stamp === activeStartStamp;
                        const isEndpointEnd =
                          activeEndStamp !== null && stamp === activeEndStamp;
                        const hasSpan =
                          activeStartStamp !== null &&
                          activeEndStamp !== null &&
                          activeStartStamp !== activeEndStamp;
                        const isStrictlyBetween =
                          hasSpan &&
                          stamp > activeStartStamp &&
                          stamp < activeEndStamp;

                        const isCommittedStart = sameDay(cell, start);
                        const isCommittedEnd = sameDay(cell, end);
                        const isCommittedEndpoint =
                          isCommittedStart || isCommittedEnd;
                        const isSelectedEndpoint =
                          isCommittedEndpoint ||
                          (isPreviewing && (isEndpointStart || isEndpointEnd));

                        const rangeBandTone = isPreviewInvalid
                          ? "bg-rose-50"
                          : isPreviewing
                            ? "bg-neutral-100/70"
                            : "bg-neutral-100";

                        return (
                          <div
                            key={key}
                            role="gridcell"
                            aria-selected={
                              isSelectedEndpoint || isStrictlyBetween
                            }
                            className="relative flex h-[35px] items-center justify-center"
                          >
                            {/* Seamless Connecting Range Strip */}
                            {hasSpan && isEndpointStart && (
                              <span
                                aria-hidden="true"
                                className={cx(
                                  "pointer-events-none absolute inset-y-[1px] right-0 left-1/2",
                                  colIndex === 6 && "rounded-r-[9px]",
                                  rangeBandTone,
                                )}
                              />
                            )}
                            {hasSpan && isEndpointEnd && (
                              <span
                                aria-hidden="true"
                                className={cx(
                                  "pointer-events-none absolute inset-y-[1px] right-1/2 left-0",
                                  colIndex === 0 && "rounded-l-[9px]",
                                  rangeBandTone,
                                )}
                              />
                            )}
                            {isStrictlyBetween && (
                              <span
                                aria-hidden="true"
                                className={cx(
                                  "pointer-events-none absolute inset-x-0 inset-y-[1px]",
                                  colIndex === 0 && "rounded-l-[9px]",
                                  colIndex === 6 && "rounded-r-[9px]",
                                  rangeBandTone,
                                )}
                              />
                            )}

                            <button
                              type="button"
                              data-day-key={key}
                              disabled={disabled}
                              tabIndex={focusedKey === key ? 0 : -1}
                              aria-label={formatFullAriaDate(cell)}
                              aria-current={isTodayCell ? "date" : undefined}
                              aria-disabled={disabled}
                              onClick={() => handleSelectCell(cell)}
                              onMouseEnter={() => {
                                if (start && !end && !disabled) {
                                  setHoveredCell(cell);
                                }
                              }}
                              onFocus={() => setFocusedKey(key)}
                              onKeyDown={(e) => handleDayKeyDown(e, cell)}
                              className={cx(
                                "relative z-10 flex h-[33px] w-[33px] cursor-pointer items-center justify-center rounded-[9px] text-[13px] tabular-nums transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-neutral-900/25 focus-visible:ring-offset-1 focus-visible:outline-none",
                                disabled &&
                                  "cursor-not-allowed text-neutral-300 line-through decoration-neutral-300/70",
                                !disabled &&
                                  isSelectedEndpoint &&
                                  (isPreviewInvalid && !isCommittedEndpoint
                                    ? "bg-rose-500 font-medium text-white"
                                    : isPreviewing && !isCommittedEndpoint
                                      ? "bg-neutral-900/80 font-medium text-white"
                                      : "bg-neutral-900 font-medium text-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.28)]"),
                                !disabled &&
                                  !isSelectedEndpoint &&
                                  isStrictlyBetween &&
                                  (isPreviewInvalid
                                    ? "font-normal text-rose-600"
                                    : "font-normal text-neutral-900 hover:bg-neutral-200/60"),
                                !disabled &&
                                  !isSelectedEndpoint &&
                                  !isStrictlyBetween &&
                                  (cell.outside
                                    ? "text-neutral-300 hover:bg-neutral-100/80 hover:text-neutral-500"
                                    : isTodayCell
                                      ? "font-semibold text-neutral-950 hover:bg-neutral-100"
                                      : "font-normal text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"),
                              )}
                            >
                              <span>{cell.day}</span>

                              {/* Subtle Today Dot */}
                              {isTodayCell && (
                                <span
                                  aria-hidden="true"
                                  className={cx(
                                    "pointer-events-none absolute bottom-[4px] h-[3px] w-[3px] rounded-full transition-colors duration-150",
                                    isSelectedEndpoint
                                      ? "bg-white/90"
                                      : "bg-neutral-900",
                                  )}
                                />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              /* Clean Typographic Month Grid */
              <motion.div
                key="mode-months"
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.16,
                  ease: EASE_OUT,
                }}
                className="grid h-full grid-cols-3 grid-rows-4 gap-1.5 pt-2"
              >
                {MONTHS_SHORT.map((label, monthIdx) => {
                  const isCurrentView = monthIdx === view.month;
                  const isCurrentRealMonth =
                    view.year === today.year && monthIdx === today.month;

                  const monthEndStamp = toStamp(
                    toDayCell(new Date(view.year, monthIdx + 1, 0)),
                  );
                  const monthStartStamp = toStamp(
                    toDayCell(new Date(view.year, monthIdx, 1)),
                  );
                  const isMonthDisabled =
                    (minStamp !== null && monthEndStamp < minStamp) ||
                    (maxStamp !== null && monthStartStamp > maxStamp);

                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={isMonthDisabled}
                      onClick={() => jumpToMonth(view.year, monthIdx)}
                      className={cx(
                        "relative flex cursor-pointer items-center justify-center rounded-[10px] text-[13px] transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30",
                        isCurrentView
                          ? "bg-neutral-900 font-medium text-white"
                          : isCurrentRealMonth
                            ? "font-medium text-neutral-950 hover:bg-neutral-100"
                            : "font-normal text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950",
                      )}
                    >
                      {label}
                      {isCurrentRealMonth && (
                        <span
                          aria-hidden="true"
                          className={cx(
                            "absolute bottom-2 h-[3px] w-[3px] rounded-full",
                            isCurrentView ? "bg-white/90" : "bg-neutral-900",
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  },
);

DateRangePickerCard.displayName = "DateRangePickerCard";
