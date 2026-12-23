"use client";

import { forwardRef, type ComponentPropsWithoutRef } from "react";
import Image from "next/image";

import { cn } from "@/lib/cn";

export type ElectricScooterWidgetProps = Readonly<
  {
    title?: string;
    date?: string;
    distance?: string;
    avgSpeed?: string;
    duration?: string;
    image?: string;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Electric Scooter component — styled with Tailwind CSS.
export const ElectricScooterWidget = forwardRef<
  HTMLDivElement,
  ElectricScooterWidgetProps
>(
  (
    {
      className,
      title = "Electric Scooter",
      date = "12 Aug 2024",
      distance = "3.2km",
      avgSpeed = "18.4km/h",
      duration = "22 min",
      image = "/images/elements/scooter.webp",
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      data-slot="electric-scooter-widget"
      className={cn(
        "flex w-72 items-stretch gap-3 rounded-3xl border border-neutral-100 bg-white p-3 font-sans shadow-lg",
        className,
      )}
      {...props}
    >
      <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-neutral-50">
        <Image
          src={image}
          alt={title}
          fill
          className="object-contain p-2"
          sizes="96px"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-bold text-neutral-900">{title}</p>
            <p className="text-[10px] text-neutral-500">{date}</p>
          </div>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            className="text-emerald-500"
            aria-hidden
          >
            <path
              d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"
              fill="currentColor"
              fillOpacity={0.2}
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-1 border-t border-neutral-100 pt-2">
          <div>
            <p className="text-[9px] text-neutral-400">Distance</p>
            <p className="text-[10px] font-semibold">{distance}</p>
          </div>
          <div>
            <p className="text-[9px] text-neutral-400">Avg speed</p>
            <p className="text-[10px] font-semibold">{avgSpeed}</p>
          </div>
          <div>
            <p className="text-[9px] text-neutral-400">Duration</p>
            <p className="flex items-center gap-0.5 text-[10px] font-semibold">
              <svg
                width="8"
                height="8"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
              >
                <circle
                  cx="6"
                  cy="17"
                  r="3.5"
                  fill="currentColor"
                  fillOpacity={0.2}
                  stroke="currentColor"
                  strokeWidth={2.2}
                />
                <circle
                  cx="18"
                  cy="17"
                  r="3.5"
                  fill="currentColor"
                  fillOpacity={0.2}
                  stroke="currentColor"
                  strokeWidth={2.2}
                />
                <path
                  d="M6 17 10 9h4l4 8M10 9 7.5 6H5"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {duration}
            </p>
          </div>
        </div>
      </div>
    </div>
  ),
);

ElectricScooterWidget.displayName = "ElectricScooterWidget";
