"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const TRACKER_SPRING = {
  type: "spring" as const,
  stiffness: 440,
  damping: 36,
  mass: 0.7,
};

const HIDE_SCROLLBAR =
  "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export type ContributionDay = Readonly<{
  /** ISO date — `YYYY-MM-DD` */
  date: string;
  count: number;
  level?: ContributionLevel;
}>;

export type GithubContributionCardProps = Readonly<
  {
    /** GitHub username to fetch live rolling 12-month contributions for. */
    username?: string;
    /** Optional custom endpoint returning `{ contributions: { date, count, level? }[] }`. */
    apiUrl?: string;
    /**
     * Optional manual daily contribution counts.
     * When provided, live GitHub fetching is skipped.
     */
    contributions?: Record<string, number> | ContributionDay[];
    /** Kept optional for prop backwards-compatibility. */
    year?: number;
    years?: number[];
    onYearChange?: (year: number) => void;
  } & ComponentPropsWithoutRef<"div">
>;

type ApiContributionItem = {
  date: string;
  count: number;
  level?: number;
};

type ApiContributionResponse = {
  total?: Record<string, number>;
  contributions?: ApiContributionItem[];
};

type DayRecord = Readonly<{
  count: number;
  level?: ContributionLevel;
}>;

type DayMap = Map<string, DayRecord>;

type GraphCell = Readonly<{
  key: string;
  level: ContributionLevel;
  count: number;
  date: Date;
  inRange: boolean;
}>;

type MonthLabel = Readonly<{
  label: string;
  week: number;
}>;

type HorizonPoint = Readonly<{
  x: number;
  y: number;
  total: number;
}>;

type LoadStatus = "loading" | "ready" | "error";

type ThumbMetrics = { size: number; offset: number; active: boolean };

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const MONTHS = [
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

const DAY_LABELS: ReadonlyArray<{ row: number; label: string }> = [
  { row: 1, label: "Mon" },
  { row: 3, label: "Wed" },
  { row: 5, label: "Fri" },
];

const LEVEL_NAMES: Record<ContributionLevel, string> = {
  0: "Quiet days",
  1: "Light days",
  2: "Steady days",
  3: "Deep focus",
  4: "Peak bloom",
};

const LEVEL_COLORS: Record<ContributionLevel, string> = {
  0: "#E4E1D9",
  1: "#D7E3D2",
  2: "#9BB996",
  3: "#4E7858",
  4: "#C8684D",
};

const CELL_SIZE = 10;
const GAP = 3;
const COL = CELL_SIZE + GAP;
const HORIZON_H = 34;
const HORIZON_TOP = 6;
const HORIZON_BASE = 30;
const DAY_AXIS_W = 24;
const AXIS_GAP = 8;

function ArrowUpRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.25 9.75L9.75 4.25M9.75 4.25H5.5M9.75 4.25V8.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RefreshIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M12.2 6.25A4.6 4.6 0 0 0 4.05 5.9M3.8 9.75A4.6 4.6 0 0 0 11.95 10.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M12.35 3.85V6.4H9.8M3.65 12.15V9.6H6.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Architectural Leaf-Cut Cell Mark                                           */
/* -------------------------------------------------------------------------- */

function CanopyMark({
  level,
  active = false,
  dimmed = false,
}: Readonly<{
  level: ContributionLevel;
  active?: boolean;
  dimmed?: boolean;
}>) {
  if (level === 0) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "block size-[2.5px] rounded-full transition-[background-color,opacity] duration-150",
          active ? "bg-neutral-600" : "bg-[#E2DFD7]",
          dimmed && "opacity-25",
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: LEVEL_COLORS[level] }}
      className={cn(
        "block size-[10px] rounded-tl-[4.5px] rounded-tr-[1.5px] rounded-br-[4.5px] rounded-bl-[1.5px] transition-[opacity,box-shadow] duration-150",
        active &&
          (level === 4
            ? "shadow-[0_0_0_2px_rgba(200,104,77,0.3)]"
            : "shadow-[0_0_0_2px_rgba(78,120,88,0.28)]"),
        dimmed && "opacity-18",
      )}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Monotone Cubic Spline Helper (Zero Overshoot)                              */
/* -------------------------------------------------------------------------- */

function buildMonotoneSpline(
  points: readonly HorizonPoint[],
  baselineY: number,
): { linePath: string; areaPath: string } {
  const n = points.length;
  if (n === 0) return { linePath: "", areaPath: "" };
  if (n === 1) {
    const p = points[0];
    return {
      linePath: `M ${p.x} ${p.y}`,
      areaPath: `M ${p.x} ${baselineY} L ${p.x} ${p.y} L ${p.x} ${baselineY} Z`,
    };
  }

  const slopes: number[] = new Array(n).fill(0);
  const deltas: number[] = new Array(n - 1).fill(0);

  for (let i = 0; i < n - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x;
    deltas[i] = dx === 0 ? 0 : (points[i + 1].y - points[i].y) / dx;
  }

  for (let i = 1; i < n - 1; i += 1) {
    const d0 = deltas[i - 1];
    const d1 = deltas[i];
    if (d0 * d1 <= 0) {
      slopes[i] = 0;
    } else {
      slopes[i] = (2 * d0 * d1) / (d0 + d1);
    }
  }

  let linePath = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dx = (p1.x - p0.x) / 3;
    const c1x = p0.x + dx;
    const c1y = Math.min(
      baselineY,
      Math.max(HORIZON_TOP, p0.y + slopes[i] * dx),
    );
    const c2x = p1.x - dx;
    const c2y = Math.min(
      baselineY,
      Math.max(HORIZON_TOP, p1.y - slopes[i + 1] * dx),
    );
    linePath += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const first = points[0];
  const last = points[n - 1];
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${baselineY} L ${first.x.toFixed(1)} ${baselineY} Z`;

  return { linePath, areaPath };
}

/* -------------------------------------------------------------------------- */
/* Local Horizontal Scroll Area                                               */
/* -------------------------------------------------------------------------- */

function computeHorizontalThumb(el: HTMLElement): ThumbMetrics {
  const { scrollWidth, clientWidth, scrollLeft } = el;
  if (scrollWidth <= clientWidth + 1) {
    return { size: 0, offset: 0, active: false };
  }
  const thumbSize = Math.max(28, (clientWidth / scrollWidth) * clientWidth);
  const maxOffset = clientWidth - thumbSize;
  const offset =
    maxOffset <= 0 ? 0 : (scrollLeft / (scrollWidth - clientWidth)) * maxOffset;
  return { size: thumbSize, offset, active: true };
}

type LocalScrollHoverAreaProps = Readonly<
  {
    children: React.ReactNode;
    alignEndOnMount?: boolean;
  } & ComponentPropsWithoutRef<"div">
>;

const LocalScrollHoverArea = forwardRef<
  HTMLDivElement,
  LocalScrollHoverAreaProps
>(({ className, children, alignEndOnMount = false, ...props }, ref) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const hasAlignedRef = useRef(false);
  const [horizontal, setHorizontal] = useState<ThumbMetrics>({
    size: 0,
    offset: 0,
    active: false,
  });

  const update = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    setHorizontal(computeHorizontalThumb(el));
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    if (alignEndOnMount && !hasAlignedRef.current) {
      el.scrollLeft = el.scrollWidth - el.clientWidth;
      hasAlignedRef.current = true;
    }

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const child of el.children) ro.observe(child);
    el.addEventListener("scroll", update, { passive: true });
    globalThis.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
      globalThis.removeEventListener("resize", update);
    };
  }, [alignEndOnMount, update, children]);

  return (
    <div
      ref={ref}
      className={cn("group/scrollarea relative overflow-hidden", className)}
      {...props}
    >
      <div
        ref={viewportRef}
        className={cn(
          "-mb-4 h-full w-full overflow-x-scroll overflow-y-hidden pb-4",
          HIDE_SCROLLBAR,
        )}
      >
        {children}
      </div>

      {horizontal.active ? (
        <div
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-1 opacity-0 transition-opacity duration-200 group-hover/scrollarea:opacity-100"
          aria-hidden="true"
        >
          <div
            className="absolute bottom-0 h-1 rounded-full bg-neutral-300"
            style={{ width: horizontal.size, left: horizontal.offset }}
          />
        </div>
      ) : null}
    </div>
  );
});
LocalScrollHoverArea.displayName = "LocalScrollHoverArea";

/* -------------------------------------------------------------------------- */
/* Rolling Last-12-Months Data Helpers                                        */
/* -------------------------------------------------------------------------- */

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function clampLevel(raw: unknown): ContributionLevel | undefined {
  if (raw === 0 || raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw;
  return undefined;
}

function normalizeManualContributions(
  input?: Record<string, number> | ContributionDay[],
): DayMap {
  const map: DayMap = new Map();
  if (!input) return map;

  if (Array.isArray(input)) {
    for (const item of input) {
      if (item.count > 0) {
        map.set(item.date, {
          count: item.count,
          level: clampLevel(item.level),
        });
      }
    }
    return map;
  }

  for (const [date, count] of Object.entries(input)) {
    if (count > 0) map.set(date, { count });
  }
  return map;
}

function countToLevel(count: number, max: number): ContributionLevel {
  if (count <= 0 || max <= 0) return 0;
  const ratio = count / max;
  if (ratio <= 0.2) return 1;
  if (ratio <= 0.45) return 2;
  if (ratio <= 0.72) return 3;
  return 4;
}

function buildRollingYearGraph(data: DayMap): {
  grid: GraphCell[][];
  monthLabels: MonthLabel[];
  horizonPoints: HorizonPoint[];
  peakWeekIndex: number;
  peakWeekTotal: number;
  total: number;
  activeDays: number;
  longestStreak: number;
  levelCounts: Record<ContributionLevel, number>;
} {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const windowStart = new Date(
    today.getFullYear() - 1,
    today.getMonth(),
    today.getDate() + 1,
  );

  const graphStart = new Date(windowStart);
  graphStart.setDate(windowStart.getDate() - windowStart.getDay());

  const totalDaysInSpan =
    Math.round((today.getTime() - graphStart.getTime()) / 86_400_000) + 1;
  const weeks = Math.ceil(totalDaysInSpan / 7);

  let maxCount = 0;
  for (const rec of data.values()) {
    if (rec.count > maxCount) maxCount = rec.count;
  }

  let total = 0;
  let activeDays = 0;
  let runningStreak = 0;
  let longestStreak = 0;
  const levelCounts: Record<ContributionLevel, number> = {
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  };

  const weekTotals: number[] = new Array(weeks).fill(0);

  const grid: GraphCell[][] = Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = new Date(
        graphStart.getFullYear(),
        graphStart.getMonth(),
        graphStart.getDate() + week * 7 + day,
      );
      const key = toDateKey(date);
      const inRange = date >= windowStart && date <= today;

      if (!inRange) {
        return { key, level: 0, count: 0, date, inRange: false };
      }

      const record = data.get(key);
      const count = record?.count ?? 0;
      const level =
        count <= 0 ? 0 : (record?.level ?? countToLevel(count, maxCount));

      total += count;
      weekTotals[week] += count;
      levelCounts[level] += 1;

      if (count > 0) {
        activeDays += 1;
        runningStreak += 1;
        if (runningStreak > longestStreak) longestStreak = runningStreak;
      } else {
        runningStreak = 0;
      }

      return { key, level, count, date, inRange: true };
    }),
  );

  let peakWeekTotal = 0;
  let peakWeekIndex = -1;
  for (let w = 0; w < weeks; w += 1) {
    if (weekTotals[w] > peakWeekTotal) {
      peakWeekTotal = weekTotals[w];
      peakWeekIndex = w;
    }
  }

  const safePeak = Math.max(1, peakWeekTotal);
  const horizonPoints: HorizonPoint[] = weekTotals.map((weekTotal, w) => ({
    x: w * COL + CELL_SIZE / 2,
    y: HORIZON_BASE - (weekTotal / safePeak) * (HORIZON_BASE - HORIZON_TOP),
    total: weekTotal,
  }));

  const monthLabels: MonthLabel[] = [];
  let lastMonth = -1;
  let lastLabelWeek = -99;

  for (let w = 0; w < weeks; w += 1) {
    const firstInRange = grid[w]?.find((cell) => cell.inRange);
    if (!firstInRange) continue;
    const month = firstInRange.date.getMonth();
    if (month !== lastMonth) {
      if (w - lastLabelWeek >= 2) {
        monthLabels.push({ label: MONTHS[month], week: w });
        lastLabelWeek = w;
      } else if (monthLabels.length === 1 && lastLabelWeek === 0) {
        monthLabels[0] = { label: MONTHS[month], week: w };
        lastLabelWeek = w;
      }
      lastMonth = month;
    }
  }

  return {
    grid,
    monthLabels,
    horizonPoints,
    peakWeekIndex,
    peakWeekTotal,
    total,
    activeDays,
    longestStreak,
    levelCounts,
  };
}

function formatDateShort(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/* -------------------------------------------------------------------------- */
/* GithubContributionCard Component                                           */
/* -------------------------------------------------------------------------- */

export const GithubContributionCard = forwardRef<
  HTMLDivElement,
  GithubContributionCardProps
>(
  (
    {
      className,
      username = "bidyut10",
      apiUrl,
      contributions: contributionsInput,
      year: _year,
      years: _years,
      onYearChange: _onYearChange,
      ...props
    },
    ref,
  ) => {
    void _year;
    void _years;
    void _onYearChange;

    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
    const horizonGradId = `gh-horizon-grad-${safeId}`;
    const reducedMotion = Boolean(useReducedMotion());
    const hasManualData = contributionsInput !== undefined;

    const [fetchedData, setFetchedData] = useState<DayMap>(() => new Map());
    const [status, setStatus] = useState<LoadStatus>(() =>
      hasManualData ? "ready" : "loading",
    );
    const [retryNonce, setRetryNonce] = useState(0);
    const [inspected, setInspected] = useState<{
      cell: GraphCell;
      weekIndex: number;
    } | null>(null);
    const [filterLevel, setFilterLevel] = useState<ContributionLevel | null>(
      null,
    );

    useEffect(() => {
      if (hasManualData) {
        const frame = requestAnimationFrame(() => setStatus("ready"));
        return () => cancelAnimationFrame(frame);
      }

      const trimmedUser = username.trim();
      if (!trimmedUser) {
        const frame = requestAnimationFrame(() => {
          setFetchedData(new Map());
          setStatus("error");
        });
        return () => cancelAnimationFrame(frame);
      }

      const controller = new AbortController();
      const endpoint =
        apiUrl ??
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(trimmedUser)}?y=last`;

      const loadingFrame = requestAnimationFrame(() => setStatus("loading"));

      fetch(endpoint, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      })
        .then(async (response) => {
          cancelAnimationFrame(loadingFrame);
          if (!response.ok) {
            throw new Error(`Request failed (${response.status})`);
          }
          const payload = (await response.json()) as ApiContributionResponse;
          const map: DayMap = new Map();

          if (Array.isArray(payload.contributions)) {
            for (const entry of payload.contributions) {
              if (entry && typeof entry.date === "string" && entry.count > 0) {
                map.set(entry.date, {
                  count: entry.count,
                  level: clampLevel(entry.level),
                });
              }
            }
          }

          setFetchedData(map);
          setStatus("ready");
        })
        .catch((err: unknown) => {
          cancelAnimationFrame(loadingFrame);
          if (err instanceof DOMException && err.name === "AbortError") return;
          setFetchedData(new Map());
          setStatus("error");
        });

      return () => {
        cancelAnimationFrame(loadingFrame);
        controller.abort();
      };
    }, [apiUrl, hasManualData, retryNonce, username]);

    const manualData = useMemo(
      () => normalizeManualContributions(contributionsInput),
      [contributionsInput],
    );

    const activeData = hasManualData ? manualData : fetchedData;

    const {
      grid,
      monthLabels,
      horizonPoints,
      peakWeekIndex,
      peakWeekTotal,
      total,
      activeDays,
      longestStreak,
      levelCounts,
    } = useMemo(() => buildRollingYearGraph(activeData), [activeData]);

    const { linePath, areaPath } = useMemo(
      () => buildMonotoneSpline(horizonPoints, HORIZON_BASE),
      [horizonPoints],
    );

    const graphWidth = grid.length * COL - GAP;
    const isLoading = !hasManualData && status === "loading";
    const isError = !hasManualData && status === "error";

    const activeHorizonPoint =
      inspected !== null ? horizonPoints[inspected.weekIndex] : null;
    const peakPoint =
      peakWeekIndex >= 0 && peakWeekTotal > 0
        ? horizonPoints[peakWeekIndex]
        : null;

    const handleRetry = useCallback(() => {
      setRetryNonce((prev) => prev + 1);
    }, []);

    return (
      <div
        ref={ref}
        data-slot="github-contribution-card"
        data-status={status}
        className={cn(
          "w-full max-w-[776px] rounded-[22px] bg-white px-6 py-5 font-sans select-none",
          "shadow-[0_18px_48px_-18px_rgba(15,23,42,0.085),0_3px_12px_-3px_rgba(15,23,42,0.04),0_1px_2px_rgba(15,23,42,0.025)]",
          className,
        )}
        {...props}
      >
        {/* Header — Pure Editorial Typography, Zero Icon/Pill Backgrounds */}
        <div
          data-slot="github-contribution-card-header"
          className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] text-neutral-400">
              <a
                href={`https://github.com/${encodeURIComponent(username)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-0.5 font-mono text-neutral-500 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-none"
              >
                <span>@{username}</span>
                <ArrowUpRightIcon className="h-3 w-3 opacity-55 transition-opacity duration-150 group-hover:opacity-100" />
              </a>
              <span aria-hidden="true" className="text-neutral-300">
                ·
              </span>
              <span>Last 12 months</span>
            </div>

            <div className="mt-1">
              {isLoading ? (
                <span className="inline-block h-6 w-36 animate-pulse rounded bg-[#F3F2EE]" />
              ) : (
                <motion.p
                  key={`total-${total}`}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 4, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.34, ease: EASE_OUT }}
                  className="flex items-baseline gap-1.5"
                >
                  <span className="text-[22px] leading-none font-semibold tracking-[-0.03em] text-neutral-950 tabular-nums">
                    {total.toLocaleString("en-US")}
                  </span>
                  <span className="text-[13px] font-normal text-neutral-400">
                    contributions
                  </span>
                </motion.p>
              )}
            </div>
          </div>

          {/* Right Inspector — Pure Borderless/Backgroundless Morphing Readout */}
          <div className="flex h-6 shrink-0 items-center justify-end text-[12px]">
            <AnimatePresence mode="wait" initial={false}>
              {inspected ? (
                <motion.div
                  key={inspected.cell.key}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 3, filter: "blur(2px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -3, filter: "blur(2px)" }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.16,
                    ease: EASE_OUT,
                  }}
                  className="flex items-center gap-2 tracking-[-0.01em]"
                >
                  <span className="flex size-2.5 items-center justify-center">
                    <CanopyMark level={inspected.cell.level} />
                  </span>
                  <span className="font-medium text-neutral-900 tabular-nums">
                    {inspected.cell.count === 0
                      ? "Quiet day"
                      : `${inspected.cell.count} contribution${inspected.cell.count === 1 ? "" : "s"}`}
                  </span>
                  <span aria-hidden="true" className="text-neutral-300">
                    ·
                  </span>
                  <span className="text-neutral-500">
                    {formatDateShort(inspected.cell.date)}
                  </span>
                  {activeHorizonPoint ? (
                    <>
                      <span aria-hidden="true" className="text-neutral-200">
                        /
                      </span>
                      <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
                        {activeHorizonPoint.total} wk
                      </span>
                    </>
                  ) : null}
                </motion.div>
              ) : filterLevel !== null && !isLoading ? (
                <motion.div
                  key={`filter-${filterLevel}`}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 3, filter: "blur(2px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -3, filter: "blur(2px)" }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.16,
                    ease: EASE_OUT,
                  }}
                  className="flex items-center gap-2 tracking-[-0.01em]"
                >
                  <span className="flex size-2.5 items-center justify-center">
                    <CanopyMark level={filterLevel} />
                  </span>
                  <span className="font-medium text-neutral-900">
                    {LEVEL_NAMES[filterLevel]}
                  </span>
                  <span aria-hidden="true" className="text-neutral-300">
                    ·
                  </span>
                  <span className="text-neutral-500 tabular-nums">
                    {levelCounts[filterLevel]} day
                    {levelCounts[filterLevel] === 1 ? "" : "s"}
                  </span>
                </motion.div>
              ) : isError ? (
                <motion.button
                  key="retry"
                  type="button"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  onClick={handleRetry}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-medium text-red-600 transition-colors duration-150 hover:text-red-700 focus-visible:outline-none"
                >
                  <RefreshIcon className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </motion.button>
              ) : !isLoading ? (
                <motion.div
                  key="summary"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center gap-2.5 text-[11.5px] text-neutral-400"
                >
                  <span className="tabular-nums">
                    <span className="font-medium text-neutral-800">
                      {activeDays}
                    </span>{" "}
                    active days
                  </span>
                  <span aria-hidden="true" className="text-neutral-200">
                    ·
                  </span>
                  <span className="tabular-nums">
                    <span className="font-medium text-neutral-800">
                      {longestStreak}d
                    </span>{" "}
                    streak
                  </span>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {/* Synchronized Weekly Growth Horizon + 53-Week Leaf Canopy */}
        <LocalScrollHoverArea alignEndOnMount className="w-full">
          <div
            className="inline-flex min-w-max flex-col"
            onMouseLeave={() => setInspected(null)}
          >
            {/* 1. Weekly Botanical Horizon Curve (exact 53-week alignment) */}
            <div
              className="relative mb-1.5"
              style={{
                width: graphWidth,
                height: HORIZON_H,
                marginLeft: DAY_AXIS_W + AXIS_GAP,
              }}
            >
              <svg
                width={graphWidth}
                height={HORIZON_H}
                viewBox={`0 0 ${graphWidth} ${HORIZON_H}`}
                fill="none"
                aria-hidden="true"
                className="overflow-visible"
              >
                <defs>
                  <linearGradient
                    id={horizonGradId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#4E7858" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#4E7858" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Quiet horizontal ground line */}
                <line
                  x1={0}
                  y1={HORIZON_BASE}
                  x2={graphWidth}
                  y2={HORIZON_BASE}
                  stroke="#EFECE6"
                  strokeWidth="1"
                />

                {!isLoading && linePath ? (
                  <>
                    <motion.path
                      key={`area-${total}`}
                      d={areaPath}
                      fill={`url(#${horizonGradId})`}
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.65,
                        delay: reducedMotion ? 0 : 0.1,
                        ease: EASE_OUT,
                      }}
                    />

                    <motion.path
                      key={`line-${total}`}
                      d={linePath}
                      stroke="#4E7858"
                      strokeOpacity="0.72"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={
                        reducedMotion ? false : { pathLength: 0, opacity: 0.4 }
                      }
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.85,
                        ease: EASE_OUT,
                      }}
                    />

                    {/* Subtle terracotta seed resting at the year's highest crest */}
                    {peakPoint && !activeHorizonPoint ? (
                      <motion.circle
                        cx={peakPoint.x}
                        cy={peakPoint.y}
                        r="2.4"
                        fill="#C8684D"
                        initial={reducedMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 0.9 }}
                        transition={{
                          duration: 0.3,
                          delay: reducedMotion ? 0 : 0.55,
                        }}
                      />
                    ) : null}

                    {/* Live spring-gliding horizon crosshair + dot when inspecting a day */}
                    {activeHorizonPoint ? (
                      <motion.g
                        initial={false}
                        animate={{ x: activeHorizonPoint.x }}
                        transition={
                          reducedMotion ? { duration: 0.06 } : TRACKER_SPRING
                        }
                      >
                        <line
                          x1={0}
                          y1={activeHorizonPoint.y}
                          x2={0}
                          y2={HORIZON_BASE + 2}
                          stroke="#C8684D"
                          strokeOpacity="0.35"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                        <motion.circle
                          cx={0}
                          initial={false}
                          animate={{ cy: activeHorizonPoint.y }}
                          transition={
                            reducedMotion ? { duration: 0.06 } : TRACKER_SPRING
                          }
                          r="3"
                          fill="#FFFFFF"
                          stroke="#C8684D"
                          strokeWidth="1.6"
                        />
                      </motion.g>
                    ) : null}
                  </>
                ) : null}
              </svg>
            </div>

            {/* 2. Month Markers */}
            <div
              className="relative mb-1.5 h-3.5"
              style={{
                width: graphWidth,
                marginLeft: DAY_AXIS_W + AXIS_GAP,
              }}
            >
              {monthLabels.map(({ label, week }) => (
                <span
                  key={`${label}-${week}`}
                  className="absolute top-0 text-[10px] font-medium tracking-[0.01em] text-neutral-400"
                  style={{ left: week * COL }}
                >
                  {label}
                </span>
              ))}
            </div>

            {/* 3. Weekday Axis + 53×7 Leaf-Cut Canopy */}
            <div className="flex" style={{ gap: AXIS_GAP }}>
              <div
                className="relative shrink-0 text-[9.5px] text-neutral-400/85"
                style={{ width: DAY_AXIS_W, height: 7 * COL - GAP }}
              >
                {DAY_LABELS.map(({ row, label }) => (
                  <span
                    key={label}
                    className="absolute leading-none"
                    style={{ top: row * COL + 0.5 }}
                  >
                    {label}
                  </span>
                ))}
              </div>

              <div className="relative flex" style={{ gap: GAP }}>
                {grid.map((week, weekIndex) => (
                  <motion.div
                    key={
                      isLoading
                        ? `loading-${weekIndex}`
                        : (week[0]?.key ?? `w-${weekIndex}`)
                    }
                    initial={
                      reducedMotion || isLoading ? false : { opacity: 0, y: 3 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reducedMotion || isLoading
                        ? { duration: 0 }
                        : {
                            duration: 0.32,
                            delay: Math.min(weekIndex * 0.006, 0.32),
                            ease: EASE_OUT,
                          }
                    }
                    className="flex flex-col"
                    style={{ gap: GAP }}
                    data-slot="github-contribution-card-week"
                  >
                    {week.map((cell) => {
                      if (!cell.inRange) {
                        return (
                          <span
                            key={cell.key}
                            aria-hidden="true"
                            style={{ width: CELL_SIZE, height: CELL_SIZE }}
                            className="block"
                          />
                        );
                      }

                      if (isLoading) {
                        return (
                          <motion.span
                            key={cell.key}
                            aria-hidden="true"
                            animate={
                              reducedMotion
                                ? undefined
                                : { opacity: [0.28, 0.85, 0.28] }
                            }
                            transition={{
                              duration: 1.35,
                              repeat: Number.POSITIVE_INFINITY,
                              delay: (weekIndex % 10) * 0.07,
                              ease: "easeInOut",
                            }}
                            style={{ width: CELL_SIZE, height: CELL_SIZE }}
                            className="flex items-center justify-center"
                          >
                            <span className="size-[2.5px] rounded-full bg-[#DCD8CE]" />
                          </motion.span>
                        );
                      }

                      const isCellActive = inspected?.cell.key === cell.key;
                      const isDimmed =
                        filterLevel !== null && cell.level !== filterLevel;

                      return (
                        <button
                          key={cell.key}
                          type="button"
                          aria-label={`${cell.count === 0 ? "No contributions" : `${cell.count} contribution${cell.count === 1 ? "" : "s"}`} on ${formatDateShort(cell.date)}`}
                          onMouseEnter={() => setInspected({ cell, weekIndex })}
                          onFocus={() => setInspected({ cell, weekIndex })}
                          onBlur={() =>
                            setInspected((prev) =>
                              prev?.cell.key === cell.key ? null : prev,
                            )
                          }
                          onClick={() =>
                            setInspected((prev) =>
                              prev?.cell.key === cell.key
                                ? null
                                : { cell, weekIndex },
                            )
                          }
                          style={{ width: CELL_SIZE, height: CELL_SIZE }}
                          className="flex cursor-pointer items-center justify-center p-0 outline-none"
                        >
                          <CanopyMark
                            level={cell.level}
                            active={isCellActive}
                            dimmed={isDimmed}
                          />
                        </button>
                      );
                    })}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </LocalScrollHoverArea>

        {/* Subtle Interactive Bottom Bar — Zero Clutter */}
        <div
          data-slot="github-contribution-card-footer"
          className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[10.5px] text-neutral-400"
        >
          <span className="tabular-nums">
            {peakWeekTotal > 0 && !isLoading
              ? `Peak week · ${peakWeekTotal} contributions`
              : "Hover any day or stage to inspect"}
          </span>

          <div
            className="flex items-center gap-2"
            onMouseLeave={() => setFilterLevel(null)}
          >
            <span>Quiet</span>
            <div className="flex items-center gap-1.5">
              {([0, 1, 2, 3, 4] as ContributionLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-label={`Highlight ${LEVEL_NAMES[level]}`}
                  aria-pressed={filterLevel === level}
                  onMouseEnter={() => setFilterLevel(level)}
                  onFocus={() => setFilterLevel(level)}
                  onBlur={() => setFilterLevel(null)}
                  onClick={() =>
                    setFilterLevel((prev) => (prev === level ? null : level))
                  }
                  className="flex size-3.5 cursor-pointer items-center justify-center p-0 outline-none"
                >
                  <CanopyMark
                    level={level}
                    active={filterLevel === level}
                    dimmed={filterLevel !== null && filterLevel !== level}
                  />
                </button>
              ))}
            </div>
            <span>Bloom</span>
          </div>
        </div>
      </div>
    );
  },
);

GithubContributionCard.displayName = "GithubContributionCard";
