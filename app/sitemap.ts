import type { MetadataRoute } from "next";

import {
  getAllShowcaseSlugs,
  getCategoryPath,
  getShowcaseNavByCategory,
} from "@/lib/showcase";
import { DEFAULT_TEMPLATE_ITEMS } from "@/lib/templates/templates";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const slugs = getAllShowcaseSlugs();
  const categories = getShowcaseNavByCategory();
  const templates = DEFAULT_TEMPLATE_ITEMS.filter(
    (item) => item.status !== "coming-soon" && item.href,
  );

  return [
    {
      url: siteConfig.url,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/components`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/templates`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/compare`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${siteConfig.url}/license`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteConfig.url}/dmca`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/privacy`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/terms`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/careers`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteConfig.url}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}${siteConfig.sponsorship.path}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...categories.map((group) => ({
      url: `${siteConfig.url}${getCategoryPath(group.category)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...templates.map((template) => ({
      url: `${siteConfig.url}/templates/${template.id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...slugs.map((slug) => ({
      url: `${siteConfig.url}/components/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
