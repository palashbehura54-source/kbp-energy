import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import {
  Building2,
  Calendar,
  MapPin,
  ShieldCheck,
  Target,
  Award,
  Users,
  Sparkles,
  Quote,
} from "lucide-react";
import {
  getPublishedCompanyProfile,
  getPublishedAboutContent,
} from "@/lib/supabase/public-cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about KBP ENERGY PRIVATE LIMITED, our corporate registration, mission, and operational focus.",
};

export default async function AboutPage() {
  const [profile, about] = await Promise.all([
    getPublishedCompanyProfile(),
    getPublishedAboutContent(),
  ]);

  return (
    <div className="py-12 sm:py-16 space-y-16">
      {/* Header Banner */}
      <section>
        <Container size="default">
          <SectionHeading
            badge="Corporate Profile"
            title={about.hero_headline || "About KBP ENERGY PRIVATE LIMITED"}
            description={
              about.hero_subheadline ||
              "Established with a commitment to dependable engineering execution and contractor reliability in Bhubaneswar, Odisha."
            }
          />
        </Container>
      </section>

      {/* Verified Corporate Data Card */}
      <section>
        <Container size="default">
          <div className="rounded-xl border border-slate-200 bg-brand-navy-950 text-white p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-emerald-400 mb-6 flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              <span>Statutory &amp; Corporate Identification</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div className="border-l-2 border-emerald-500/40 pl-4 space-y-1">
                <span className="text-xs text-slate-400 font-mono">
                  Corporate Identification Number (CIN)
                </span>
                <p className="font-mono font-semibold text-white tracking-wide">
                  {profile.cin_display || "U74999OR2017PTC028012"}
                </p>
              </div>

              <div className="border-l-2 border-emerald-500/40 pl-4 space-y-1">
                <span className="text-xs text-slate-400 font-mono">Date of Incorporation</span>
                <p className="font-semibold text-white">
                  {profile.incorporation_year ? `Year ${profile.incorporation_year}` : "08 December 2017"}
                </p>
              </div>

              <div className="border-l-2 border-emerald-500/40 pl-4 space-y-1">
                <span className="text-xs text-slate-400 font-mono">Company Category / Class</span>
                <p className="font-semibold text-white">Company limited by Shares / Non-govt</p>
              </div>

              <div className="border-l-2 border-emerald-500/40 pl-4 space-y-1">
                <span className="text-xs text-slate-400 font-mono">Registrar of Companies</span>
                <p className="font-semibold text-white">RoC - Cuttack, Odisha</p>
              </div>

              <div className="border-l-2 border-emerald-500/40 pl-4 space-y-1 sm:col-span-2">
                <span className="text-xs text-slate-400 font-mono">Registered Jurisdiction</span>
                <p className="font-semibold text-white">
                  Ministry of Corporate Affairs, Government of India
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Overview & Founder Message */}
      <section>
        <Container size="default">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-slate-900">Company Overview</h3>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200">
                  Verified Profile
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed text-sm">
                {profile.full_description ||
                  "KBP ENERGY PRIVATE LIMITED operates as an engineering contractor and service provider. Formed to address infrastructure, energy, and electrical requirements, the company focuses on straightforward project coordination, transparent billing, and solid workmanship."}
              </p>
              <p className="text-slate-600 leading-relaxed text-sm">
                With operational headquarters in Bhubaneswar, the firm coordinates procurement, on-site personnel, and equipment to ensure deadlines and quality standards are satisfied.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-4 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Quote className="h-4 w-4 text-emerald-600" />
                    <span>Executive Philosophy</span>
                  </h3>
                </div>
                <p className="text-slate-700 leading-relaxed text-sm italic">
                  &ldquo;{about.founder_message ||
                    "At KBP Energy, we believe in building engineering infrastructure that stands the test of time. Every solar kilowatt and substation panel is executed with uncompromising attention to technical safety, quality materials, and transparent client partnerships."}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 text-xs font-semibold text-slate-800">
                — Management Board, KBP Energy Private Limited
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Mission & Vision */}
      <section className="bg-slate-50 py-16 border-y border-slate-200">
        <Container size="default">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 text-xs font-semibold uppercase tracking-wider mb-3">
              Core Direction
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Mission &amp; Guiding Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-brand-navy-50 flex items-center justify-center text-brand-navy-800 mb-3">
                  <Target className="h-5 w-5" />
                </div>
                <CardTitle>Mission</CardTitle>
                <CardDescription>
                  {about.mission_statement ||
                    "To accelerate the adoption of sustainable solar and electrical infrastructure across Eastern India through engineering excellence, safety, and transparent contracting."}
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700 mb-3">
                  <Award className="h-5 w-5" />
                </div>
                <CardTitle>Vision</CardTitle>
                <CardDescription>
                  {about.vision_statement ||
                    "To be recognized as Eastern India's most dependable and execution-focused renewable energy EPC and electrical contracting partner."}
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 mb-3">
                  <Users className="h-5 w-5" />
                </div>
                <CardTitle>Workmanship &amp; Integrity</CardTitle>
                <CardDescription>
                  Ensuring all materials and on-site works conform to professional standards, treating suppliers, labour personnel, and clients with fairness and accountability.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </Container>
      </section>

      {/* Company Milestones */}
      {about.company_milestones && about.company_milestones.length > 0 && (
        <section>
          <Container size="default">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                OUR JOURNEY
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Company Milestones
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {about.company_milestones.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-2 relative"
                >
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 font-mono">
                    {m.year}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 pt-2">{m.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{m.description}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Leadership Team */}
      {about.leadership_team && about.leadership_team.length > 0 && (
        <section className="bg-slate-50/60 py-12 border-t border-slate-200">
          <Container size="default">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                GOVERNANCE & LEADERSHIP
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Management Team
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {about.leadership_team.map((l, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-slate-200 bg-white shadow-2xs text-center space-y-2"
                >
                  <div className="h-12 w-12 rounded-full bg-brand-navy-50 text-brand-navy-900 font-bold flex items-center justify-center mx-auto border border-brand-navy-100 text-base">
                    {l.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{l.name}</h4>
                  <p className="text-xs font-medium text-emerald-700">{l.role}</p>
                  {l.bio && <p className="text-xs text-slate-500 leading-relaxed mt-2">{l.bio}</p>}
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}
    </div>
  );
}
