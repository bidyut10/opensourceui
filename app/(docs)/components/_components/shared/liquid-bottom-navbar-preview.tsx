"use client";

import { useState } from "react";

import { LogoIcon } from "@/app/(marketing)/_components/logo";
import { LiquidBottomNavbar } from "@/components/navbar/liquid-bottom-navbar";

export function LiquidBottomNavbarPreview() {
  const [activeHref, setActiveHref] = useState("/components");

  return (
    <LiquidBottomNavbar
      logo={<LogoIcon />}
      activeHref={activeHref}
      theme="dark"
      fixed={false}
      onNavigate={(link) => setActiveHref(link.href)}
    />
  );
}
