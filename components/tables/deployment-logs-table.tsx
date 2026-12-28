"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
} from "motion/react";

import { cn } from "@/lib/cn";

export type DeploymentState = "Ready" | "Building" | "Failed";
export type DeploymentEnv = "Production" | "Preview";

export interface DeploymentLogRow {
  id: string;
  branch: string;
  commit: string;
  message: string;
  env: DeploymentEnv;
  state: DeploymentState;
  region: string;
  nodeVersion: string;
  cacheHit: string;
  duration: string;
  age: string;
  stages: { installMs: number; buildMs: number; edgeMs: number };
}

export interface DeploymentLogsTableProps {
  deployments?: readonly DeploymentLogRow[];
  className?: string;
}

const DEFAULT_DEPLOYMENTS: readonly DeploymentLogRow[] = [
  {
    id: "dep-904",
    branch: "main",
    commit: "a4f92c1",
    message: "feat: split showcase bundles with next/dynamic",
    env: "Production",
    state: "Building",
    region: "iad1",
    nodeVersion: "22.x",
    cacheHit: "HIT (94%)",
    duration: "38s",
    age: "1m ago",
    stages: { installMs: 9200, buildMs: 22400, edgeMs: 6400 },
  },
  {
    id: "dep-903",
    branch: "main",
    commit: "8c17e4b",
    message: "fix: concentric border radius on mobile form cards",
    env: "Production",
    state: "Ready",
    region: "iad1",
    nodeVersion: "22.x",
    cacheHit: "HIT (98%)",
    duration: "41s",
    age: "24m ago",
    stages: { installMs: 8800, buildMs: 25100, edgeMs: 7100 },
  },
  {
    id: "dep-902",
    branch: "feat/tables",
    commit: "3d01a89",
    message: "chore: add animated checkbox states",
    env: "Preview",
    state: "Ready",
    region: "sfo1",
    nodeVersion: "22.x",
    cacheHit: "HIT (89%)",
    duration: "35s",
    age: "2h ago",
    stages: { installMs: 7400, buildMs: 21200, edgeMs: 6400 },
  },
  {
    id: "dep-901",
    branch: "fix/csp-ads",
    commit: "e19b04d",
    message: "fix: allow fundingchoices in vercel csp",
    env: "Preview",
    state: "Failed",
    region: "fra1",
    nodeVersion: "22.x",
    cacheHit: "MISS",
    duration: "19s",
    age: "5h ago",
    stages: { installMs: 8100, buildMs: 10900, edgeMs: 0 },
  },
];

const ENV_FILTERS: readonly ("All" | DeploymentEnv)[] = [
  "All",
  "Production",
  "Preview",
];

const APPLE_EASE = [0.32, 0.72, 0, 1] as const;
const SEGMENT_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
} as const;

function AnimatedCount({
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
      duration: 0.32,
      ease: APPLE_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value, reducedMotion]);

  return <span className="tabular-nums">{display}</span>;
}

function DuotoneExpandAllIcon({ allOpen }: Readonly<{ allOpen: boolean }>) {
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
        y="2.5"
        width="12"
        height="11"
        rx="2"
        fill="currentColor"
        opacity="0.14"
      />
      {allOpen ? (
        <path
          d="M5.5 10.5 8 8l2.5 2.5M5.5 5.5 8 8l2.5-2.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M5.5 6.5 8 4l2.5 2.5M5.5 9.5 8 12l2.5-2.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function CopyShaButton({
  sha,
  copied,
  onCopy,
  reducedMotion,
}: Readonly<{
  sha: string;
  copied: boolean;
  onCopy: () => void;
  reducedMotion: boolean;
}>) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCopy();
      }}
      aria-label={copied ? `Copied ${sha}` : `Copy commit ${sha}`}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] bg-neutral-100/90 px-2 py-1 font-mono text-[11px] text-neutral-700 transition-colors hover:bg-neutral-200/75"
    >
      <span>{sha}</span>
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.svg
            key="check"
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="text-emerald-600"
          >
            <circle cx="8" cy="8" r="6" fill="currentColor" opacity="0.16" />
            <path
              d="M5 8.2 7 10.2 11 5.8"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        ) : (
          <motion.svg
            key="copy"
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="text-neutral-400"
          >
            <rect
              x="5.5"
              y="5.5"
              width="7.5"
              height="7.5"
              rx="1.5"
              fill="currentColor"
              opacity="0.16"
            />
            <rect
              x="5.5"
              y="5.5"
              width="7.5"
              height="7.5"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.35"
            />
            <path
              d="M10.5 3.5H4.5a1 1 0 0 0-1 1v6"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </button>
  );
}

/**
 * Clean single-surface CI/CD deployment logs table with environment pill filter,
 * Expand-All / Collapse-All control, copyable commit SHAs, and build pipeline bars.
 */
export function DeploymentLogsTable({
  deployments = DEFAULT_DEPLOYMENTS,
  className,
}: DeploymentLogsTableProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [envFilter, setEnvFilter] = useState<"All" | DeploymentEnv>("All");
  const [expandedIds, setExpandedIds] = useState<string[]>(
    DEFAULT_DEPLOYMENTS[0] ? [DEFAULT_DEPLOYMENTS[0].id] : [],
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      envFilter === "All"
        ? deployments
        : deployments.filter((d) => d.env === envFilter),
    [deployments, envFilter],
  );

  const allExpanded =
    visible.length > 0 && visible.every((d) => expandedIds.includes(d.id));

  const toggleRow = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(visible.map((d) => d.id));
    }
  };

  const copyCommit = async (id: string, commit: string) => {
    try {
      await navigator.clipboard?.writeText(commit);
    } catch {
      // Ignore clipboard permission errors in restricted contexts.
    }
    setCopiedId(id);
    globalThis.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1600);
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
            Deployments
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            <AnimatedCount
              value={visible.length}
              reducedMotion={prefersReducedMotion}
            />{" "}
            runs · click a row to inspect build stages
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex w-fit items-center gap-0.5 rounded-[10px] bg-neutral-100/80 p-1">
            {ENV_FILTERS.map((env) => {
              const active = envFilter === env;
              return (
                <button
                  key={env}
                  type="button"
                  onClick={() => setEnvFilter(env)}
                  className={cn(
                    "relative inline-flex h-7 cursor-pointer items-center rounded-[7px] px-2.5 text-xs transition-colors",
                    active
                      ? "font-medium text-neutral-950"
                      : "text-neutral-500 hover:text-neutral-800",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="deploy-env-pill"
                      transition={SEGMENT_SPRING}
                      className="absolute inset-0 rounded-[7px] bg-white shadow-2xs"
                    />
                  ) : null}
                  <span className="relative z-10">{env}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleExpandAll}
            aria-label={allExpanded ? "Collapse all rows" : "Expand all rows"}
            title={allExpanded ? "Collapse all rows" : "Expand all rows"}
            className="inline-flex size-[34px] shrink-0 cursor-pointer items-center justify-center rounded-[9px] bg-neutral-100/90 text-neutral-600 transition-colors hover:bg-neutral-200/75 hover:text-neutral-900"
          >
            <DuotoneExpandAllIcon allOpen={allExpanded} />
          </button>
        </div>
      </div>

      <div className="scrollbar-none overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left whitespace-nowrap">
          <thead>
            <tr className="bg-neutral-50/70 text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              <th scope="col" className="py-2.5 pr-3 pl-2">
                Status
              </th>
              <th scope="col" className="px-3 py-2.5">
                Commit
              </th>
              <th scope="col" className="px-3 py-2.5">
                Branch
              </th>
              <th scope="col" className="px-3 py-2.5">
                Environment
              </th>
              <th scope="col" className="px-3 py-2.5">
                Region
              </th>
              <th scope="col" className="py-2.5 pr-2 pl-3 text-right">
                Duration
              </th>
            </tr>
          </thead>

          <AnimatePresence initial={false} mode="wait">
            <motion.tbody
              key={envFilter}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
              }
              transition={{ duration: 0.22, ease: APPLE_EASE }}
              className="divide-y divide-neutral-100/70 text-[13px]"
            >
              {visible.map((dep) => {
                const totalMs =
                  dep.stages.installMs +
                    dep.stages.buildMs +
                    dep.stages.edgeMs || 1;

                return (
                  <DeploymentRowGroup
                    key={dep.id}
                    dep={dep}
                    isOpen={expandedIds.includes(dep.id)}
                    totalMs={totalMs}
                    copied={copiedId === dep.id}
                    onToggle={() => toggleRow(dep.id)}
                    onCopy={() => copyCommit(dep.id, dep.commit)}
                    reducedMotion={prefersReducedMotion}
                  />
                );
              })}
            </motion.tbody>
          </AnimatePresence>
        </table>
      </div>
    </div>
  );
}

function DeploymentRowGroup({
  dep,
  isOpen,
  totalMs,
  copied,
  onToggle,
  onCopy,
  reducedMotion,
}: Readonly<{
  dep: DeploymentLogRow;
  isOpen: boolean;
  totalMs: number;
  copied: boolean;
  onToggle: () => void;
  onCopy: () => void;
  reducedMotion: boolean;
}>) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={cn(
          "cursor-pointer transition-colors",
          isOpen ? "bg-neutral-50/90" : "bg-white hover:bg-neutral-50/75",
        )}
      >
        <td className="py-3.5 pr-3 pl-2">
          <div className="inline-flex items-center gap-2">
            <span className="relative flex size-2.5 items-center justify-center">
              {dep.state === "Building" && !reducedMotion ? (
                <motion.span
                  animate={{ scale: [1, 1.9], opacity: [0.65, 0] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  className="absolute inset-0 rounded-full bg-amber-400"
                />
              ) : null}
              <span
                className={cn(
                  "relative size-2 rounded-full",
                  dep.state === "Ready"
                    ? "bg-emerald-500"
                    : dep.state === "Building"
                      ? "bg-amber-500"
                      : "bg-rose-500",
                )}
              />
            </span>
            <span className="text-xs font-medium text-neutral-800">
              {dep.state}
            </span>
          </div>
        </td>

        <td className="px-3 py-3.5">
          <div className="flex items-center gap-2">
            <CopyShaButton
              sha={dep.commit}
              copied={copied}
              onCopy={onCopy}
              reducedMotion={reducedMotion}
            />
            <span className="max-w-[240px] truncate text-xs text-neutral-700">
              {dep.message}
            </span>
          </div>
        </td>

        <td className="px-3 py-3.5 font-mono text-xs text-neutral-600">
          {dep.branch}
        </td>

        <td className="px-3 py-3.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              dep.env === "Production"
                ? "bg-blue-50 text-blue-700"
                : "bg-neutral-100 text-neutral-600",
            )}
          >
            {dep.env}
          </span>
        </td>

        <td className="px-3 py-3.5 font-mono text-xs text-neutral-500">
          {dep.region}
        </td>

        <td className="py-3.5 pr-2 pl-3 text-right font-mono text-xs text-neutral-700 tabular-nums">
          {dep.duration} <span className="text-neutral-400">· {dep.age}</span>
        </td>
      </tr>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <tr className="bg-neutral-50/60">
            <td colSpan={6} className="p-0">
              <motion.div
                initial={
                  reducedMotion
                    ? { opacity: 1 }
                    : { height: 0, opacity: 0, y: -4 }
                }
                animate={{ height: "auto", opacity: 1, y: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { height: 0, opacity: 0, y: -4 }
                }
                transition={{ duration: 0.34, ease: APPLE_EASE }}
                className="overflow-hidden"
              >
                <div className="space-y-2.5 px-4 py-3.5">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span className="font-mono uppercase">
                      Build pipeline · Node {dep.nodeVersion} · {dep.cacheHit}
                    </span>
                    <span className="font-mono tabular-nums">
                      Total {(totalMs / 1000).toFixed(1)}s
                    </span>
                  </div>

                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-200/80">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(dep.stages.installMs / totalMs) * 100}%`,
                      }}
                      transition={{ duration: 0.32, ease: APPLE_EASE }}
                      className="h-full bg-neutral-700"
                    />
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(dep.stages.buildMs / totalMs) * 100}%`,
                      }}
                      transition={{ duration: 0.36, ease: APPLE_EASE }}
                      className="h-full bg-blue-500"
                    />
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(dep.stages.edgeMs / totalMs) * 100}%`,
                      }}
                      transition={{ duration: 0.4, ease: APPLE_EASE }}
                      className="h-full bg-emerald-500"
                    />
                  </div>

                  <div className="flex flex-wrap gap-4 font-mono text-[11px] text-neutral-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-neutral-700" />
                      Install {(dep.stages.installMs / 1000).toFixed(1)}s
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-blue-500" />
                      Build {(dep.stages.buildMs / 1000).toFixed(1)}s
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      Edge {(dep.stages.edgeMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                </div>
              </motion.div>
            </td>
          </tr>
        ) : null}
      </AnimatePresence>
    </>
  );
}
