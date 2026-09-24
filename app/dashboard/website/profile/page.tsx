// =============================================================================
// KBP ENERGY PRIVATE LIMITED — WEBSITE COMPANY PROFILE EDITOR
// Route: /dashboard/website/profile
// =============================================================================

import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { BackButton } from "@/components/dashboard/BackButton";
import { ProfileEditor } from "@/components/dashboard/website/ProfileEditor";
import { DEFAULT_PROFILE } from "@/lib/supabase/public-cms";
import { Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WebsiteProfilePage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("public_company_profile")
    .select("*")
    .is("deleted_at", null)
    .limit(1)
    .single();

  const profile = data || {
    ...DEFAULT_PROFILE,
    id: "",
    company_id: "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard/website" label="Back to Website CMS" />

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Company Profile
                </h1>
                <p className="text-xs text-slate-500">
                  Corporate overview, registered company name, legal tax disclosures, and tagline.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <ProfileEditor initialProfile={profile} />
      </Container>
    </div>
  );
}
