"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { SaveScrollLink } from "@/lib/docs";
import { cn } from "@/lib/cn";

import { HeroCursorUpRightIcon } from "../shared/duotone-icons";
import { ShowcaseNewBadge } from "../shared/showcase-new-badge";
import { ShowcasePreviewContent } from "../shared/showcase-preview-content";

type ComponentSquareCardProps = Readonly<{
  slug: string;
  title: string;
  category: string;
  preview: ReactNode;
  isNew?: boolean;
  variant?: "default" | "input" | "form";
  fullBleed?: boolean;
  flushPreview?: boolean;
  backdropImage?: string;
}>;

export const ComponentSquareCard = memo(function ComponentSquareCard({
  slug,
  title,
  category,
  preview,
  isNew = false,
  variant = "default",
  fullBleed = false,
  flushPreview = false,
  backdropImage,
}: ComponentSquareCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setShouldMount(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        // Mount near viewport and unmount far off-screen so canvas/animation loops never pile up.
        setShouldMount(entry.isIntersecting);
      },
      { rootMargin: "80px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const stageStyle: CSSProperties | undefined = backdropImage
    ? {
        backgroundImage: `url(${backdropImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

  const stageBgClass = backdropImage
    ? ""
    : fullBleed
      ? flushPreview
        ? "bg-transparent"
        : "bg-black"
      : "bg-white";

  return (
    <article
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] bg-neutral-100/70 p-2 transition-colors hover:bg-neutral-100"
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: "auto 350px",
      }}
    >
      <div
        ref={stageRef}
        inert
        aria-hidden
        className={cn(
          "pointer-events-none relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl select-none [&_*]:pointer-events-none",
          stageBgClass,
          fullBleed ? "p-0" : "p-4",
          backdropImage && "p-4",
        )}
        style={stageStyle}
      >
        {shouldMount ? (
          <div
            className={cn(
              "flex h-full w-full justify-center",
              slug === "phone" || slug === "ipad"
                ? "origin-top scale-[0.6] items-start pt-6"
                : slug === "laptop" || slug === "browser"
                  ? "w-[560px] shrink-0 origin-center scale-[0.48] items-center"
                  : category.toLowerCase() === "tables"
                    ? "w-[680px] shrink-0 origin-center scale-[0.4] items-center"
                    : variant === "form"
                      ? "w-[480px] shrink-0 origin-center scale-[0.48] items-center"
                      : cn("items-center", !fullBleed && "scale-[0.82]"),
            )}
          >
            <ShowcasePreviewContent variant={variant} fullBleed={fullBleed}>
              {preview}
            </ShowcasePreviewContent>
          </div>
        ) : (
          <div
            className={cn(
              "relative size-full overflow-hidden",
              fullBleed ? "bg-neutral-950" : "bg-white",
            )}
          >
            <div
              className="absolute inset-0 opacity-70"
              style={{
                backgroundImage: fullBleed
                  ? "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)"
                  : "radial-gradient(rgba(120,113,108,0.18) 1px, transparent 1px)",
                backgroundSize: "10px 10px",
                maskImage:
                  "radial-gradient(circle at center, #000 30%, transparent 82%)",
                WebkitMaskImage:
                  "radial-gradient(circle at center, #000 30%, transparent 82%)",
              }}
            />
            <div
              className={cn(
                "animate-shimmer-sweep pointer-events-none absolute inset-0 bg-linear-to-r from-transparent to-transparent",
                fullBleed ? "via-white/10" : "via-white/85",
              )}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 px-2.5 pt-3 pb-1.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-sans text-sm font-medium text-neutral-900">
              <SaveScrollLink
                href={`/components/${slug}`}
                className="cursor-pointer outline-none after:absolute after:inset-0"
              >
                {title}
              </SaveScrollLink>
            </h3>
            {isNew ? <ShowcaseNewBadge /> : null}
          </div>
          <p className="mt-0.5 truncate font-sans text-xs text-neutral-400">
            {category}
          </p>
        </div>

        <span
          aria-hidden
          className="inline-flex shrink-0 items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover:text-[#3982FE]"
        >
          <HeroCursorUpRightIcon
            size={18}
            className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
    </article>
  );
});
