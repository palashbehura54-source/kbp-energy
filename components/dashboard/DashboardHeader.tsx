import React from "react";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/layout/Logo";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { PortalNav } from "@/components/dashboard/PortalNav";
import { ShieldCheck } from "lucide-react";

interface DashboardHeaderProps {
  userEmail: string;
  userRole: "admin" | "office";
  companyName?: string;
}

export function DashboardHeader({
  userEmail,
  userRole,
  companyName = "KBP ENERGY PRIVATE LIMITED",
}: DashboardHeaderProps) {
  return (
    <header className="bg-white sticky top-0 z-40 shadow-xs">
      <div className="border-b border-slate-200">
        <Container size="default">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand & Portal Label */}
            <div className="flex items-center gap-3">
              <Logo isLink={false} />
              <div className="hidden sm:block h-6 w-px bg-slate-200" />
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Internal Portal
                </span>
                <span className="text-[10px] text-slate-500 font-medium truncate max-w-[200px]">
                  {companyName}
                </span>
              </div>
            </div>

            {/* User Profile & Sign Out */}
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
                <div className="h-7 w-7 rounded-full bg-brand-navy-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {userEmail ? userEmail.charAt(0).toUpperCase() : "U"}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-900 truncate max-w-[150px] sm:max-w-[200px]">
                    {userEmail}
                  </span>
                  <span className="text-[10px] font-medium text-emerald-700 flex items-center gap-1 capitalize">
                    <ShieldCheck className="h-3 w-3" />
                    {userRole === "admin" ? "Administrator" : "Office Staff"}
                  </span>
                </div>
              </div>

              <SignOutButton />
            </div>
          </div>
        </Container>
      </div>

      {/* Sub Navigation Bar for Private Portal Modules */}
      <PortalNav />
    </header>
  );
}
