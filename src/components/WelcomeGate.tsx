"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { WelcomeIdentityScreen } from "@/components/WelcomeIdentityScreen";

export function WelcomeGate() {
  const { mounted, profile } = useApp();
  const pathname = usePathname();

  // Do not gate before hydration completes, or if already signed in locally, or already on /welcome
  if (!mounted || profile || pathname === "/welcome") {
    return null;
  }

  return <WelcomeIdentityScreen mode="gate" />;
}
