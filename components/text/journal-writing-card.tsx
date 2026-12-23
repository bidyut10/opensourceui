"use client";

import {
  forwardRef,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
} from "react";

import { cn } from "@/lib/cn";

export type JournalWritingCardProps = Readonly<
  {
    title?: string;
    date?: string;
    placeholder?: string;
    defaultText?: string;
    onChange?: (text: string) => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Journal Writing component — styled with Tailwind CSS.
export const JournalWritingCard = forwardRef<
  HTMLDivElement,
  JournalWritingCardProps
>(
  (
    {
      className,
      title = "Morning pages",
      date = "Saturday, Jun 6",
      placeholder = "Write freely. No edits, no judgment…",
      defaultText = "",
      onChange,
      ...props
    },
    ref,
  ) => {
    const [text, setText] = useState(defaultText);
    const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    useEffect(() => {
      if (!text) {
        setSaveState("saved");
        return;
      }

      setSaveState("saving");
      const timer = globalThis.setTimeout(() => setSaveState("saved"), 900);
      return () => globalThis.clearTimeout(timer);
    }, [text]);

    return (
      <div
        ref={ref}
        data-slot="journal-writing-card"
        className={cn(
          "w-72 overflow-hidden rounded-2xl border border-neutral-100 bg-white font-sans shadow-lg",
          className,
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 bg-[#f6f2eb] px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm leading-tight font-semibold text-neutral-900">
              {title}
            </p>
            <p className="mt-0.5 text-[10px] leading-none text-neutral-700">
              {date}
            </p>
          </div>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
            className="mt-0.5 shrink-0 text-neutral-800"
          >
            <path
              d="M3 18.5h18"
              stroke="currentColor"
              strokeOpacity={0.28}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <path
              d="M4.5 15.5c2.2-5 4.2-8.5 5.4-8.5s-.8 6.5.8 6.5 2.7-3.5 3.8-3.5.3 3.5 1.8 3.5c1.1 0 2.1-.9 3.2-2"
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          className="relative min-h-50 bg-white"
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent, transparent 27px, #f0f0f0 27px, #f0f0f0 28px)",
            backgroundPosition: "0 12px",
          }}
        >
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              onChange?.(e.target.value);
            }}
            placeholder={placeholder}
            aria-label="Journal entry"
            data-slot="journal-writing-card-input"
            className="relative z-10 h-50 w-full resize-none scrollbar-none bg-transparent px-4 pt-3 pb-2 font-serif text-[14px] leading-7 text-neutral-800 outline-none [-ms-overflow-style:none] placeholder:text-neutral-300 [&::-webkit-scrollbar]:hidden"
          />
          <div className="absolute top-0 left-3 h-full w-px bg-rose-200/80" />
        </div>

        <div className="flex h-9 items-center justify-between border-t border-neutral-100 px-4">
          <span className="text-[10px] leading-none text-neutral-400">
            {`${words} words`}
          </span>
          <div
            className="flex h-4 items-center justify-end gap-1.5"
            role="status"
            aria-live="polite"
            aria-label={saveState === "saving" ? "Saving" : "Saved"}
          >
            {saveState === "saving" && (
              <span className="text-[10px] leading-none text-neutral-400">
                Saving…
              </span>
            )}
            <span className="relative inline-flex h-2 w-2 shrink-0">
              {saveState === "saving" ? (
                <>
                  <span className="absolute inset-0 animate-ping rounded-full bg-amber-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                </>
              ) : (
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              )}
            </span>
          </div>
        </div>
      </div>
    );
  },
);

JournalWritingCard.displayName = "JournalWritingCard";
