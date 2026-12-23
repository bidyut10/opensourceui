import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

import { TemplatesBrowser } from "./_components/templates-browser";

export const metadata = createPageMetadata({
  title: `Templates | ${siteConfig.displayName}`,
  description:
    "Next.js and Tailwind CSS templates crafted with clean typography, motion, and responsive layouts.",
  path: "/templates",
});

export default function TemplatesPage() {
  return <TemplatesBrowser />;
}
