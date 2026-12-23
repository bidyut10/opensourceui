"use client";

import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

// Flight arrival countdown card — departure and arrival airports with minutes remaining.
export type FlightArrivalWidgetProps = Readonly<
  {
    // Minutes until arrival — drives the countdown label.
    arrivalMinutes?: number;
    // Departure airport details shown on the left.
    departure?: { time: string; code: string; city: string };
    // Arrival airport details shown on the right.
    arrival?: { time: string; code: string; city: string };
  } & ComponentPropsWithoutRef<"div">
>;

export const FlightArrivalWidget = forwardRef<
  HTMLDivElement,
  FlightArrivalWidgetProps
>(
  (
    {
      className,
      arrivalMinutes = 53,
      departure = { time: "14:30", code: "LHR", city: "London" },
      arrival = { time: "16:30", code: "IST", city: "India" },
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      data-slot="flight-arrival-widget"
      className={cn(
        "flex h-44 w-44 flex-col justify-between rounded-3xl bg-neutral-900 p-4 font-sans text-white shadow-lg",
        className,
      )}
      {...props}
    >
      <div>
        <p className="text-[11px] text-neutral-400">Arrival in</p>
        <p className="text-2xl font-bold">{arrivalMinutes}min</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-[10px]">
          <div>
            <p className="font-semibold">{departure.time}</p>
            <p className="text-neutral-400">
              {departure.code} {departure.city}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold">{arrival.time}</p>
            <p className="text-neutral-400">
              {arrival.code} {arrival.city}
            </p>
          </div>
        </div>

        <div className="relative flex items-center">
          <div className="h-1 flex-1 rounded-full bg-orange-500" />
          <div className="absolute left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-neutral-800">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              className="text-orange-400"
              aria-hidden
            >
              <path
                d="M2 22h20"
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <path
                d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"
                fill="currentColor"
                fillOpacity={0.22}
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="h-1 flex-1 rounded-full border border-dashed border-neutral-600 bg-transparent" />
        </div>
      </div>
    </div>
  ),
);

FlightArrivalWidget.displayName = "FlightArrivalWidget";
