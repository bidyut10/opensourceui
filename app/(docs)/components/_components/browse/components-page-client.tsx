"use client";

import { Suspense } from "react";

import {
  getHydratedSearchParam,
  useHydratedSearchParams,
} from "@/app/_shared/navigation/use-hydrated-search-params";
import type { ShowcaseCategoryGroup } from "@/lib/showcase/showcase";
import { JsonLd } from "@/lib/seo/json-ld";
import { getComponentsItemListJsonLd } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

import { ComponentsBrowseAll } from "./components-browse-all";
import { ComponentsSearchResults } from "./components-search-results";

type ComponentsPageClientProps = Readonly<{
  categories: ShowcaseCategoryGroup[];
  totalCount: number;
}>;

function ComponentsPageContent({
  categories,
  totalCount,
}: ComponentsPageClientProps) {
  const searchParams = useHydratedSearchParams();
  const searchQuery = getHydratedSearchParam(searchParams, "q")?.trim() ?? "";
  const isSearching = searchQuery.length > 0;

  const listJsonLd = isSearching
    ? null
    : getComponentsItemListJsonLd(
        categories.flatMap((group) => group.items),
        "All React UI Components",
        `${siteConfig.url}/components`,
      );

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {listJsonLd ? <JsonLd data={listJsonLd} /> : null}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <main
          id="main-content"
          data-docs-scroll
          className="scrollbar-hover data-docs-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain"
        >
          {isSearching ? (
            <ComponentsSearchResults query={searchQuery} />
          ) : (
            <ComponentsBrowseAll
              categories={categories}
              totalCount={totalCount}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function ComponentsPageFallback({
  categories,
  totalCount,
}: ComponentsPageClientProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <main
          id="main-content"
          data-docs-scroll
          className="scrollbar-hover data-docs-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain"
        >
          <ComponentsBrowseAll
            categories={categories}
            totalCount={totalCount}
          />
        </main>
      </div>
    </div>
  );
}

export function ComponentsPageClient({
  categories,
  totalCount,
}: ComponentsPageClientProps) {
  return (
    <Suspense
      fallback={
        <ComponentsPageFallback
          categories={categories}
          totalCount={totalCount}
        />
      }
    >
      <ComponentsPageContent categories={categories} totalCount={totalCount} />
    </Suspense>
  );
}
