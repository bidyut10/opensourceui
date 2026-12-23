"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

export type TextLoaderVariant = "default" | "sunset" | "ocean" | "neon";

export type TextLoaderProps = Readonly<{
  text?: string;
  variant?: TextLoaderVariant;
  textColor?: string;
  className?: string;
}>;

type OrbScheme = Readonly<{
  base: string;
  primary: string;
  secondary: string;
  accent: string;
  ambientShadow: string;
}>;

const COLOR_SCHEMES: Record<TextLoaderVariant, OrbScheme> = {
  default: {
    base: "#EEF2FF",
    primary: "#6366F1",
    secondary: "#F472B6",
    accent: "#38BDF8",
    ambientShadow:
      "0 3px 10px -2px rgba(99, 102, 241, 0.28), 0 1px 2px rgba(15, 23, 42, 0.06)",
  },
  sunset: {
    base: "#FFF7ED",
    primary: "#FB7185",
    secondary: "#F97316",
    accent: "#FBBF24",
    ambientShadow:
      "0 3px 10px -2px rgba(249, 115, 22, 0.28), 0 1px 2px rgba(15, 23, 42, 0.06)",
  },
  ocean: {
    base: "#F0F9FF",
    primary: "#0284C7",
    secondary: "#22D3EE",
    accent: "#818CF8",
    ambientShadow:
      "0 3px 10px -2px rgba(2, 132, 199, 0.28), 0 1px 2px rgba(15, 23, 42, 0.06)",
  },
  neon: {
    base: "#ECFDF5",
    primary: "#10B981",
    secondary: "#2DD4BF",
    accent: "#38BDF8",
    ambientShadow:
      "0 3px 10px -2px rgba(16, 185, 129, 0.28), 0 1px 2px rgba(15, 23, 42, 0.06)",
  },
};

function TextLoaderOrb({
  scheme,
  reducedMotion,
}: Readonly<{
  scheme: OrbScheme;
  reducedMotion: boolean;
}>) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <span
      aria-hidden="true"
      className="relative block size-5 shrink-0 overflow-hidden rounded-full"
      style={{
        backgroundColor: scheme.base,
        boxShadow: scheme.ambientShadow,
      }}
    >
      {/* Primary orbiting fluid currents */}
      <motion.svg
        viewBox="0 0 24 24"
        fill="none"
        className="absolute inset-0 size-full will-change-transform"
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={
          reducedMotion
            ? undefined
            : {
                duration: 2.6,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }
        }
      >
        <defs>
          <radialGradient id={`${safeId}-p`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={scheme.primary} stopOpacity="0.92" />
            <stop offset="58%" stopColor={scheme.primary} stopOpacity="0.4" />
            <stop offset="100%" stopColor={scheme.primary} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${safeId}-s`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={scheme.secondary} stopOpacity="0.88" />
            <stop
              offset="60%"
              stopColor={scheme.secondary}
              stopOpacity="0.35"
            />
            <stop offset="100%" stopColor={scheme.secondary} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="8" cy="8.5" r="10.5" fill={`url(#${safeId}-p)`} />
        <circle cx="16.5" cy="15.5" r="10" fill={`url(#${safeId}-s)`} />
      </motion.svg>

      {/* Counter-drifting luminous accent lobe for organic liquid depth */}
      <motion.svg
        viewBox="0 0 24 24"
        fill="none"
        className="absolute inset-0 size-full will-change-transform"
        animate={
          reducedMotion
            ? undefined
            : {
                rotate: -360,
                scale: [0.92, 1.08, 0.92],
              }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                rotate: {
                  duration: 3.9,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                },
                scale: {
                  duration: 2.8,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                },
              }
        }
      >
        <defs>
          <radialGradient id={`${safeId}-a`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={scheme.accent} stopOpacity="0.85" />
            <stop offset="55%" stopColor={scheme.accent} stopOpacity="0.28" />
            <stop offset="100%" stopColor={scheme.accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="15.5" cy="8" r="9.5" fill={`url(#${safeId}-a)`} />
      </motion.svg>

      {/* Static glass dome optics (specular highlight + soft spherical meniscus) */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <radialGradient id={`${safeId}-spec`} cx="32%" cy="26%" r="48%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${safeId}-rim`} cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#0F172A" stopOpacity="0" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.1" />
          </radialGradient>
        </defs>

        <circle cx="12" cy="12" r="12" fill={`url(#${safeId}-rim)`} />
        <ellipse
          cx="9.2"
          cy="7.6"
          rx="6.2"
          ry="4.4"
          transform="rotate(-24 9.2 7.6)"
          fill={`url(#${safeId}-spec)`}
        />
      </svg>
    </span>
  );
}

export function TextLoader({
  text = "Searching",
  variant = "default",
  textColor = "#171717",
  className,
}: TextLoaderProps) {
  const scheme = COLOR_SCHEMES[variant];
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      data-slot="text-loader"
      data-variant={variant}
      initial={
        reducedMotion ? false : { opacity: 0, y: 4, filter: "blur(3px)" }
      }
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        duration: reducedMotion ? 0 : 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        "relative inline-flex items-center justify-center gap-2.5 font-sans text-[13.5px] font-medium tracking-[-0.015em] select-none",
        className,
      )}
      style={{ color: textColor }}
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      <TextLoaderOrb scheme={scheme} reducedMotion={reducedMotion} />

      <span className="relative inline-block" aria-hidden="true">
        <span className={reducedMotion ? "opacity-100" : "opacity-42"}>
          {text}
        </span>

        {!reducedMotion ? (
          <motion.span
            className="pointer-events-none absolute inset-0 bg-clip-text text-transparent"
            style={{
              backgroundImage: `linear-gradient(105deg, transparent 34%, ${textColor} 50%, transparent 66%)`,
              backgroundSize: "300% 100%",
              WebkitBackgroundClip: "text",
            }}
            initial={{ backgroundPosition: "100% 0%" }}
            animate={{ backgroundPosition: "0% 0%" }}
            transition={{
              duration: 1.65,
              repeat: Number.POSITIVE_INFINITY,
              repeatDelay: 0.25,
              ease: [0.37, 0, 0.63, 1],
            }}
          >
            {text}
          </motion.span>
        ) : null}
      </span>
    </motion.div>
  );
}
