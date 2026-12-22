import { Suspense, createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { OtpBoxedInput } from "@/components/otp/otp-boxed-input";

describe("OtpBoxedInput", () => {
  it("mounts, rerenders and remounts inside Suspense without errors", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const ref = createRef<HTMLDivElement>();

    const { rerender, unmount } = render(
      <Suspense fallback={null}>
        <OtpBoxedInput ref={ref} autoFocus={false} />
      </Suspense>,
    );
    expect(screen.getAllByRole("textbox")).toHaveLength(6);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);

    rerender(
      <Suspense fallback={null}>
        <OtpBoxedInput ref={ref} autoFocus={false} length={4} />
      </Suspense>,
    );
    expect(screen.getAllByRole("textbox")).toHaveLength(4);

    unmount();
    render(
      <Suspense fallback={null}>
        <OtpBoxedInput autoFocus={false} />
      </Suspense>,
    );
    expect(screen.getAllByRole("textbox")).toHaveLength(6);
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
