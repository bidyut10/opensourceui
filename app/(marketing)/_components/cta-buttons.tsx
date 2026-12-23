"use client";

import { useId } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/buttons/glossy-action-button";
import {
  AvatarStack,
  DEFAULT_AVATAR_STACK,
  type AvatarStackItem,
} from "@/components/avatar/avatar-stack";

export type CtaAvatar = AvatarStackItem;

export interface CtaButtonsProps {
  /** Destination for the primary 3D button */
  href?: string;
  /** Primary 3D button text */
  buttonLabel?: string;
  /** 3D button visual style */
  buttonVariant?: ButtonVariant;
  /** 3D button size */
  buttonSize?: ButtonSize;
  /** Handwritten pointer note shown to the left of the button on desktop */
  pointerNote?: string;
  /** Optional custom arrow image path from /public (uses the dashed looped SVG by default) */
  pointerArrowSrc?: string;
  /** Overlapping avatars displayed beside the button */
  avatars?: CtaAvatar[];
  /** Primary social proof label beside the avatars */
  socialProofLabel?: string;
  /** Secondary social proof sub-label beside the avatars */
  socialProofSubLabel?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const DEFAULT_AVATARS: CtaAvatar[] = DEFAULT_AVATAR_STACK;

function joinClasses(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Hand-drawn dashed looped pointer arrow with a masked draw-in reveal
 * so the dash spacing stays crisp without stretching during animation.
 */
function LoopedDashedArrow({ reducedMotion }: { reducedMotion: boolean }) {
  const maskId = useId().replace(/:/g, "");
  const loopPath =
    "M4 11C14 9 25 13 30 22C35 32 30 46 20 46C10 46 7 35 11 25C15 16 28 12.5 50 13";
  const headPath = "M47.5 7.5L56 13L48 18";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 60 50"
      fill="none"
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
              duration: 0.72,
              delay: 0.44,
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
          pathLength: { duration: 0.24, delay: 0.92, ease: EASE_OUT_EXPO },
          opacity: { duration: 0.14, delay: 0.9 },
        }}
      />
    </svg>
  );
}

export function CtaButtons({
  href = "/components",
  buttonLabel = "Browse Components",
  buttonVariant = "primary",
  buttonSize = "md",
  pointerNote = "free & open source",
  pointerArrowSrc,
  avatars = DEFAULT_AVATARS,
  socialProofLabel = "Trusted by 100K+",
  socialProofSubLabel = "founders, developers and creators",
  className = "",
}: CtaButtonsProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.24, ease: EASE_OUT_EXPO }}
      className={joinClasses(
        "mt-9 flex w-full flex-col items-center justify-center gap-4 sm:mt-10 sm:flex-row sm:gap-5",
        className,
      )}
    >
      {/* Button wrapper with floating handwritten note + dashed looped arrow on the left */}
      <div className="relative flex w-full overflow-visible sm:inline-flex sm:w-auto">
        <div
          className="pointer-events-none absolute top-2 right-full mr-2.5 hidden items-start gap-1.5 select-none lg:flex xl:mr-3.5"
          aria-hidden="true"
        >
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.38, ease: EASE_OUT_EXPO }}
            className="font-handwriting mt-0.5 text-[17px] leading-none whitespace-nowrap text-black italic"
          >
            {pointerNote}
          </motion.span>

          <div className="h-11 w-14 shrink-0">
            {pointerArrowSrc ? (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.44,
                  ease: EASE_OUT_EXPO,
                }}
                className="h-full w-full"
              >
                <Image
                  src={pointerArrowSrc}
                  alt=""
                  width={56}
                  height={44}
                  className="h-full w-full object-contain opacity-55"
                />
              </motion.div>
            ) : (
              <LoopedDashedArrow reducedMotion={prefersReducedMotion} />
            )}
          </div>
        </div>

        <Button
          href={href}
          prefetch
          variant={buttonVariant}
          size={buttonSize}
          withArrow
          className="w-full sm:w-auto"
        >
          {buttonLabel}
        </Button>
      </div>

      {/* Overlapping avatars + label */}
      <AvatarStack
        avatars={avatars}
        label={socialProofLabel}
        subLabel={socialProofSubLabel}
      />
    </motion.div>
  );
}
