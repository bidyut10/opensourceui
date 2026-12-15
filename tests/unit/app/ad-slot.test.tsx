import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AdSlot } from "@/app/_shared/ads/ad-slot";

type Queue = Record<string, unknown>[] & { loaded?: boolean };

function installQueue(loaded: boolean) {
  const queue = [] as unknown as Queue;
  if (loaded) queue.loaded = true;
  const push = vi.fn(() => 0);
  queue.push = push as unknown as Queue["push"];
  window.adsbygoogle = queue;
  return { queue, push };
}

describe("AdSlot", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    delete window.adsbygoogle;
  });

  it("pushes once when AdSense is already loaded", () => {
    const { push } = installQueue(true);
    const { rerender } = render(<AdSlot label="Test" slotId="1234567890" />);
    rerender(<AdSlot label="Test" slotId="1234567890" />);
    vi.advanceTimersByTime(5000);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("waits for AdSense to load before pushing", () => {
    const { queue, push } = installQueue(false);
    render(<AdSlot label="Test" slotId="1234567890" />);
    expect(push).not.toHaveBeenCalled();

    queue.loaded = true;
    vi.advanceTimersByTime(1000);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("never pushes if unmounted before AdSense loads", () => {
    const { queue, push } = installQueue(false);
    const { unmount } = render(<AdSlot label="Test" slotId="1234567890" />);
    unmount();

    queue.loaded = true;
    vi.advanceTimersByTime(5000);
    expect(push).not.toHaveBeenCalled();
  });

  it("skips slots AdSense has already filled", () => {
    const { push } = installQueue(false);
    const { container } = render(<AdSlot label="Test" slotId="1234567890" />);
    container
      .querySelector("ins")
      ?.setAttribute("data-adsbygoogle-status", "done");

    window.adsbygoogle!.loaded = true;
    vi.advanceTimersByTime(1000);
    expect(push).not.toHaveBeenCalled();
  });
});
