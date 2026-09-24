// =============================================================================
// KBP ENERGY PRIVATE LIMITED — WEBSITE WORKS & SERVICES MANAGER
// Route: /dashboard/website/works
// =============================================================================

import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { BackButton } from "@/components/dashboard/BackButton";
import { WorksManager } from "@/components/dashboard/website/WorksManager";
import { Wrench } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WebsiteWorksPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("public_company_works")
    .select("*")
    .is("deleted_at", null)
    .order("display_order", { ascending: true });

  const works = data || [];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard/website" label="Back to Website CMS" />

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Works & Services Management
                </h1>
                <p className="text-xs text-slate-500">
                  Manage commercial engineering categories, service capabilities, icons, and summaries.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <WorksManager initialWorks={works} />
      </Container>
    </div>
  );
}
