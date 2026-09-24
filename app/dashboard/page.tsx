import React from "react";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { getDashboardData } from "@/lib/dashboard-data";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardClientView } from "@/components/dashboard/DashboardClientView";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();

  // If unauthenticated or no session, redirect to /login
  if (!data) {
    redirect("/login");
  }

  const companyName =
    data.companySettings?.company_name || "KBP ENERGY PRIVATE LIMITED";

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* Private Portal Header (No public Navbar/Footer!) */}
      <DashboardHeader
        userEmail={data.currentUser.email}
        userRole={data.currentUser.role}
        companyName={companyName}
      />

      {/* Main Authenticated Workspace */}
      <main className="flex-1 py-6 sm:py-8">
        <Container size="default">
          <DashboardClientView initialData={data} />
        </Container>
      </main>

      {/* Private Portal Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
        <p>
          {companyName} &bull; Internal Business Management System &bull; Stage 3
        </p>
      </footer>
    </div>
  );
}
