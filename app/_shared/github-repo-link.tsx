"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, useReducedMotion } from "motion/react";

import { Github } from "@/icons/brands/github";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/site";

const REPO_OWNER = "bidyut10";
const REPO_NAME = "opensourceui";
const DEFAULT_STARS = 910;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

type GithubRepoLinkProps = Readonly<{
  className?: string;
}>;

export function GithubRepoLink({ className }: GithubRepoLinkProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [stars, setStars] = useState<number>(DEFAULT_STARS);
  const [displayStars, setDisplayStars] = useState<number>(
    prefersReducedMotion ? DEFAULT_STARS : DEFAULT_STARS - 20,
  );
  const currentRef = useRef<number>(
    prefersReducedMotion ? DEFAULT_STARS : DEFAULT_STARS - 20,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadStars() {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`,
          {
            headers: {
              Accept: "application/vnd.github+json",
            },
          },
        );

        if (!res.ok) return;

        const data: { stargazers_count?: number } = await res.json();
        if (
          !cancelled &&
          typeof data.stargazers_count === "number" &&
          data.stargazers_count > 0
        ) {
          setStars(data.stargazers_count);
        }
      } catch {
        // Keep DEFAULT_STARS (910) when offline or rate-limited.
      }
    }

    void loadStars();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = stars;
      const frame = requestAnimationFrame(() => setDisplayStars(stars));
      return () => cancelAnimationFrame(frame);
    }

    const controls = animate(currentRef.current, stars, {
      duration: 0.65,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => {
        const rounded = Math.round(latest);
        currentRef.current = rounded;
        setDisplayStars(rounded);
      },
    });

    return () => controls.stop();
  }, [stars, prefersReducedMotion]);

  return (
    <Link
      href={siteConfig.github.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`View GitHub repository, ${stars.toLocaleString()} stars`}
      className={cn(
        "group inline-flex h-9 items-center rounded-xl bg-neutral-100/80 p-1 transition-colors hover:bg-neutral-200/70",
        className,
      )}
    >
      <span className="inline-flex h-7 items-center overflow-hidden rounded-lg bg-white/90 transition-colors group-hover:bg-white">
        <span className="flex items-center gap-1.5 px-2.5 font-sans text-xs font-medium text-neutral-700">
          <Github size={14} className="text-neutral-800" aria-hidden />
          GitHub
        </span>

        <span aria-hidden className="h-3.5 w-px bg-neutral-200/80" />

        <span className="flex min-w-11 items-center justify-center gap-1 px-2 font-mono text-xs text-neutral-800 tabular-nums">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
            className="size-3 shrink-0 text-yellow-400"
          >
            <path d="m12 2.75 2.78 5.63 6.22.9-4.5 4.39 1.06 6.19L12 16.94l-5.56 2.92 1.06-6.19-4.5-4.39 6.22-.9L12 2.75Z" />
          </svg>
          {displayStars.toLocaleString()}
        </span>
      </span>
    </Link>
  );
}
