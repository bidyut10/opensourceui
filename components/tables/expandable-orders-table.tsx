"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
} from "motion/react";

import { cn } from "@/lib/cn";

export type OrderStatus = "Paid" | "Processing" | "Refunded";

export interface OrderLineItem {
  name: string;
  qty: number;
  price: number;
}

export interface OrderRecord {
  id: string;
  customer: string;
  date: string;
  status: OrderStatus;
  payment: string;
  shippingTo: string;
  carrier: string;
  total: number;
  items: readonly OrderLineItem[];
}

export interface ExpandableOrdersTableProps {
  orders?: readonly OrderRecord[];
  className?: string;
}

const DEFAULT_ORDERS: readonly OrderRecord[] = [
  {
    id: "ORD-8492",
    customer: "Aarav Mehta",
    date: "Dec 27, 2026",
    status: "Paid",
    payment: "Visa •••• 4242",
    shippingTo: "Bengaluru, IN",
    carrier: "BlueDart Air",
    total: 184,
    items: [
      { name: "Workbench Desk Mat (Slate)", qty: 1, price: 64 },
      { name: "Anodized Keycap Set", qty: 1, price: 120 },
    ],
  },
  {
    id: "ORD-8491",
    customer: "Hannah Kim",
    date: "Dec 26, 2026",
    status: "Processing",
    payment: "Mastercard •••• 8819",
    shippingTo: "Seattle, US",
    carrier: "UPS Express",
    total: 249,
    items: [
      { name: "Aluminum Monitor Stand", qty: 1, price: 199 },
      { name: "Braided USB-C Cable (2m)", qty: 2, price: 25 },
    ],
  },
  {
    id: "ORD-8489",
    customer: "Lucas Meyer",
    date: "Dec 24, 2026",
    status: "Paid",
    payment: "Apple Pay",
    shippingTo: "Berlin, DE",
    carrier: "DHL Paket",
    total: 92,
    items: [{ name: "Studio Task Lamp", qty: 1, price: 92 }],
  },
  {
    id: "ORD-8486",
    customer: "Nadia Rossi",
    date: "Dec 21, 2026",
    status: "Refunded",
    payment: "Visa •••• 1004",
    shippingTo: "Milan, IT",
    carrier: "FedEx Priority",
    total: 145,
    items: [{ name: "Mechanical Numpad", qty: 1, price: 145 }],
  },
];

const FILTERS: readonly ("All" | OrderStatus)[] = [
  "All",
  "Paid",
  "Processing",
  "Refunded",
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  Paid: "bg-emerald-50 text-emerald-700",
  Processing: "bg-amber-50 text-amber-700",
  Refunded: "bg-rose-50 text-rose-700",
};

const APPLE_EASE = [0.32, 0.72, 0, 1] as const;
const SEGMENT_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
} as const;

function AnimatedCurrency({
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
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value, reducedMotion]);

  return (
    <span className="tabular-nums">${display.toLocaleString("en-US")}</span>
  );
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

function ChevronIcon({ open }: Readonly<{ open: boolean }>) {
  return (
    <motion.svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      animate={{ rotate: open ? 90 : 0 }}
      transition={SEGMENT_SPRING}
      className="shrink-0 text-neutral-500"
    >
      <path
        d="M6.5 5 9.5 8l-3 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

/**
 * Clean single-surface expandable orders table with light filter tabs,
 * Expand-All / Collapse-All control, and smooth accordion line-item drawers.
 */
export function ExpandableOrdersTable({
  orders = DEFAULT_ORDERS,
  className,
}: ExpandableOrdersTableProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [filter, setFilter] = useState<"All" | OrderStatus>("All");
  const [expandedIds, setExpandedIds] = useState<string[]>(
    DEFAULT_ORDERS[0] ? [DEFAULT_ORDERS[0].id] : [],
  );

  const filteredOrders = useMemo(
    () =>
      filter === "All" ? orders : orders.filter((o) => o.status === filter),
    [orders, filter],
  );

  const filteredVolume = useMemo(
    () => filteredOrders.reduce((sum, o) => sum + o.total, 0),
    [filteredOrders],
  );

  const allExpanded =
    filteredOrders.length > 0 &&
    filteredOrders.every((o) => expandedIds.includes(o.id));

  const toggleRow = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(filteredOrders.map((o) => o.id));
    }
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
            Recent orders
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            {filteredOrders.length} orders ·{" "}
            <span className="font-mono font-medium text-neutral-700">
              <AnimatedCurrency
                value={filteredVolume}
                reducedMotion={prefersReducedMotion}
              />
            </span>{" "}
            volume
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div
            role="tablist"
            aria-label="Filter orders by status"
            className="inline-flex w-fit items-center gap-0.5 rounded-[10px] bg-neutral-100/80 p-1"
          >
            {FILTERS.map((item) => {
              const active = filter === item;
              const count =
                item === "All"
                  ? orders.length
                  : orders.filter((o) => o.status === item).length;

              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item)}
                  className={cn(
                    "relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-xs transition-colors",
                    active
                      ? "font-medium text-neutral-950"
                      : "text-neutral-500 hover:text-neutral-800",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="orders-filter-pill"
                      transition={SEGMENT_SPRING}
                      className="absolute inset-0 rounded-[7px] bg-white shadow-2xs"
                    />
                  ) : null}
                  <span className="relative z-10">{item}</span>
                  <span className="relative z-10 font-mono text-[10px] text-neutral-400">
                    {count}
                  </span>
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
        <table className="w-full min-w-[640px] border-collapse text-left whitespace-nowrap">
          <thead>
            <tr className="bg-neutral-50/70 text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              <th scope="col" className="w-9 py-2.5 pl-2">
                <span className="sr-only">Expand</span>
              </th>
              <th scope="col" className="px-3 py-2.5">
                Order
              </th>
              <th scope="col" className="px-3 py-2.5">
                Customer
              </th>
              <th scope="col" className="px-3 py-2.5">
                Status
              </th>
              <th scope="col" className="px-3 py-2.5">
                Payment
              </th>
              <th scope="col" className="px-3 py-2.5">
                Destination
              </th>
              <th scope="col" className="py-2.5 pr-2 pl-3 text-right">
                Total
              </th>
            </tr>
          </thead>

          <AnimatePresence initial={false} mode="wait">
            <motion.tbody
              key={filter}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
              }
              transition={{ duration: 0.22, ease: APPLE_EASE }}
              className="divide-y divide-neutral-100/70 text-[13px]"
            >
              {filteredOrders.map((order) => (
                <FragmentRow
                  key={order.id}
                  order={order}
                  isOpen={expandedIds.includes(order.id)}
                  onToggle={() => toggleRow(order.id)}
                  reducedMotion={prefersReducedMotion}
                />
              ))}
            </motion.tbody>
          </AnimatePresence>
        </table>
      </div>
    </div>
  );
}

function FragmentRow({
  order,
  isOpen,
  onToggle,
  reducedMotion,
}: Readonly<{
  order: OrderRecord;
  isOpen: boolean;
  onToggle: () => void;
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
        <td className="py-3.5 pl-2">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={`Toggle details for ${order.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/60"
          >
            <ChevronIcon open={isOpen} />
          </button>
        </td>
        <td className="px-3 py-3.5 font-mono text-xs font-medium text-neutral-900">
          {order.id}
        </td>
        <td className="px-3 py-3.5">
          <div className="font-medium text-neutral-800">{order.customer}</div>
          <div className="text-xs text-neutral-400">{order.date}</div>
        </td>
        <td className="px-3 py-3.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              STATUS_BADGE[order.status],
            )}
          >
            {order.status}
          </span>
        </td>
        <td className="px-3 py-3.5 text-xs text-neutral-600">
          {order.payment}
        </td>
        <td className="px-3 py-3.5 text-xs text-neutral-600">
          {order.shippingTo}
        </td>
        <td className="py-3.5 pr-2 pl-3 text-right font-mono text-xs font-semibold text-neutral-900 tabular-nums">
          ${order.total.toFixed(2)}
        </td>
      </tr>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <tr className="bg-neutral-50/60">
            <td colSpan={7} className="p-0">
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
                <div className="grid grid-cols-1 gap-3 px-4 py-3.5 md:grid-cols-3">
                  <div className="space-y-1.5 md:col-span-2">
                    <p className="font-mono text-[10px] font-medium tracking-wider text-neutral-400 uppercase">
                      Line items
                    </p>
                    <ul className="space-y-1">
                      {order.items.map((item) => (
                        <li
                          key={item.name}
                          className="flex items-center justify-between rounded-[9px] bg-white px-3 py-2 text-xs"
                        >
                          <span className="font-medium text-neutral-800">
                            {item.name}{" "}
                            <span className="text-neutral-400">
                              × {item.qty}
                            </span>
                          </span>
                          <span className="font-mono text-neutral-700 tabular-nums">
                            ${(item.qty * item.price).toFixed(2)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col justify-between rounded-[10px] bg-white p-3.5 text-xs whitespace-normal">
                    <div>
                      <p className="font-mono text-[10px] font-medium tracking-wider text-neutral-400 uppercase">
                        Fulfillment
                      </p>
                      <p className="mt-1.5 font-medium text-neutral-800">
                        {order.carrier} · {order.shippingTo}
                      </p>

                      {/* Animated 3-step fulfillment timeline */}
                      <div className="mt-3 flex items-center gap-1.5">
                        <span className="size-2 rounded-full bg-emerald-500" />
                        <span className="h-0.5 flex-1 rounded-full bg-emerald-500" />
                        <span
                          className={cn(
                            "size-2 rounded-full",
                            order.status === "Paid"
                              ? "bg-emerald-500"
                              : "bg-amber-400",
                          )}
                        />
                        <span
                          className={cn(
                            "h-0.5 flex-1 rounded-full",
                            order.status === "Paid"
                              ? "bg-emerald-500"
                              : "bg-neutral-200",
                          )}
                        />
                        <span
                          className={cn(
                            "size-2 rounded-full",
                            order.status === "Paid"
                              ? "bg-emerald-500"
                              : "bg-neutral-300",
                          )}
                        />
                      </div>
                      <div className="mt-1 flex justify-between font-mono text-[10px] text-neutral-400">
                        <span>Ordered</span>
                        <span>Shipped</span>
                        <span>
                          {order.status === "Refunded"
                            ? "Refunded"
                            : "Delivered"}
                        </span>
                      </div>
                    </div>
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
