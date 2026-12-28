"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
} from "motion/react";

import { cn } from "@/lib/cn";

export type AnalyticsRowStatus = "Active" | "Trial" | "Paused";

export interface AnalyticsCustomerRow {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: "Pro" | "Team" | "Starter";
  status: AnalyticsRowStatus;
  mrr: number;
  seats: number;
  seatLimit: number;
  region: string;
  lastActive: string;
}

export interface AnalyticsDataTableProps {
  rows?: readonly AnalyticsCustomerRow[];
  pageSize?: number;
  className?: string;
}

type SortKey = "name" | "mrr" | "seats";
type SortDir = "asc" | "desc";

const DEFAULT_ROWS: readonly AnalyticsCustomerRow[] = [
  {
    id: "cus-01",
    name: "Elena Vance",
    email: "elena@northstar.dev",
    avatar: "/images/avatars/woman.webp",
    plan: "Team",
    status: "Active",
    mrr: 240,
    seats: 12,
    seatLimit: 15,
    region: "us-east-1",
    lastActive: "2m ago",
  },
  {
    id: "cus-02",
    name: "Marcus Chen",
    email: "marcus@kinetix.io",
    avatar: "/images/avatars/profile-picture.webp",
    plan: "Pro",
    status: "Active",
    mrr: 79,
    seats: 4,
    seatLimit: 5,
    region: "ap-south-1",
    lastActive: "14m ago",
  },
  {
    id: "cus-03",
    name: "Sora Takahashi",
    email: "sora@atelier.jp",
    avatar: "/images/avatars/woman.webp",
    plan: "Team",
    status: "Trial",
    mrr: 180,
    seats: 9,
    seatLimit: 15,
    region: "ap-northeast-1",
    lastActive: "1h ago",
  },
  {
    id: "cus-04",
    name: "Liam O'Connor",
    email: "liam@cobaltlabs.co",
    avatar: "/images/avatars/profile-picture.webp",
    plan: "Starter",
    status: "Paused",
    mrr: 29,
    seats: 2,
    seatLimit: 3,
    region: "eu-west-1",
    lastActive: "3d ago",
  },
  {
    id: "cus-05",
    name: "Priya Nair",
    email: "priya@vergecloud.in",
    avatar: "/images/avatars/woman.webp",
    plan: "Team",
    status: "Active",
    mrr: 320,
    seats: 16,
    seatLimit: 20,
    region: "ap-south-1",
    lastActive: "Just now",
  },
  {
    id: "cus-06",
    name: "Jonas Lindqvist",
    email: "jonas@nordicpay.se",
    avatar: "/images/avatars/profile-picture.webp",
    plan: "Pro",
    status: "Active",
    mrr: 79,
    seats: 5,
    seatLimit: 5,
    region: "eu-north-1",
    lastActive: "42m ago",
  },
  {
    id: "cus-07",
    name: "Camille Laurent",
    email: "camille@lumiere.fr",
    avatar: "/images/avatars/woman.webp",
    plan: "Starter",
    status: "Trial",
    mrr: 29,
    seats: 1,
    seatLimit: 3,
    region: "eu-west-3",
    lastActive: "5h ago",
  },
  {
    id: "cus-08",
    name: "Devon Brooks",
    email: "devon@gridline.app",
    avatar: "/images/avatars/profile-picture.webp",
    plan: "Team",
    status: "Active",
    mrr: 240,
    seats: 11,
    seatLimit: 15,
    region: "us-west-2",
    lastActive: "19m ago",
  },
];

const APPLE_EASE = [0.32, 0.72, 0, 1] as const;
const SEGMENT_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
} as const;

const STATUS_BADGE: Record<AnalyticsRowStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700",
  Trial: "bg-amber-50 text-amber-700",
  Paused: "bg-neutral-100 text-neutral-600",
};

function AnimatedNumber({
  value,
  prefix = "",
  reducedMotion,
}: Readonly<{ value: number; prefix?: string; reducedMotion: boolean }>) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (reducedMotion) {
      prevRef.current = value;
      const frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }

    const controls = animate(prevRef.current, value, {
      duration: 0.36,
      ease: APPLE_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value, reducedMotion]);

  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString("en-US")}
    </span>
  );
}

function DuotoneSearchIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="8.75" cy="8.75" r="5.5" fill="currentColor" opacity="0.16" />
      <circle
        cx="8.75"
        cy="8.75"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="m13 13 3.75 3.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DuotoneClearIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="8" cy="8" r="6" fill="currentColor" opacity="0.14" />
      <path
        d="m5.75 5.75 4.5 4.5m0-4.5-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DuotoneColumnsIcon({ expanded }: Readonly<{ expanded: boolean }>) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="3"
        width="12"
        height="10"
        rx="2"
        fill="currentColor"
        opacity="0.14"
      />
      {expanded ? (
        <path
          d="M13 3 9.5 6.5M9.5 3.5V6.5H12.5M3 13l3.5-3.5M6.5 12.5V9.5H3.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M9.5 6.5 13 3M10 3h3v3M6.5 9.5 3 13M6 13H3v-3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function SortArrowIcon({
  active,
  direction,
}: Readonly<{ active: boolean; direction: SortDir }>) {
  return (
    <motion.svg
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      animate={{
        rotate: active && direction === "desc" ? 180 : 0,
        opacity: active ? 1 : 0.35,
      }}
      transition={{ duration: 0.18, ease: APPLE_EASE }}
      className="shrink-0"
    >
      <path
        d="M8 4v8m0-8-2.75 2.75M8 4l2.75 2.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

function AnimatedCheckbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  reducedMotion,
}: Readonly<{
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  label: string;
  reducedMotion: boolean;
}>) {
  const active = checked || indeterminate;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative inline-flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-150 outline-none",
        active
          ? "bg-neutral-800 text-white"
          : "bg-neutral-100 text-transparent hover:bg-neutral-200/80",
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {indeterminate ? (
          <motion.svg
            key="mixed"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
            initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.12 }}
          >
            <path
              d="M2.5 6h7"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </motion.svg>
        ) : checked ? (
          <motion.svg
            key="checked"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
            initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.12 }}
          >
            <motion.path
              d="M2.5 6.2 4.8 8.5 9.5 3.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reducedMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.24, ease: APPLE_EASE }}
            />
          </motion.svg>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

/**
 * Clean single-surface SaaS customer subscriptions table with expanding search,
 * column visibility toggle, animated SVG checkboxes, and snappy pagination.
 */
export function AnalyticsDataTable({
  rows = DEFAULT_ROWS,
  pageSize = 5,
  className,
}: AnalyticsDataTableProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("mrr");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [expandedCols, setExpandedCols] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [archivedIds, setArchivedIds] = useState<string[]>([]);
  const [exportedOnce, setExportedOnce] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const openSearch = () => {
    setSearchOpen(true);
    requestAnimationFrame(() => searchInputRef.current?.focus());
  };

  const closeSearch = () => {
    setQuery("");
    setPage(1);
    setSearchOpen(false);
  };

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((row) => !archivedIds.includes(row.id))
      .filter(
        (row) =>
          !q ||
          row.name.toLowerCase().includes(q) ||
          row.email.toLowerCase().includes(q) ||
          row.plan.toLowerCase().includes(q) ||
          row.region.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const cmp =
          sortKey === "name"
            ? a.name.localeCompare(b.name)
            : a[sortKey] - b[sortKey];
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [rows, archivedIds, query, sortKey, sortDir]);

  const totalMrr = useMemo(
    () => visibleRows.reduce((sum, r) => sum + r.mrr, 0),
    [visibleRows],
  );

  const totalPages = Math.max(1, Math.ceil(visibleRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = visibleRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const pageIds = pageRows.map((r) => r.id);
  const allOnPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const someOnPageSelected =
    !allOnPageSelected && pageIds.some((id) => selectedIds.includes(id));

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
    setPage(1);
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const togglePageAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const archiveSelected = () => {
    setArchivedIds((prev) => [...prev, ...selectedIds]);
    setSelectedIds([]);
  };

  const handleExport = () => {
    setExportedOnce(true);
    globalThis.setTimeout(() => setExportedOnce(false), 1800);
  };

  return (
    <div
      className={cn(
        "relative w-full max-w-6xl rounded-2xl bg-white p-4 font-sans md:p-6",
        className,
      )}
    >
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-3 pb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900">
            Customer subscriptions
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            <AnimatedNumber
              value={visibleRows.length}
              reducedMotion={prefersReducedMotion}
            />{" "}
            accounts ·{" "}
            <span className="font-mono font-medium text-neutral-700">
              <AnimatedNumber
                value={totalMrr}
                prefix="$"
                reducedMotion={prefersReducedMotion}
              />
              /mo
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Expandable search pill */}
          <motion.div
            animate={{ width: searchOpen ? 220 : 34 }}
            transition={SEGMENT_SPRING}
            className="flex h-[34px] items-center overflow-hidden rounded-[9px] bg-neutral-100/90"
          >
            <button
              type="button"
              onClick={searchOpen ? undefined : openSearch}
              aria-label="Search accounts"
              className="inline-flex size-[34px] shrink-0 cursor-pointer items-center justify-center text-neutral-500 transition-colors hover:text-neutral-900"
            >
              <DuotoneSearchIcon />
            </button>

            {searchOpen ? (
              <>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search..."
                  aria-label="Search customer subscriptions"
                  className="w-full min-w-0 bg-transparent pr-1 text-xs text-neutral-900 outline-none placeholder:text-neutral-400"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:text-neutral-800"
                >
                  <DuotoneClearIcon />
                </button>
              </>
            ) : null}
          </motion.div>

          {/* Icon-only Expand / Compact columns trigger */}
          <button
            type="button"
            onClick={() => setExpandedCols((prev) => !prev)}
            aria-expanded={expandedCols}
            aria-label={expandedCols ? "Compact columns" : "Expand columns"}
            title={expandedCols ? "Compact columns" : "Expand columns"}
            className="hidden size-[34px] shrink-0 cursor-pointer items-center justify-center rounded-[9px] bg-neutral-100/90 text-neutral-600 transition-colors hover:bg-neutral-200/75 hover:text-neutral-900 md:inline-flex"
          >
            <DuotoneColumnsIcon expanded={expandedCols} />
          </button>

          {archivedIds.length > 0 ? (
            <button
              type="button"
              onClick={() => setArchivedIds([])}
              className="h-[34px] shrink-0 cursor-pointer rounded-[9px] bg-neutral-100/90 px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200/75"
            >
              Restore ({archivedIds.length})
            </button>
          ) : null}
        </div>
      </div>

      {/* Table */}
      <div className="scrollbar-none overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left whitespace-nowrap">
          <thead>
            <tr className="bg-neutral-50/70 text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              <th scope="col" className="w-10 py-2.5 pr-2 pl-2">
                <AnimatedCheckbox
                  checked={allOnPageSelected}
                  indeterminate={someOnPageSelected}
                  onChange={togglePageAll}
                  label="Select all visible rows"
                  reducedMotion={prefersReducedMotion}
                />
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "name"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => toggleSort("name")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-neutral-500 uppercase transition-colors hover:text-neutral-900"
                >
                  <span>Customer</span>
                  <SortArrowIcon
                    active={sortKey === "name"}
                    direction={sortDir}
                  />
                </button>
              </th>
              <th scope="col" className="px-3 py-2.5">
                Status
              </th>
              <th
                scope="col"
                aria-sort={
                  sortKey === "seats"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => toggleSort("seats")}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-neutral-500 uppercase transition-colors hover:text-neutral-900"
                >
                  <span>Seats</span>
                  <SortArrowIcon
                    active={sortKey === "seats"}
                    direction={sortDir}
                  />
                </button>
              </th>
              {expandedCols ? (
                <>
                  <th scope="col" className="px-3 py-2.5">
                    Plan
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Region
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Last active
                  </th>
                </>
              ) : null}
              <th
                scope="col"
                aria-sort={
                  sortKey === "mrr"
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                className="py-2.5 pr-2 pl-3 text-right"
              >
                <button
                  type="button"
                  onClick={() => toggleSort("mrr")}
                  className="ml-auto inline-flex cursor-pointer items-center gap-1.5 font-medium text-neutral-500 uppercase transition-colors hover:text-neutral-900"
                >
                  <span>MRR</span>
                  <SortArrowIcon
                    active={sortKey === "mrr"}
                    direction={sortDir}
                  />
                </button>
              </th>
            </tr>
          </thead>

          <AnimatePresence initial={false} mode="wait">
            <motion.tbody
              key={`${safePage}-${sortKey}-${sortDir}-${query}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
              }
              transition={{ duration: 0.22, ease: APPLE_EASE }}
              className="divide-y divide-neutral-100/70 text-[13px]"
            >
              {pageRows.length > 0 ? (
                pageRows.map((row) => {
                  const isSelected = selectedIds.includes(row.id);

                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        "transition-colors duration-150",
                        isSelected
                          ? "bg-neutral-50"
                          : "bg-white hover:bg-neutral-50/75",
                      )}
                    >
                      <td className="py-3.5 pr-2 pl-2">
                        <AnimatedCheckbox
                          checked={isSelected}
                          onChange={() => toggleRow(row.id)}
                          label={`Select ${row.name}`}
                          reducedMotion={prefersReducedMotion}
                        />
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <Image
                            src={row.avatar}
                            alt={row.name}
                            width={32}
                            height={32}
                            className="size-8 shrink-0 rounded-full object-cover"
                          />
                          <div className="min-w-0">
                            <div className="truncate font-medium text-neutral-900">
                              {row.name}
                            </div>
                            <div className="truncate text-xs text-neutral-500">
                              {row.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                            STATUS_BADGE[row.status],
                          )}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium text-neutral-700 tabular-nums">
                            {row.seats}/{row.seatLimit}
                          </span>
                          <span className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-neutral-100 md:inline-block">
                            <span
                              style={{
                                width: `${Math.min(100, (row.seats / row.seatLimit) * 100)}%`,
                              }}
                              className="block h-full rounded-full bg-neutral-700 transition-[width] duration-300"
                            />
                          </span>
                        </div>
                      </td>
                      {expandedCols ? (
                        <>
                          <td className="px-3 py-3.5 text-xs font-medium text-neutral-700">
                            {row.plan}
                          </td>
                          <td className="px-3 py-3.5 font-mono text-xs text-neutral-500">
                            {row.region}
                          </td>
                          <td className="px-3 py-3.5 text-xs text-neutral-500">
                            {row.lastActive}
                          </td>
                        </>
                      ) : null}
                      <td className="py-3.5 pr-2 pl-3 text-right font-mono text-xs font-semibold text-neutral-900 tabular-nums">
                        ${row.mrr}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr key="empty">
                  <td
                    colSpan={expandedCols ? 8 : 5}
                    className="py-10 text-center text-xs text-neutral-500"
                  >
                    No matching accounts found.
                  </td>
                </tr>
              )}
            </motion.tbody>
          </AnimatePresence>
        </table>
      </div>

      {/* Pagination footer */}
      <div className="mt-4 flex items-center justify-between gap-3 pt-1">
        <p className="text-xs text-neutral-500">
          Page <span className="font-medium text-neutral-900">{safePage}</span>{" "}
          of {totalPages}
        </p>

        <div className="flex items-center gap-1 rounded-[10px] bg-neutral-100/80 p-1">
          {Array.from({ length: totalPages }, (_, index) => {
            const pageNum = index + 1;
            const active = pageNum === safePage;

            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => setPage(pageNum)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-[7px] px-2 font-mono text-xs transition-colors",
                  active
                    ? "font-semibold text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-800",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="analytics-table-page-pill"
                    transition={SEGMENT_SPRING}
                    className="absolute inset-0 rounded-[7px] bg-white shadow-2xs"
                  />
                ) : null}
                <span className="relative z-10">{pageNum}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating bulk selection bar */}
      <AnimatePresence>
        {selectedIds.length > 0 ? (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.98 }
            }
            transition={{ duration: 0.24, ease: APPLE_EASE }}
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-100/90 px-3.5 py-2"
          >
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-white px-1.5 font-mono text-[11px] font-semibold text-neutral-900 shadow-2xs">
                {selectedIds.length}
              </span>
              <span className="text-neutral-600">selected</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExport}
                className="h-7 cursor-pointer rounded-[8px] bg-neutral-800 px-2.5 text-xs font-medium text-white transition-colors hover:bg-neutral-900"
              >
                {exportedOnce ? "Exported CSV" : "Export CSV"}
              </button>
              <button
                type="button"
                onClick={archiveSelected}
                className="h-7 cursor-pointer rounded-[8px] bg-rose-50 px-2.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100"
              >
                Archive
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="h-7 cursor-pointer rounded-[8px] px-2 text-xs text-neutral-500 transition-colors hover:text-neutral-900"
              >
                Clear
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
