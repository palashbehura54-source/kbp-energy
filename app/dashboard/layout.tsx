import React from "react";
import type { Metadata } from "next";
import { PortalSessionGate } from "@/components/auth/PortalSessionGate";

export const metadata: Metadata = {
  title: "Business Portal",
  description: "Internal Business Management System for KBP ENERGY PRIVATE LIMITED",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PortalSessionGate>
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        {children}
      </div>
    </PortalSessionGate>
  );
}
