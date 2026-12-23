import { Suspense, type ReactNode } from "react";

import { DEFAULT_TEMPLATE_ITEMS } from "@/lib/templates/templates";
import { DocsShellClient } from "@/app/(docs)/components/_components/shell/docs-shell-client";
import type { ShowcaseNavCategoryGroup } from "@/lib/showcase";

const TEMPLATE_NAV_CATEGORIES: ShowcaseNavCategoryGroup[] = [
  {
    category: "Landing pages",
    isCategoryNew: false,
    items: DEFAULT_TEMPLATE_ITEMS.filter(
      (item) => item.status !== "coming-soon" && item.href,
    ).map((item) => ({
      slug: item.id,
      title: item.title,
      category: "Landing pages",
      file: "",
      exportName: item.title,
      description: item.description,
      usage: "",
    })),
  },
];

export default function TemplatesLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full min-w-0 overflow-hidden bg-white" />
      }
    >
      <DocsShellClient categories={TEMPLATE_NAV_CATEGORIES} mode="templates">
        {children}
      </DocsShellClient>
    </Suspense>
  );
}
