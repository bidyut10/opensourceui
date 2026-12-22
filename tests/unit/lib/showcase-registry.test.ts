import { describe, expect, it } from "vitest";

import { getAllShowcaseSlugs, getShowcaseEntry } from "@/lib/showcase/showcase";

describe("showcase registry", () => {
  it("has unique slugs and resolvable entries", () => {
    const slugs = getAllShowcaseSlugs();
    expect(slugs.length).toBeGreaterThan(200);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const slug of slugs) {
      const entry = getShowcaseEntry(slug);
      expect(entry, slug).toBeDefined();
      expect(entry?.file.startsWith("components/")).toBe(true);
      expect(entry?.preview).toBeTruthy();
    }
  });

  it("passes no function props to previews from the server registry", () => {
    for (const slug of getAllShowcaseSlugs()) {
      const preview = getShowcaseEntry(slug)?.preview as
        { props?: Record<string, unknown> } | undefined;
      const fnProps = Object.entries(preview?.props ?? {})
        .filter(([, value]) => typeof value === "function")
        .map(([key]) => key);
      expect(fnProps, slug).toEqual([]);
    }
  });

  it("keeps featured demos available", () => {
    for (const slug of [
      "phone",
      "laptop",
      "slide-to-confirm-button",
      "hold-to-delete-button",
      "login-form",
    ]) {
      expect(getShowcaseEntry(slug)?.slug).toBe(slug);
    }
  });
});
