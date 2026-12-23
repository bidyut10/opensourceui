"use client";

import {
  type SVGProps,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export interface CopyButtonProps {
  /** The CLI command string to display and copy. */
  command: string;
  /** Prompt prefix shown before the command (default: "$"). */
  promptSymbol?: string;
  /** Label shown in the default button state (default: "Copy"). */
  copyLabel?: string;
  /** Label shown after copying (default: "Copied"). */
  copiedLabel?: string;
  /** Milliseconds before resetting back to the default state (default: 2000). */
  copiedResetMs?: number;
  /** Floating handwritten note shown to the left of the arrow on large screens. */
  pointerNote?: string;
  /** Hide the pointer note and looped arrow completely (default: false). */
  hidePointer?: boolean;
  /** Optional callback fired after a successful copy. */
  onCopy?: (command: string) => void;
  /** Optional callback fired if copying fails. */
  onCopyError?: (error: unknown) => void;
  /** Additional classes applied to the outer wrapper. */
  className?: string;
}

/**
 * Hand-drawn dashed looped pointer arrow with a masked draw-in reveal
 * so the dash spacing stays crisp without stretching during animation.
 */
function LoopedDashedArrow({ reducedMotion }: { reducedMotion: boolean }) {
  const rawId = useId();
  const maskId = `looped-arrow-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const loopPath =
    "M4 11C14 9 25 13 30 22C35 32 30 46 20 46C10 46 7 35 11 25C15 16 28 12.5 50 13";
  const headPath = "M47.5 7.5L56 13L48 18";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 60 50"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full overflow-visible text-stone-900 opacity-55"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <motion.path
            d={loopPath}
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: reducedMotion ? 0 : 0.72,
              delay: reducedMotion ? 0 : 0.44,
              ease: EASE_OUT_EXPO,
            }}
          />
        </mask>
      </defs>

      {/* Dashed looped tail */}
      <path
        d={loopPath}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray="4 4.5"
        mask={`url(#${maskId})`}
      />

      {/* Crisp solid arrowhead revealing right as the loop finishes */}
      <motion.path
        d={headPath}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={
          reducedMotion
            ? { opacity: 1, pathLength: 1 }
            : { opacity: 0, pathLength: 0 }
        }
        animate={{ opacity: 1, pathLength: 1 }}
        transition={{
          pathLength: {
            duration: reducedMotion ? 0 : 0.24,
            delay: reducedMotion ? 0 : 0.92,
            ease: EASE_OUT_EXPO,
          },
          opacity: {
            duration: reducedMotion ? 0 : 0.14,
            delay: reducedMotion ? 0 : 0.9,
          },
        }}
      />
    </svg>
  );
}

function CopyDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="9"
        y="9"
        width="13"
        height="13"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8.5 12.25 10.85 14.6 15.75 9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

async function writeTextToClipboard(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  if (typeof document === "undefined") {
    throw new Error("Clipboard API is unavailable in this environment.");
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    const ok = document.execCommand("copy");
    if (!ok) throw new Error("Fallback copy command failed.");
  } finally {
    document.body.removeChild(textarea);
  }
}

export function CopyButton({
  command,
  promptSymbol = "$",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  copiedResetMs = 2000,
  pointerNote,
  hidePointer = false,
  onCopy,
  onCopyError,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await writeTextToClipboard(command);
      setCopied(true);
      onCopy?.(command);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        setCopied(false);
        timeoutRef.current = null;
      }, copiedResetMs);
    } catch (error) {
      onCopyError?.(error);
    }
  }, [command, copiedResetMs, onCopy, onCopyError]);

  const showPointer = !hidePointer && Boolean(pointerNote);

  return (
    <div
      className={`relative w-full max-w-90 overflow-visible sm:w-auto sm:max-w-none ${className}`.trim()}
    >
      {showPointer && (
        <div
          className="pointer-events-none absolute top-[11px] right-full mr-2.5 hidden items-start gap-2 select-none lg:flex xl:mr-3.5"
          aria-hidden="true"
        >
          <motion.span
            initial={reducedMotion ? false : { opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.5,
              delay: reducedMotion ? 0 : 0.34,
              ease: EASE_OUT_EXPO,
            }}
            className="font-handwriting mt-0.5 -rotate-2 text-[17px] leading-none whitespace-nowrap text-black italic"
          >
            {pointerNote}
          </motion.span>

          <div className="h-[50px] w-[60px] shrink-0">
            <LoopedDashedArrow reducedMotion={reducedMotion} />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleCopy}
        aria-label={
          copied
            ? `${copiedLabel}: ${command}`
            : `${copyLabel} command: ${command}`
        }
        className="group inline-flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[14px] bg-white/95 p-1.5 text-stone-900 shadow-lg inset-shadow-xs shadow-stone-900/10 inset-shadow-white backdrop-blur-2xl transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-stone-900/40 focus-visible:ring-offset-2 focus-visible:outline-none sm:w-auto sm:gap-3.5"
      >
        <span
          title={command}
          className="min-w-0 truncate px-3 font-mono text-[13px] font-normal tracking-[-0.01em] text-stone-900 sm:px-4 sm:text-sm"
        >
          {promptSymbol && (
            <span
              className="mr-2 text-stone-400 select-none"
              aria-hidden="true"
            >
              {promptSymbol}
            </span>
          )}
          {command}
        </span>

        <span
          className={`relative flex h-9 w-22 shrink-0 items-center justify-center rounded-[10px] text-xs font-normal transition-colors duration-200 ${
            copied
              ? "bg-stone-50 text-stone-950"
              : "bg-stone-100 text-stone-600 group-hover:bg-stone-200/75 group-hover:text-stone-900"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="copied"
                initial={reducedMotion ? false : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -2 }}
                transition={{ duration: reducedMotion ? 0 : 0.14 }}
                className="inline-flex items-center gap-1.5"
              >
                <CheckDuotoneIcon className="h-3.5 w-3.5 text-green-500" />
                <span>{copiedLabel}</span>
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={reducedMotion ? false : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -2 }}
                transition={{ duration: reducedMotion ? 0 : 0.14 }}
                className="inline-flex items-center gap-1.5"
              >
                <CopyDuotoneIcon className="h-3.5 w-3.5 text-stone-600 transition-colors group-hover:text-stone-900" />
                <span>{copyLabel}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `${copiedLabel} to clipboard` : ""}
      </span>
    </div>
  );
}
