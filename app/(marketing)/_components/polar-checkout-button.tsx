"use client";

import { useEffect } from "react";

import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/buttons/glossy-action-button";
import { cn } from "@/lib/cn";
import { Tooltip } from "@/app/_shared/tooltip";

type PolarCheckoutButtonProps = Readonly<{
  href: string;
  children: React.ReactNode;
  className?: string;
  theme?: "light" | "dark";
  variant?: ButtonVariant;
  size?: ButtonSize;
}>;

/**
 * Polar Checkout Link trigger. Works on static export — no backend.
 * Prefers embedded checkout when the Polar script loads; otherwise opens the link.
 * @see https://polar.sh/docs/features/checkout/links
 */
export function PolarCheckoutButton({
  href,
  children,
  className,
  theme = "light",
  variant,
  size = "md",
}: PolarCheckoutButtonProps) {
  useEffect(() => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-polar-embed="true"]',
    );
    if (existing) return;

    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/@polar-sh/checkout@0.1/dist/embed.global.js";
    script.defer = true;
    script.dataset.autoInit = "true";
    script.dataset.polarEmbed = "true";
    document.body.appendChild(script);
  }, []);

  const resolvedVariant: ButtonVariant =
    variant ?? (theme === "dark" ? "primary" : "outline");

  if (!href) {
    return (
      <Tooltip
        label="Add your Polar Checkout Link in lib/site.ts"
        side="top"
        className="w-full"
      >
        <Button
          type="button"
          disabled
          fullWidth
          size={size}
          variant={resolvedVariant}
          className={cn("cursor-not-allowed opacity-50", className)}
        >
          Checkout soon
        </Button>
      </Tooltip>
    );
  }

  return (
    <Button
      href={href}
      fullWidth
      size={size}
      variant={resolvedVariant}
      data-polar-checkout
      data-polar-checkout-theme={theme}
      className={className}
    >
      {children}
    </Button>
  );
}
