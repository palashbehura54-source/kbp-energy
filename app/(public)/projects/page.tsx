import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import {
  Briefcase,
  Building,
  Layers,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Calendar,
  Zap,
  Star,
} from "lucide-react";
import { getPublishedProjectShowcases } from "@/lib/supabase/public-cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects & Execution Work",
  description:
    "Portfolio of contracted works, engineering assignments, and project history for KBP ENERGY PRIVATE LIMITED.",
};

export default async function ProjectsPage() {
  const showcases = await getPublishedProjectShowcases();

  return (
    <div className="py-12 sm:py-16 space-y-16">
      <section>
        <Container size="default">
          <SectionHeading
            badge="Project Portfolio"
            title="Projects &amp; Completed Works"
            description="A record of contracting assignments and energy infrastructure works undertaken by KBP ENERGY PRIVATE LIMITED."
          />

          {showcases.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {showcases.map((sc) => (
                <div
                  key={sc.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xs hover:shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {sc.category}
                        </span>
                        {sc.is_featured && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> Featured
                          </span>
                        )}
                      </div>

                      {sc.system_capacity && (
                        <div className="shrink-0 px-2.5 py-1 bg-brand-navy-50 text-brand-navy-900 border border-brand-navy-100 rounded-lg text-xs font-bold font-mono">
                          {sc.system_capacity}
                        </div>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{sc.public_title}</h3>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {sc.scope_description}
                    </p>

                    {sc.highlights && sc.highlights.length > 0 && (
                      <div className="pt-2 space-y-1.5">
                        {sc.highlights.map((h, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-3 flex-wrap">
                      {sc.public_location && (
                        <span className="flex items-center gap-1 text-slate-600 font-medium">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" /> {sc.public_location}
                        </span>
                      )}
                      {sc.client_industry && (
                        <span className="text-slate-400 font-mono text-[11px]">
                          • {sc.client_industry}
                        </span>
                      )}
                    </div>

                    {sc.completion_date_label && (
                      <span className="flex items-center gap-1 text-slate-500 text-[11px]">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />{" "}
                        {sc.completion_date_label}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Clean, professional empty state for projects */
            <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-navy-50 text-brand-navy-800 mb-4">
                <Briefcase className="h-7 w-7 text-brand-navy-800" />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                Project Archive in Progress
              </h3>

              <p className="mt-2 text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Projects and completed work records will be added here as validated by the company management. Real project entries will automatically sync once linked to the management database.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Verified Commercial Records Only
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-navy-700" />
                  No Mock Portfolio Data
                </span>
              </div>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-slate-200 flex flex-wrap justify-center gap-4">
            <Button href="/contact" variant="primary">
              Discuss a New Project <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </Container>
      </section>

      {/* Project Execution Categories Preview */}
      <section className="bg-slate-50 py-16 border-y border-slate-200">
        <Container size="default">
          <SectionHeading
            badge="Categories"
            title="Execution Capabilities by Sector"
            description="Our project execution capabilities across different functional domains."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3 mb-3">
                <Building className="h-5 w-5 text-brand-navy-700" />
                <h4 className="text-base font-semibold text-slate-900">Commercial Facilities</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Electrical panel installations, internal cabling, emergency backup connections, and building maintenance.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3 mb-3">
                <Layers className="h-5 w-5 text-brand-navy-700" />
                <h4 className="text-base font-semibold text-slate-900">Industrial &amp; Utility</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Distribution line setups, heavy-duty switchboard integration, equipment connections, and load management.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3 mb-3">
                <Briefcase className="h-5 w-5 text-brand-navy-700" />
                <h4 className="text-base font-semibold text-slate-900">Infrastructure Support</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Site labour management, dedicated material handling, testing protocols, and compliance verification.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
