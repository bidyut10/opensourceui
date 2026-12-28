"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

export type WorkspaceRole = "Owner" | "Admin" | "Editor" | "Viewer";

export interface TeamMemberRow {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: WorkspaceRole;
  twoFactor: boolean;
  status: "Active" | "Invited";
  permissions: string;
  lastSeen: string;
}

export interface TeamPermissionsTableProps {
  members?: readonly TeamMemberRow[];
  className?: string;
}

const DEFAULT_MEMBERS: readonly TeamMemberRow[] = [
  {
    id: "mem-1",
    name: "Bidyut Kundu",
    email: "bidyut@opensourceui.in",
    avatar: "/images/avatars/profile-picture.webp",
    role: "Owner",
    twoFactor: true,
    status: "Active",
    permissions: "Full billing & admin",
    lastSeen: "Online",
  },
  {
    id: "mem-2",
    name: "Maya Lin",
    email: "maya@opensourceui.in",
    avatar: "/images/avatars/woman.webp",
    role: "Admin",
    twoFactor: true,
    status: "Active",
    permissions: "Deploy & manage keys",
    lastSeen: "18m ago",
  },
  {
    id: "mem-3",
    name: "Theo Park",
    email: "theo@opensourceui.in",
    avatar: "/images/avatars/profile-picture.webp",
    role: "Editor",
    twoFactor: false,
    status: "Active",
    permissions: "Edit components",
    lastSeen: "2h ago",
  },
  {
    id: "mem-4",
    name: "Clara Novak",
    email: "clara@opensourceui.in",
    avatar: "/images/avatars/woman.webp",
    role: "Viewer",
    twoFactor: false,
    status: "Invited",
    permissions: "Read-only preview",
    lastSeen: "Pending",
  },
];

const ROLES: readonly WorkspaceRole[] = ["Owner", "Admin", "Editor", "Viewer"];
const APPLE_EASE = [0.32, 0.72, 0, 1] as const;
const SEGMENT_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
} as const;

const GOOEY_THUMB = {
  blur: 2.6,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10",
  filterPad: 12,
  travel: 22,
  pressLean: 2.5,
} as const;

const LEAD_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 22,
  mass: 0.72,
};

const TRAIL_SPRING = {
  type: "spring" as const,
  stiffness: 255,
  damping: 23,
  mass: 0.95,
};

function GooeyLiquidSwitch({
  checked,
  onChange,
  label,
  reducedMotion,
}: Readonly<{
  checked: boolean;
  onChange: () => void;
  label: string;
  reducedMotion: boolean;
}>) {
  const [pressed, setPressed] = useState(false);
  const safeId = useId().replace(/:/g, "");
  const filterId = `table-switch-goo-${safeId}`;

  const baseX = checked ? GOOEY_THUMB.travel : 0;
  const leadX = pressed
    ? checked
      ? baseX - GOOEY_THUMB.pressLean
      : baseX + GOOEY_THUMB.pressLean
    : baseX;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className={cn(
        "relative inline-flex h-[26px] w-[48px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 outline-none",
        checked ? "bg-emerald-500" : "bg-neutral-200",
      )}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id={filterId}
            x="-25%"
            y="-40%"
            width="150%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={GOOEY_THUMB.blur}
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values={GOOEY_THUMB.matrix}
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      <span
        aria-hidden="true"
        style={{ inset: -GOOEY_THUMB.filterPad }}
        className="pointer-events-none absolute z-10 [filter:drop-shadow(0_2px_4px_rgba(15,23,42,0.16))]"
      >
        <span
          className="relative block h-full w-full"
          style={{
            padding: GOOEY_THUMB.filterPad,
            filter: reducedMotion ? undefined : `url(#${filterId})`,
          }}
        >
          <span className="relative block h-full w-full">
            {!reducedMotion && (
              <motion.span
                initial={false}
                animate={{ x: baseX }}
                transition={TRAIL_SPRING}
                style={{ top: 5.5, left: 5.5, willChange: "transform" }}
                className="absolute block size-[15px] rounded-full bg-white"
              />
            )}
            <motion.span
              initial={false}
              animate={{ x: leadX }}
              transition={
                reducedMotion
                  ? { duration: 0.12, ease: "easeOut" }
                  : LEAD_SPRING
              }
              style={{ top: 3.5, left: 3.5, willChange: "transform" }}
              className="absolute block size-[19px] rounded-full bg-white"
            />
          </span>
        </span>
      </span>
    </button>
  );
}

function DuotoneCheckIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-neutral-900"
    >
      <circle cx="8" cy="8" r="6" fill="currentColor" opacity="0.14" />
      <path
        d="M5.25 8.25 7 10l3.75-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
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

function RoleDropdown({
  value,
  onChange,
  memberName,
  reducedMotion,
}: Readonly<{
  value: WorkspaceRole;
  onChange: (next: WorkspaceRole) => void;
  memberName: string;
  reducedMotion: boolean;
}>) {
  const [open, setOpen] = useState(false);
  const [hoveredRole, setHoveredRole] = useState<WorkspaceRole | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change role for ${memberName}`}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-neutral-100/90 px-2.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-200/75"
      >
        <span>{value}</span>
        <motion.svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.14 }}
          className="text-neutral-400"
        >
          <path
            d="M4.5 6.5 8 10l3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="listbox"
            aria-label={`Roles for ${memberName}`}
            initial={
              reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }
            }
            transition={{ duration: 0.22, ease: APPLE_EASE }}
            className="absolute right-0 z-30 mt-1.5 w-32 rounded-[10px] bg-white p-1 shadow-[0_14px_32px_rgba(15,23,42,0.12)]"
          >
            {ROLES.map((role) => {
              const selected = role === value;
              const isHighlighted = hoveredRole
                ? hoveredRole === role
                : selected;
              return (
                <button
                  key={role}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setHoveredRole(role)}
                  onMouseLeave={() => setHoveredRole(null)}
                  onClick={() => {
                    onChange(role);
                    setOpen(false);
                  }}
                  className={cn(
                    "relative flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left text-xs transition-colors",
                    selected
                      ? "font-medium text-neutral-950"
                      : "text-neutral-600 hover:text-neutral-950",
                  )}
                >
                  {isHighlighted ? (
                    <motion.span
                      layoutId={`role-hover-${memberName}`}
                      transition={SEGMENT_SPRING}
                      className="absolute inset-0 rounded-[7px] bg-neutral-100"
                    />
                  ) : null}
                  <span className="relative z-10">{role}</span>
                  {selected ? (
                    <span className="relative z-10">
                      <DuotoneCheckIcon />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * Clean single-surface workspace RBAC table with real avatars, gooey liquid 2FA switches,
 * spring role dropdowns, and icon-only column expansion.
 */
export function TeamPermissionsTable({
  members = DEFAULT_MEMBERS,
  className,
}: TeamPermissionsTableProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [rows, setRows] = useState<TeamMemberRow[]>(() => [...members]);
  const [expandedCols, setExpandedCols] = useState(true);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const updateRole = (id: string, role: WorkspaceRole) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, role } : row)),
    );
  };

  const toggleTwoFactor = (id: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, twoFactor: !row.twoFactor } : row,
      ),
    );
  };

  const removeMember = (id: string) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
    setConfirmRemoveId(null);
  };

  return (
    <div
      className={cn(
        "w-full max-w-6xl rounded-2xl bg-white p-4 font-sans md:p-6",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 pb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900">
            Team &amp; permissions
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            {rows.length} members · manage workspace roles &amp; 2FA
          </p>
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

      <div className="scrollbar-none overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left whitespace-nowrap">
          <thead>
            <tr className="bg-neutral-50/70 text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              <th scope="col" className="py-2.5 pr-3 pl-2">
                Member
              </th>
              <th scope="col" className="px-3 py-2.5">
                Status
              </th>
              <th scope="col" className="px-3 py-2.5">
                2FA
              </th>
              <th scope="col" className="px-3 py-2.5">
                Role
              </th>
              {expandedCols ? (
                <>
                  <th scope="col" className="px-3 py-2.5">
                    Permissions
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Last seen
                  </th>
                </>
              ) : null}
              <th scope="col" className="py-2.5 pr-2 pl-3 text-right">
                Access
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100/70 text-[13px]">
            <AnimatePresence initial={false}>
              {rows.map((member) => {
                const isConfirming = confirmRemoveId === member.id;

                return (
                  <motion.tr
                    key={member.id}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: -10 }
                    }
                    transition={{ duration: 0.24, ease: APPLE_EASE }}
                    className="bg-white transition-colors hover:bg-neutral-50/75"
                  >
                    <td className="py-3.5 pr-3 pl-2">
                      <div className="flex items-center gap-2.5">
                        <Image
                          src={member.avatar}
                          alt={member.name}
                          width={32}
                          height={32}
                          className="size-8 shrink-0 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-neutral-900">
                            {member.name}
                          </div>
                          <div className="truncate text-xs text-neutral-500">
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          member.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700",
                        )}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <GooeyLiquidSwitch
                        checked={member.twoFactor}
                        onChange={() => toggleTwoFactor(member.id)}
                        label={`Toggle two-factor auth for ${member.name}`}
                        reducedMotion={prefersReducedMotion}
                      />
                    </td>

                    <td className="px-3 py-3.5">
                      <RoleDropdown
                        value={member.role}
                        onChange={(role) => updateRole(member.id, role)}
                        memberName={member.name}
                        reducedMotion={prefersReducedMotion}
                      />
                    </td>

                    {expandedCols ? (
                      <>
                        <td className="px-3 py-3.5 text-xs text-neutral-600">
                          {member.permissions}
                        </td>
                        <td className="px-3 py-3.5 text-xs text-neutral-500">
                          {member.lastSeen}
                        </td>
                      </>
                    ) : null}

                    <td className="py-3.5 pr-2 pl-3 text-right">
                      <AnimatePresence mode="wait" initial={false}>
                        {isConfirming ? (
                          <motion.div
                            key="confirm"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, scale: 0.95 }
                            }
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.12 }}
                            className="inline-flex items-center gap-1"
                          >
                            <button
                              type="button"
                              onClick={() => removeMember(member.id)}
                              className="h-7 cursor-pointer rounded-[7px] bg-rose-600 px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-rose-700"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(null)}
                              className="h-7 cursor-pointer rounded-[7px] bg-neutral-100 px-2 text-[11px] text-neutral-600 hover:bg-neutral-200"
                            >
                              Cancel
                            </button>
                          </motion.div>
                        ) : (
                          <motion.button
                            key="remove"
                            type="button"
                            initial={
                              prefersReducedMotion ? false : { opacity: 0 }
                            }
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setConfirmRemoveId(member.id)}
                            className="h-7 cursor-pointer rounded-[7px] px-2.5 text-xs text-neutral-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                          >
                            Remove
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
