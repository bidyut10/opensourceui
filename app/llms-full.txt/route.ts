import {
  getAllShowcaseSlugs,
  getCategoryPath,
  getShowcaseNavByCategory,
} from "@/lib/showcase";
import { siteConfig } from "@/lib/site";
import { DEFAULT_TEMPLATE_ITEMS } from "@/lib/templates/templates";

export const dynamic = "force-static";

export function GET() {
  const categories = getShowcaseNavByCategory();
  const totalComponents = getAllShowcaseSlugs().length;
  const templates = DEFAULT_TEMPLATE_ITEMS.filter(
    (item) => item.status !== "coming-soon" && item.href,
  );

  const lines: string[] = [
    `# ${siteConfig.displayName} — Full Component & Template Index`,
    "",
    `> ${siteConfig.description}`,
    "",
    `- Website: ${siteConfig.url}`,
    `- Components directory: ${siteConfig.url}/components`,
    `- Comparison & guide: ${siteConfig.url}/compare`,
    `- Templates: ${siteConfig.url}/templates`,
    `- License: ${siteConfig.license.name} (${siteConfig.license.url})`,
    `- GitHub: ${siteConfig.github.url}`,
    `- Total components: ${totalComponents} across ${categories.length} categories`,
    "",
    "## Categories",
    "",
  ];

  for (const group of categories) {
    lines.push(
      `- **${group.category}** (${group.items.length}): ${siteConfig.url}${getCategoryPath(group.category)}`,
    );
  }

  lines.push("", "## All Components", "");

  for (const group of categories) {
    lines.push(`### ${group.category}`, "");
    for (const item of group.items) {
      lines.push(
        `- **${item.title}** (\`${item.exportName}\`) — ${item.description}`,
        `  - URL: ${siteConfig.url}/components/${item.slug}`,
        `  - Source file: \`${item.file}\``,
        `  - Usage: \`${item.usage.replace(/\s+/g, " ").trim()}\``,
      );
    }
    lines.push("");
  }

  if (templates.length > 0) {
    lines.push("## Templates", "");
    for (const tpl of templates) {
      lines.push(
        `- **${tpl.title}** — ${tpl.description}`,
        `  - URL: ${siteConfig.url}/templates/${tpl.id}`,
      );
    }
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
