import Image from "next/image";
import { notFound } from "next/navigation";

import { ComponentDocsDrawer } from "@/app/(docs)/components/_components/detail/component-docs-drawer";
import { DEFAULT_TEMPLATE_ITEMS } from "@/lib/templates/templates";
import { withReferralParams } from "@/lib/referral";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

const AVAILABLE_TEMPLATES = DEFAULT_TEMPLATE_ITEMS.filter(
  (item) => item.status !== "coming-soon" && item.href,
);

export const dynamicParams = false;

export async function generateStaticParams() {
  return AVAILABLE_TEMPLATES.map((item) => ({ slug: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = AVAILABLE_TEMPLATES.find((entry) => entry.id === slug);
  if (!item) return {};

  return createPageMetadata({
    title: `${item.title} | ${siteConfig.displayName}`,
    description: item.description,
    path: `/templates/${item.id}`,
  });
}

export default async function TemplateDetailPage({
  params,
}: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const currentIndex = AVAILABLE_TEMPLATES.findIndex(
    (entry) => entry.id === slug,
  );
  if (currentIndex < 0) notFound();

  const item = AVAILABLE_TEMPLATES[currentIndex];
  const prevItem =
    currentIndex > 0 ? AVAILABLE_TEMPLATES[currentIndex - 1] : null;
  const nextItem =
    currentIndex < AVAILABLE_TEMPLATES.length - 1
      ? AVAILABLE_TEMPLATES[currentIndex + 1]
      : null;

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <main
        id="main-content"
        data-docs-scroll
        className="scrollbar-hover data-docs-scroll flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-y-auto overscroll-y-contain p-4 md:p-8"
      >
        <h1 className="sr-only">{item.title}</h1>

        <div className="my-auto w-full max-w-5xl">
          <div className="overflow-hidden rounded-3xl bg-stone-100/80 p-2 md:p-3">
            <div className="overflow-hidden rounded-2xl bg-white md:rounded-xl">
              {item.imageSrc ? (
                <div className="relative aspect-16/10 w-full overflow-hidden bg-stone-50">
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt ?? item.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 1024px"
                    className="object-cover object-top"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </main>

      <ComponentDocsDrawer
        mode="template"
        previousHref={prevItem ? `/templates/${prevItem.id}` : undefined}
        nextHref={nextItem ? `/templates/${nextItem.id}` : undefined}
        liveHref={
          item.liveUrl
            ? withReferralParams(item.liveUrl, {
                medium: "templates",
                campaign: "live_preview",
              })
            : undefined
        }
        contactHref="/contact"
        contactLabel="Contact me"
      />
    </div>
  );
}
