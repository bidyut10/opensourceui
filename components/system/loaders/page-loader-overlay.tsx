"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export function ShimmerLoadingText({
  label = "Loading…",
  delayMs = 250,
}: {
  label?: string;
  delayMs?: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(delayMs <= 0);

  useEffect(() => {
    if (delayMs <= 0) return;
    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (!visible) return null;

  return (
    <span className="relative inline-block font-sans text-sm font-medium tracking-tight select-none">
      <span
        className={
          shouldReduceMotion ? "text-neutral-900" : "text-neutral-900/25"
        }
      >
        {label}
      </span>
      {!shouldReduceMotion ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-clip-text text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(110deg, transparent 20%, #171717 50%, transparent 80%)",
            backgroundSize: "220% 100%",
            WebkitBackgroundClip: "text",
          }}
          animate={{ backgroundPosition: ["130% 0%", "-130% 0%"] }}
          transition={{
            duration: 1.6,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          {label}
        </motion.span>
      ) : null}
    </span>
  );
}

export function PageLoaderOverlay({
  delayMs = 250,
}: { delayMs?: number } = {}) {
  const [visible, setVisible] = useState(delayMs <= 0);

  useEffect(() => {
    if (delayMs <= 0) return;
    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-white"
      aria-live="polite"
      aria-busy="true"
      role="status"
      aria-label="Loading"
    >
      <ShimmerLoadingText delayMs={0} />
    </div>
  );
}
