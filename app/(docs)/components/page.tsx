import {
  getAllShowcaseSlugs,
  getShowcaseByCategory,
} from "@/lib/showcase/showcase";
import {
  JsonLd,
  createPageMetadata,
  getComponentsBreadcrumbJsonLd,
  getComponentsItemListJsonLd,
} from "@/lib/seo";
import {
  getBrowseAllSeoDescription,
  getBrowseAllSeoKeywords,
  getBrowseAllSeoTitle,
} from "@/lib/seo/components-seo";
import { siteConfig } from "@/lib/site";

import { ComponentsPageClient } from "./_components/browse/components-page-client";

const categories = getShowcaseByCategory();
const totalCount = getAllShowcaseSlugs().length;
const allItems = categories.flatMap((group) =>
  group.items.map((item) => ({
    slug: item.slug,
    title: item.title,
    description: item.description,
  })),
);

export const metadata = createPageMetadata({
  title: getBrowseAllSeoTitle(),
  description: getBrowseAllSeoDescription(totalCount),
  path: "/components",
  keywords: getBrowseAllSeoKeywords(),
});

export default function ComponentsPage() {
  return (
    <>
      <JsonLd
        data={getComponentsBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Components", path: "/components" },
        ])}
      />
      <JsonLd
        data={getComponentsItemListJsonLd(
          allItems,
          "Opensource UI Components",
          `${siteConfig.url}/components`,
        )}
      />
      <ComponentsPageClient categories={categories} totalCount={totalCount} />
    </>
  );
}
