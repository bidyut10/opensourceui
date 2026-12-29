import { notFound } from "next/navigation";

import {
  getShowcaseEntry,
  getAllShowcaseSlugs,
  getShowcaseNavByCategory,
  isFormShowcaseFile,
  isFullBleedShowcaseFile,
  isInputShowcaseFile,
  isMapShowcaseFile,
  isTableShowcaseFile,
  readShowcaseSource,
} from "@/lib/showcase";
import { JsonLd, createComponentMetadata, getComponentJsonLd } from "@/lib/seo";
import type { Props } from "@/types/types";

import { ShowcasePreviewContent } from "../_components/shared/showcase-preview-content";
import { ComponentDocsDrawer } from "../_components/detail/component-docs-drawer";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllShowcaseSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const entry = getShowcaseEntry(slug);
  if (!entry) return {};

  return createComponentMetadata(entry);
}

export default async function ComponentDetailPage({ params }: Readonly<Props>) {
  const { slug } = await params;
  const entry = getShowcaseEntry(slug);
  if (!entry) notFound();

  const allSlugs = getShowcaseNavByCategory().flatMap((group) =>
    group.items.map((item) => item.slug),
  );
  const currentIndex = allSlugs.indexOf(slug);
  const previousSlug = currentIndex > 0 ? allSlugs[currentIndex - 1] : null;
  const nextSlug =
    currentIndex >= 0 && currentIndex < allSlugs.length - 1
      ? allSlugs[currentIndex + 1]
      : null;

  const isFullBleed = isFullBleedShowcaseFile(entry.file);
  const isTable = isTableShowcaseFile(entry.file);
  const isMap = isMapShowcaseFile(entry.file);

  const { cnSource, componentSource } = await readShowcaseSource(entry.file);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <JsonLd data={getComponentJsonLd(entry)} />
      <main
        id="main-content"
        data-docs-scroll
        className={
          isFullBleed
            ? "scrollbar-hover data-docs-scroll flex min-h-0 min-w-0 flex-1 overflow-hidden p-2"
            : "scrollbar-hover data-docs-scroll flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-y-auto overscroll-y-contain p-3 md:p-8"
        }
      >
        <h1 className="sr-only">{entry.title}</h1>
        <div
          className={
            isFullBleed
              ? "h-full w-full overflow-hidden rounded-2xl"
              : isMap
                ? "my-auto flex w-full items-center justify-center rounded-2xl p-1 md:p-4"
                : isTable
                  ? "my-auto flex w-full max-w-6xl items-center justify-center rounded-2xl p-1 md:p-6"
                  : "my-auto flex w-full max-w-4xl items-center justify-center rounded-2xl p-2 md:p-10"
          }
        >
          <ShowcasePreviewContent
            variant={
              isFormShowcaseFile(entry.file)
                ? "form"
                : isInputShowcaseFile(entry.file)
                  ? "input"
                  : "default"
            }
            fullBleed={isFullBleed}
          >
            {entry.preview}
          </ShowcasePreviewContent>
        </div>
      </main>

      <ComponentDocsDrawer
        title={entry.title}
        description={entry.description}
        componentFile={entry.file}
        exportName={entry.exportName}
        usage={entry.usage}
        cnSource={cnSource.trim()}
        componentSource={componentSource.trim()}
        previousHref={previousSlug ? `/components/${previousSlug}` : undefined}
        nextHref={nextSlug ? `/components/${nextSlug}` : undefined}
      />
    </div>
  );
}
