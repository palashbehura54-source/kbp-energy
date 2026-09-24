// =============================================================================
// KBP ENERGY PRIVATE LIMITED — WEBSITE CONTENT CMS DASHBOARD
// Route: /dashboard/website
// =============================================================================

import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { BackButton } from "@/components/dashboard/BackButton";
import { CMSOverview } from "@/components/dashboard/website/CMSOverview";
import { Globe } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WebsiteCMSPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch status and count across all 5 CMS tables for this company
  const [profileRes, worksRes, showcasesRes, aboutRes, contactRes] = await Promise.all([
    supabase.from("public_company_profile").select("is_published").is("deleted_at", null).limit(1),
    supabase.from("public_company_works").select("id, is_published").is("deleted_at", null),
    supabase.from("public_project_showcase").select("id, is_published").is("deleted_at", null),
    supabase.from("public_about_content").select("is_published").is("deleted_at", null).limit(1),
    supabase.from("public_contact_content").select("is_published").is("deleted_at", null).limit(1),
  ]);

  const profilePublished = profileRes.data?.[0]?.is_published ?? true;
  const works = worksRes.data || [];
  const worksCount = works.length;
  const worksPublishedCount = works.filter((w) => w.is_published).length;

  const showcases = showcasesRes.data || [];
  const showcasesCount = showcases.length;
  const showcasesPublishedCount = showcases.filter((s) => s.is_published).length;

  const aboutPublished = aboutRes.data?.[0]?.is_published ?? true;
  const contactPublished = contactRes.data?.[0]?.is_published ?? true;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard" label="Back to Dashboard" />

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Website Content Management
                </h1>
                <p className="text-xs text-slate-500">
                  Manage and publish corporate profile, services, showcase, about, and contact details for the public website.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <CMSOverview
          stats={{
            profilePublished,
            worksCount,
            worksPublishedCount,
            showcasesCount,
            showcasesPublishedCount,
            aboutPublished,
            contactPublished,
          }}
        />
      </Container>
    </div>
  );
}
