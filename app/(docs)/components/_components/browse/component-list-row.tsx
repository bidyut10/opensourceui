import { SaveScrollLink } from "@/lib/docs";
import { shouldShowShowcaseItemNewBadge } from "@/lib/showcase/showcase";
import {
  DuotoneArrowRightIcon,
  DuotoneChevronRightIcon,
} from "../shared/duotone-icons";
import { cn } from "@/lib/cn";
import type { ShowcaseEntry } from "@/lib/showcase";

import { ShowcaseNewBadge } from "../shared/showcase-new-badge";

const LETTER_COLORS = [
  { bg: "bg-neutral-100", text: "text-sky-700" },
  { bg: "bg-neutral-100", text: "text-rose-600" },
  { bg: "bg-neutral-100", text: "text-amber-700" },
  { bg: "bg-neutral-100", text: "text-emerald-700" },
  { bg: "bg-neutral-100", text: "text-violet-700" },
  { bg: "bg-neutral-100", text: "text-cyan-700" },
  { bg: "bg-neutral-100", text: "text-orange-700" },
  { bg: "bg-neutral-100", text: "text-fuchsia-700" },
  { bg: "bg-neutral-100", text: "text-lime-700" },
  { bg: "bg-neutral-100", text: "text-indigo-700" },
] as const;

function getLetterColor(index: number) {
  return LETTER_COLORS[index % LETTER_COLORS.length];
}

type ComponentListRowProps = Readonly<{
  item: ShowcaseEntry & { category: string };
  index: number;
  categoryIsAllNew?: boolean;
}>;

export function ComponentListRow({
  item,
  index,
  categoryIsAllNew = false,
}: ComponentListRowProps) {
  const letterColor = getLetterColor(index);
  const letter = item.title.charAt(0).toUpperCase();

  return (
    <li className="min-w-0">
      <SaveScrollLink
        href={`/components/${item.slug}`}
        className="group flex min-w-0 items-center gap-2.5 py-1 max-[499px]:gap-2"
      >
        <div
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded",
            letterColor.bg,
          )}
        >
          <span
            className={cn(
              "font-sans text-[10px] font-semibold",
              letterColor.text,
            )}
          >
            {letter}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-3 max-[499px]:gap-2">
          <p className="min-w-0 flex-1 truncate font-sans text-sm leading-snug">
            <span className="font-semibold text-neutral-900 group-hover:text-neutral-700">
              {item.title}
            </span>
            {shouldShowShowcaseItemNewBadge(item, categoryIsAllNew) ? (
              <ShowcaseNewBadge className="ml-1.5" />
            ) : null}
            <span className="text-neutral-300"> / </span>
            <span className="text-neutral-500">{item.category}</span>
            <span className="sr-only"> — {item.description}</span>
          </p>

          <span className="relative inline-flex size-3 shrink-0 items-center justify-center text-neutral-400 group-hover:text-neutral-700">
            <DuotoneChevronRightIcon
              size={12}
              className="ease-smooth transition-[opacity,transform] duration-500 group-hover:translate-x-0.5 group-hover:scale-95 group-hover:opacity-0"
            />
            <DuotoneArrowRightIcon
              size={12}
              className="ease-smooth absolute -translate-x-0.5 scale-95 opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100"
            />
          </span>
        </div>
      </SaveScrollLink>
    </li>
  );
}
