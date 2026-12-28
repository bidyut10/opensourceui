import {
  getShowcasePreviewBackdrop,
  isFlushPreviewBackgroundShowcaseFile,
  isFormShowcaseFile,
  isFullBleedShowcaseFile,
  isInputShowcaseFile,
  shouldShowShowcaseItemNewBadge,
  type ShowcaseCategoryGroup,
} from "@/lib/showcase/showcase";

import { AdSlot } from "@/app/_shared/ads/ad-slot";
import { siteConfig } from "@/lib/site";
import {
  ComponentsGridBrowser,
  type GridCategoryCount,
  type GridComponentItem,
} from "./components-grid-browser";

type ComponentsBrowseAllProps = Readonly<{
  categories: ShowcaseCategoryGroup[];
  totalCount: number;
}>;

export function ComponentsBrowseAll({ categories }: ComponentsBrowseAllProps) {
  const categoryCounts: GridCategoryCount[] = categories.map((group) => ({
    category: group.category,
    count: group.items.length,
  }));

  const allComponents: GridComponentItem[] = categories
    .flatMap((group) =>
      group.items.map((item) => ({
        slug: item.slug,
        title: item.title,
        category: group.category,
        preview: item.preview,
        isNew: shouldShowShowcaseItemNewBadge(item, group.isCategoryNew),
        variant: (isFormShowcaseFile(item.file)
          ? "form"
          : isInputShowcaseFile(item.file)
            ? "input"
            : "default") as "default" | "input" | "form",
        fullBleed: isFullBleedShowcaseFile(item.file),
        flushPreview: isFlushPreviewBackgroundShowcaseFile(item.file),
        backdropImage: getShowcasePreviewBackdrop(item.file),
      })),
    )
    .sort((a, b) => {
      if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
      return a.title.localeCompare(b.title);
    });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-24 pb-20 md:px-6 md:pt-28">
      <div id="overview" className="min-w-0 scroll-mt-8">
        <h1 className="ml-1 font-sans text-2xl font-light tracking-tighter text-stone-900 md:text-3xl">
          All components
        </h1>
        <p className="mt-2 ml-1 max-w-lg font-sans text-sm leading-relaxed text-stone-500">
          Copy-paste React and Next.js components built with Tailwind CSS and
          Motion, with interactive micro-interactions included.
        </p>
        <p className="mt-1.5 ml-1 font-sans text-xs text-neutral-400">
          Last updated {siteConfig.lastUpdatedLabel}
        </p>
      </div>

      <ComponentsGridBrowser
        items={allComponents}
        categories={categoryCounts}
      />

      <div>
        <AdSlot
          label="Components All · Bottom"
          variant="banner"
          slotId="2632203935"
        />
      </div>
    </div>
  );
}
