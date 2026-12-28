"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
} from "motion/react";

import { cn } from "@/lib/cn";

export type InvoiceStatus = "Paid" | "Due";

export interface BillingInvoiceRow {
  id: string;
  year: "2026" | "2025";
  date: string;
  plan: string;
  paymentMethod: string;
  tax: number;
  amount: number;
  status: InvoiceStatus;
}

export interface BillingInvoicesTableProps {
  invoices?: readonly BillingInvoiceRow[];
  className?: string;
}

const DEFAULT_INVOICES: readonly BillingInvoiceRow[] = [
  {
    id: "INV-2026-12",
    year: "2026",
    date: "Dec 01, 2026",
    plan: "Pro Workspace · Monthly",
    paymentMethod: "Visa •••• 4242",
    tax: 8.82,
    amount: 49,
    status: "Due",
  },
  {
    id: "INV-2026-11",
    year: "2026",
    date: "Nov 01, 2026",
    plan: "Pro Workspace · Monthly",
    paymentMethod: "Visa •••• 4242",
    tax: 8.82,
    amount: 49,
    status: "Paid",
  },
  {
    id: "INV-2026-10",
    year: "2026",
    date: "Oct 01, 2026",
    plan: "Pro Workspace · Monthly",
    paymentMethod: "Apple Pay",
    tax: 8.82,
    amount: 49,
    status: "Paid",
  },
  {
    id: "INV-2026-09",
    year: "2026",
    date: "Sep 01, 2026",
    plan: "Pro Workspace · Monthly",
    paymentMethod: "Apple Pay",
    tax: 8.82,
    amount: 49,
    status: "Paid",
  },
  {
    id: "INV-2025-12",
    year: "2025",
    date: "Dec 01, 2025",
    plan: "Starter Plan · Monthly",
    paymentMethod: "Visa •••• 4242",
    tax: 5.22,
    amount: 29,
    status: "Paid",
  },
  {
    id: "INV-2025-11",
    year: "2025",
    date: "Nov 01, 2025",
    plan: "Starter Plan · Monthly",
    paymentMethod: "Visa •••• 4242",
    tax: 5.22,
    amount: 29,
    status: "Paid",
  },
];

const YEARS: readonly ("2026" | "2025")[] = ["2026", "2025"];
const APPLE_EASE = [0.32, 0.72, 0, 1] as const;
const SEGMENT_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
} as const;

type DownloadPhase = "idle" | "downloading" | "saved";

function AnimatedDollar({
  value,
  reducedMotion,
}: Readonly<{ value: number; reducedMotion: boolean }>) {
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
      onUpdate: (latest) => setDisplay(latest),
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value, reducedMotion]);

  return <span className="tabular-nums">${display.toFixed(2)}</span>;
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

function DownloadButton({
  invoiceId,
  phase,
  onDownload,
  reducedMotion,
}: Readonly<{
  invoiceId: string;
  phase: DownloadPhase;
  onDownload: () => void;
  reducedMotion: boolean;
}>) {
  return (
    <button
      type="button"
      onClick={onDownload}
      disabled={phase === "downloading"}
      aria-label={`Download PDF for ${invoiceId}`}
      className={cn(
        "inline-flex h-7 min-w-[74px] cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-xs font-medium transition-colors",
        phase === "saved"
          ? "bg-emerald-50 text-emerald-700"
          : "bg-neutral-100/90 text-neutral-700 hover:bg-neutral-200/75",
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {phase === "downloading" ? (
          <motion.span
            key="loading"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.12 }}
            className="inline-flex items-center gap-1.5"
          >
            <motion.span
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
              className="size-3 rounded-full border-2 border-neutral-300 border-t-neutral-700"
            />
            <span>PDF</span>
          </motion.span>
        ) : phase === "saved" ? (
          <motion.span
            key="saved"
            initial={reducedMotion ? false : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: APPLE_EASE }}
            className="inline-flex items-center gap-1"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="6" fill="currentColor" opacity="0.16" />
              <path
                d="M5 8.2 7 10.2 11 5.8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Saved</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={reducedMotion ? false : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: APPLE_EASE }}
            className="inline-flex items-center gap-1.5"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="text-neutral-500"
            >
              <rect
                x="3"
                y="11"
                width="10"
                height="2.5"
                rx="1"
                fill="currentColor"
                opacity="0.18"
              />
              <path
                d="M8 2.5v7.25m0 0-2.75-2.75M8 9.75l2.75-2.75M3.25 12.5h9.5"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>PDF</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/**
 * Clean single-surface SaaS billing ledger with year switcher, animated totals,
 * icon-only column toggle, and stateful PDF download button.
 */
export function BillingInvoicesTable({
  invoices = DEFAULT_INVOICES,
  className,
}: BillingInvoicesTableProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [year, setYear] = useState<"2026" | "2025">("2026");
  const [expandedCols, setExpandedCols] = useState(true);
  const [paidOverrideIds, setPaidOverrideIds] = useState<string[]>([]);
  const [downloadPhase, setDownloadPhase] = useState<
    Record<string, DownloadPhase>
  >({});

  const rows = useMemo(
    () =>
      invoices
        .filter((inv) => inv.year === year)
        .map((inv) =>
          paidOverrideIds.includes(inv.id)
            ? { ...inv, status: "Paid" as const }
            : inv,
        ),
    [invoices, year, paidOverrideIds],
  );

  const totalPaid = rows
    .filter((r) => r.status === "Paid")
    .reduce((sum, r) => sum + r.amount, 0);
  const dueCount = rows.filter((r) => r.status === "Due").length;

  const triggerDownload = (id: string) => {
    setDownloadPhase((prev) => ({ ...prev, [id]: "downloading" }));
    globalThis.setTimeout(() => {
      setDownloadPhase((prev) => ({ ...prev, [id]: "saved" }));
      globalThis.setTimeout(() => {
        setDownloadPhase((prev) => ({ ...prev, [id]: "idle" }));
      }, 1600);
    }, 450);
  };

  return (
    <div
      className={cn(
        "w-full max-w-6xl rounded-2xl bg-white p-4 font-sans md:p-6",
        className,
      )}
    >
      <div className="flex flex-col gap-3 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900">
            Billing &amp; invoices
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Paid in {year}:{" "}
            <span className="font-mono font-medium text-neutral-800">
              <AnimatedDollar
                value={totalPaid}
                reducedMotion={prefersReducedMotion}
              />
            </span>{" "}
            · {rows.length} statements ·{" "}
            <span
              className={cn(
                "font-medium",
                dueCount > 0 ? "text-amber-600" : "text-emerald-600",
              )}
            >
              {dueCount > 0 ? `${dueCount} due` : "All settled"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex w-fit items-center gap-0.5 rounded-[10px] bg-neutral-100/80 p-1">
            {YEARS.map((y) => {
              const active = year === y;
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYear(y)}
                  className={cn(
                    "relative inline-flex h-7 cursor-pointer items-center rounded-[7px] px-3 font-mono text-xs transition-colors",
                    active
                      ? "font-semibold text-neutral-950"
                      : "text-neutral-500 hover:text-neutral-800",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="billing-year-pill"
                      transition={SEGMENT_SPRING}
                      className="absolute inset-0 rounded-[7px] bg-white shadow-2xs"
                    />
                  ) : null}
                  <span className="relative z-10">{y}</span>
                </button>
              );
            })}
          </div>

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
        </div>
      </div>

      <div className="scrollbar-none overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left whitespace-nowrap">
          <thead>
            <tr className="bg-neutral-50/70 text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              <th scope="col" className="py-2.5 pr-3 pl-2">
                Invoice
              </th>
              <th scope="col" className="px-3 py-2.5">
                Date
              </th>
              <th scope="col" className="px-3 py-2.5">
                Status
              </th>
              {expandedCols ? (
                <>
                  <th scope="col" className="px-3 py-2.5">
                    Plan
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Method
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Tax
                  </th>
                </>
              ) : null}
              <th scope="col" className="px-3 py-2.5 text-right">
                Amount
              </th>
              <th scope="col" className="py-2.5 pr-2 pl-3 text-right">
                Receipt
              </th>
            </tr>
          </thead>

          <AnimatePresence initial={false} mode="wait">
            <motion.tbody
              key={year}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
              }
              transition={{ duration: 0.22, ease: APPLE_EASE }}
              className="divide-y divide-neutral-100/70 text-[13px]"
            >
              {rows.map((inv) => {
                const phase = downloadPhase[inv.id] ?? "idle";

                return (
                  <tr
                    key={inv.id}
                    className="bg-white transition-colors duration-150 hover:bg-neutral-50/75"
                  >
                    <td className="py-3.5 pr-3 pl-2 font-mono text-xs font-medium text-neutral-900">
                      {inv.id}
                    </td>
                    <td className="px-3 py-3.5 text-xs text-neutral-500">
                      {inv.date}
                    </td>
                    <td className="px-3 py-3.5">
                      {inv.status === "Due" ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPaidOverrideIds((prev) => [...prev, inv.id])
                          }
                          className="inline-flex cursor-pointer items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 transition-colors hover:bg-amber-100"
                        >
                          Due · Pay now
                        </button>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                          Paid
                        </span>
                      )}
                    </td>
                    {expandedCols ? (
                      <>
                        <td className="px-3 py-3.5 text-xs font-medium text-neutral-700">
                          {inv.plan}
                        </td>
                        <td className="px-3 py-3.5 text-xs text-neutral-500">
                          {inv.paymentMethod}
                        </td>
                        <td className="px-3 py-3.5 text-right font-mono text-xs text-neutral-500 tabular-nums">
                          ${inv.tax.toFixed(2)}
                        </td>
                      </>
                    ) : null}
                    <td className="px-3 py-3.5 text-right font-mono text-xs font-semibold text-neutral-900 tabular-nums">
                      ${inv.amount.toFixed(2)}
                    </td>
                    <td className="py-3.5 pr-2 pl-3 text-right">
                      <DownloadButton
                        invoiceId={inv.id}
                        phase={phase}
                        onDownload={() => triggerDownload(inv.id)}
                        reducedMotion={prefersReducedMotion}
                      />
                    </td>
                  </tr>
                );
              })}
            </motion.tbody>
          </AnimatePresence>
        </table>
      </div>
    </div>
  );
}
