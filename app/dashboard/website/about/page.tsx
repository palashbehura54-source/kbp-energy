// =============================================================================
// KBP ENERGY PRIVATE LIMITED — WEBSITE ABOUT PAGE EDITOR
// Route: /dashboard/website/about
// =============================================================================

import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { BackButton } from "@/components/dashboard/BackButton";
import { AboutEditor } from "@/components/dashboard/website/AboutEditor";
import { DEFAULT_ABOUT } from "@/lib/supabase/public-cms";
import { FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WebsiteAboutPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("public_about_content")
    .select("*")
    .is("deleted_at", null)
    .limit(1)
    .single();

  const about = data || {
    ...DEFAULT_ABOUT,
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
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  About Us Page Content
                </h1>
                <p className="text-xs text-slate-500">
                  Edit corporate mission, vision, milestone timeline, and verified leadership team details.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <AboutEditor initialAbout={about} />
      </Container>
    </div>
  );
}
