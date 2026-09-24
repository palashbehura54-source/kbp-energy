// =============================================================================
// KBP ENERGY PRIVATE LIMITED — WEBSITE CONTACT PAGE EDITOR
// Route: /dashboard/website/contact
// =============================================================================

import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { BackButton } from "@/components/dashboard/BackButton";
import { ContactEditor } from "@/components/dashboard/website/ContactEditor";
import { DEFAULT_CONTACT } from "@/lib/supabase/public-cms";
import { PhoneCall } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WebsiteContactPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("public_contact_content")
    .select("*")
    .is("deleted_at", null)
    .limit(1)
    .single();

  const contact = data || {
    ...DEFAULT_CONTACT,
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
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Contact Details & Offices
                </h1>
                <p className="text-xs text-slate-500">
                  Update public communications channels, registered address, and support hours.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <ContactEditor initialContact={contact} />
      </Container>
    </div>
  );
}
