import { notFound } from "next/navigation";

import {
  getCategoryGroupBySlug,
  getCategoryPath,
  getCategorySlug,
  getShowcaseByCategory,
} from "@/lib/showcase";
import {
  JsonLd,
  createPageMetadata,
  getComponentsBreadcrumbJsonLd,
  getComponentsItemListJsonLd,
} from "@/lib/seo";
import {
  getCategorySeoDescription,
  getCategorySeoKeywords,
  getCategorySeoTitle,
} from "@/lib/seo/components-seo";
import { siteConfig } from "@/lib/site";

import { ComponentsCatalog } from "../../_components/browse/components-catalog";

export const dynamicParams = false;

type CategoryPageProps = Readonly<{
  params: Promise<{ category: string }>;
}>;

export async function generateStaticParams() {
  return getShowcaseByCategory().map((group) => ({
    category: getCategorySlug(group.category),
  }));
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { category } = await params;
  const categories = getShowcaseByCategory();
  const group = getCategoryGroupBySlug(categories, category);
  if (!group) return {};

  return createPageMetadata({
    title: getCategorySeoTitle(group.category),
    description: getCategorySeoDescription(group.category, group.items.length),
    path: getCategoryPath(group.category),
    keywords: getCategorySeoKeywords(group.category),
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const categories = getShowcaseByCategory();
  const group = getCategoryGroupBySlug(categories, category);
  if (!group) notFound();

  const categoryPath = getCategoryPath(group.category);

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <JsonLd
        data={getComponentsBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Components", path: "/components" },
          { name: group.category, path: categoryPath },
        ])}
      />
      <JsonLd
        data={getComponentsItemListJsonLd(
          group.items,
          `${group.category} React Components`,
          `${siteConfig.url}${categoryPath}`,
        )}
      />
      <main
        id="main-content"
        data-docs-scroll
        className="scrollbar-hover data-docs-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain"
      >
        <ComponentsCatalog categories={categories} category={group.category} />
      </main>
    </div>
  );
}
