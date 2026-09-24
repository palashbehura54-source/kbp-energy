// =============================================================================
// KBP ENERGY PRIVATE LIMITED — WEBSITE PROJECT SHOWCASE MANAGER
// Route: /dashboard/website/projects
// =============================================================================

import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Container } from "@/components/ui/Container";
import { BackButton } from "@/components/dashboard/BackButton";
import { ProjectShowcaseManager } from "@/components/dashboard/website/ProjectShowcaseManager";
import { FolderKanban } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WebsiteProjectsPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch public showcases and internal projects (for optional linking reference)
  const [showcasesRes, internalProjectsRes] = await Promise.all([
    supabase
      .from("public_project_showcase")
      .select("*")
      .is("deleted_at", null)
      .order("display_order", { ascending: true }),
    supabase
      .from("projects")
      .select("id, name, code")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
  ]);

  const showcases = showcasesRes.data || [];
  const internalProjects = internalProjectsRes.data || [];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 bg-white py-6">
        <Container size="default">
          <div className="space-y-3">
            <BackButton href="/dashboard/website" label="Back to Website CMS" />

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <FolderKanban className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Public Project Showcase
                </h1>
                <p className="text-xs text-slate-500">
                  Curate customer portfolio projects, capacity ratings, key highlights, and featured homepage items.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container size="default">
        <ProjectShowcaseManager
          initialShowcases={showcases}
          internalProjects={internalProjects}
        />
      </Container>
    </div>
  );
}
