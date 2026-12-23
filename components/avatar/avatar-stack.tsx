"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

export interface AvatarStackItem {
  label: string;
  /** Optional local image path from /public (renders clean initials if omitted) */
  src?: string;
  initials?: string;
}

export interface AvatarStackProps {
  avatars?: AvatarStackItem[];
  label?: string;
  subLabel?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const DEFAULT_AVATAR_STACK: AvatarStackItem[] = [
  { src: "/images/avatars/loki.webp", label: "Loki" },
  { src: "/images/avatars/dinil.webp", label: "Dinil" },
  { src: "/images/avatars/sam.webp", label: "Sam" },
  { src: "/images/avatars/jay.webp", label: "Jay" },
  { src: "/images/avatars/dhruv.webp", label: "Dhruv" },
];

export function AvatarStack({
  avatars = DEFAULT_AVATAR_STACK,
  label = "Trusted by 100K+",
  subLabel = "founders, developers and creators",
  className,
}: AvatarStackProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div className={cn("inline-flex shrink-0 items-center gap-3", className)}>
      <div className="flex items-center -space-x-2">
        {avatars.map((avatar, idx) => (
          <motion.div
            key={avatar.label}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.42,
              delay: 0.3 + idx * 0.05,
              ease: EASE_OUT_EXPO,
            }}
            className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-stone-200 text-[11px] font-medium text-stone-600 ring-2 ring-stone-50"
          >
            {avatar.src ? (
              <Image
                src={avatar.src}
                alt={avatar.label}
                width={32}
                height={32}
                className="h-full w-full object-cover"
              />
            ) : (
              <span aria-hidden="true">
                {avatar.initials ?? avatar.label.slice(0, 2).toUpperCase()}
              </span>
            )}
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col items-start text-start leading-snug">
        <span className="text-sm font-medium tracking-[-0.01em] text-stone-900">
          {label}
        </span>
        <span className="text-xs font-normal text-stone-500">{subLabel}</span>
      </div>
    </div>
  );
}
