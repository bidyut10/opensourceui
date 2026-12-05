import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/components",
}));

vi.mock("@/app/_shared/navigation/use-hydrated-search-params", () => ({
  useHydratedSearchParams: () => new URLSearchParams(),
  getHydratedSearchParam: () => null,
}));

import { DocsSearchDialog } from "@/app/(docs)/components/_components/shell/docs-search-dialog";

describe("DocsSearchDialog", () => {
  const original = Object.getOwnPropertyDescriptor(
    Element.prototype,
    "scrollTo",
  );

  beforeEach(() => {
    // Simulate runtimes (e.g. headless crawlers) without Element#scrollTo.
    delete (Element.prototype as { scrollTo?: unknown }).scrollTo;
  });

  afterEach(() => {
    if (original)
      Object.defineProperty(Element.prototype, "scrollTo", original);
  });

  it("resets list scroll without relying on Element#scrollTo", async () => {
    const user = userEvent.setup();
    render(<DocsSearchDialog categories={[]} />);

    await user.type(screen.getByRole("textbox", { hidden: true }), "face");

    expect(screen.getByText(/no matches/i, { selector: "p" })).toBeTruthy();
  });
});
