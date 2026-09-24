/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import {
  ShieldCheck,
  Briefcase,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Zap,
  Sun,
  Wrench,
  Star,
  FileCheck,
} from "lucide-react";
import {
  getPublishedCompanyProfile,
  getPublishedCompanyWorks,
  getPublishedProjectShowcases,
} from "@/lib/supabase/public-cms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, works, showcases] = await Promise.all([
    getPublishedCompanyProfile(),
    getPublishedCompanyWorks(),
    getPublishedProjectShowcases(),
  ]);

  const featuredShowcases = showcases.filter((s) => s.is_featured);
  const displayShowcases = featuredShowcases.length > 0 ? featuredShowcases : showcases.slice(0, 2);

  const getWorkIcon = (iconName: string) => {
    switch (iconName) {
      case "Sun":
        return <Sun className="h-5 w-5 text-amber-500" />;
      case "Zap":
        return <Zap className="h-5 w-5 text-amber-500" />;
      case "Building2":
        return <Building2 className="h-5 w-5 text-blue-500" />;
      case "ShieldCheck":
        return <ShieldCheck className="h-5 w-5 text-emerald-500" />;
      case "Wrench":
        return <Wrench className="h-5 w-5 text-indigo-500" />;
      default:
        return <Zap className="h-5 w-5 text-emerald-500" />;
    }
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION (Dark Navy with Right Energy Visual & Info Row)           */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-brand-navy-950 text-white">
        {/* Subtle technical background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#162744_1px,transparent_1px),linear-gradient(to_bottom,#162744_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />

        <Container size="default" className="relative z-10 pt-12 sm:pt-16 lg:pt-20 pb-10 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column: Hero Content */}
            <div className="lg:col-span-7 space-y-6">
              {/* Green Pill Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Incorporated under the Companies Act, 2013</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
                {profile.company_name.split("PRIVATE")[0]?.trim() || "KBP ENERGY"} <br />
                <span className="text-emerald-400">
                  {profile.company_name.includes("PRIVATE") ? "PRIVATE LIMITED" : ""}
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-lg sm:text-xl font-medium text-slate-200">
                {profile.tagline || "Reliable Energy, Electrical & Engineering Solutions"}
              </p>

              {/* Description */}
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                {profile.summary ||
                  "An established engineering and contracting firm based in Bhubaneswar, Odisha. Delivering practical, dependable execution across commercial, industrial, and infrastructure assignments."}
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Button
                  href="/projects"
                  variant="secondary"
                  size="lg"
                  className="rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 shadow-md shadow-emerald-950/40"
                >
                  Our Projects
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  href="/contact"
                  variant="outline"
                  size="lg"
                  className="rounded-full bg-white/5 text-white border-white/20 hover:bg-white/15 hover:text-white px-6 backdrop-blur-xs"
                >
                  Get in Touch
                </Button>
              </div>
            </div>

            {/* Right Column: Large Energy/Engineering Visual Composition */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto w-full max-w-md lg:max-w-none rounded-2xl overflow-hidden border border-slate-800 bg-brand-navy-900 shadow-2xl">
                {/* Decorative Energy Visual */}
                <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-slate-900">
                  <img
                    src="https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=80"
                    alt="Energy and electrical transmission infrastructure"
                    className="h-full w-full object-cover object-center opacity-85"
                  />
                  {/* Gradients blending into hero navy */}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-950 via-brand-navy-950/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-brand-navy-950/60 via-transparent to-transparent" />
                </div>

                {/* Right-Side Accent Overlay Message */}
                <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-brand-navy-900/90 backdrop-blur-md border border-slate-700/60 p-4 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <Zap className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Reliable energy &amp; engineering solutions.
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Focused on safety, execution &amp; operational dependability.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Horizontal Company Information Row */}
          <div className="mt-12 sm:mt-16 pt-8 border-t border-slate-800/90 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4 lg:gap-8">
            {/* CIN */}
            <div className="flex items-start gap-3.5 sm:border-r sm:border-slate-800/80 sm:pr-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-emerald-400 border border-white/10">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  CIN
                </span>
                <span className="font-mono text-xs sm:text-sm font-semibold text-slate-100 tracking-wide">
                  {profile.cin_display || "U74999OR2017PTC028012"}
                </span>
              </div>
            </div>

            {/* ESTABLISHED */}
            <div className="flex items-start gap-3.5 sm:border-r sm:border-slate-800/80 sm:pr-4 sm:pl-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-emerald-400 border border-white/10">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  ESTABLISHED
                </span>
                <span className="text-xs sm:text-sm font-semibold text-slate-100">
                  {profile.incorporation_year ? `Incorporated ${profile.incorporation_year}` : "08 Dec 2017"}
                </span>
              </div>
            </div>

            {/* GSTIN / LOCATION */}
            <div className="flex items-start gap-3.5 sm:pl-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-emerald-400 border border-white/10">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {profile.gstin_display ? "GSTIN" : "LOCATION"}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-slate-100 font-mono">
                  {profile.gstin_display || "Bhubaneswar, Odisha"}
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ========================================================================= */}
      {/* 2. ABOUT SECTION (Spacious 3-Part Composition)                            */}
      {/* ========================================================================= */}
      <section className="py-6 sm:py-10">
        <Container size="default">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-stretch">
            {/* LEFT PART: Section Label, Heading & Overview Text */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    ABOUT KBP ENERGY
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-snug">
                  Committed to Quality, Engineering Integrity &amp; Timely Execution
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {profile.full_description ||
                    "KBP ENERGY PRIVATE LIMITED is a private Indian corporation registered in Odisha. Operating with a focus on commercial dependability, hands-on operational supervision, and consistent standards."}
                </p>

                <p className="text-sm text-slate-600 leading-relaxed">
                  We manage our work with direct contractor accountability, ensuring that every project is backed by attentive cost tracking, quality materials, and dedicated labour.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center text-sm font-semibold text-brand-navy-900 hover:text-emerald-700 transition-colors group"
                >
                  <span>Read Full Company Overview</span>
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* MIDDLE PART: Polished Company Particulars Card */}
            <div className="lg:col-span-4">
              <div className="h-full rounded-2xl border border-slate-200/90 bg-slate-50/80 p-6 sm:p-7 flex flex-col justify-between shadow-xs">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-3.5 mb-5 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-brand-navy-700" />
                    <span>Company Particulars</span>
                  </h3>

                  <div className="space-y-5 text-sm">
                    {/* Legal Entity */}
                    <div className="space-y-1">
                      <span className="block text-xs text-slate-500 font-medium">
                        Legal Entity
                      </span>
                      <p className="font-semibold text-slate-900 text-sm">
                        Private Limited Company
                      </p>
                    </div>

                    {/* Date of Incorporation */}
                    <div className="space-y-1 pt-3 border-t border-slate-200/60">
                      <span className="block text-xs text-slate-500 font-medium">
                        Date of Incorporation
                      </span>
                      <p className="font-semibold text-slate-900 text-sm">
                        {profile.incorporation_year ? `Year ${profile.incorporation_year}` : "08 December 2017"}
                      </p>
                    </div>

                    {/* Registration Jurisdiction */}
                    <div className="space-y-1 pt-3 border-t border-slate-200/60">
                      <span className="block text-xs text-slate-500 font-medium">
                        Registration Jurisdiction
                      </span>
                      <p className="font-semibold text-slate-900 text-sm">
                        RoC-Cuttack, Ministry of Corporate Affairs
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center gap-2 text-xs text-emerald-700 font-medium">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Verified Corporate Registration</span>
                </div>
              </div>
            </div>

            {/* RIGHT PART: Large Engineering Visual Card with Quote Overlay */}
            <div className="lg:col-span-4 relative min-h-[300px]">
              <div className="h-full w-full rounded-2xl overflow-hidden relative border border-slate-200 shadow-md bg-slate-900 group">
                <img
                  src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
                  alt="Engineering technician on site"
                  className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-950 via-brand-navy-950/40 to-transparent" />

                {/* Dark Navy Quote-style Overlay Card */}
                <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-brand-navy-900/95 backdrop-blur-md border border-white/10 p-4 sm:p-5 text-white shadow-xl">
                  <p className="text-xs sm:text-sm font-medium leading-relaxed italic text-slate-100">
                    &ldquo;Engineering with purpose. Built around quality, execution and reliability.&rdquo;
                  </p>
                  <p className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase mt-2">
                    — KBP ENERGY PRIVATE LIMITED
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ========================================================================= */}
      {/* 3. WORKS & SERVICES SECTION (Published CMS Services)                      */}
      {/* ========================================================================= */}
      {works.length > 0 && (
        <section className="py-6">
          <Container size="default">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  OUR CAPABILITIES
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Core Engineering Services
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600">
                Full-lifecycle engineering, procurement, and construction services for industrial and utility power infrastructure.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {works.map((work) => (
                <div
                  key={work.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                      {getWorkIcon(work.icon_name)}
                    </div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {work.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{work.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {work.short_summary}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center text-[11px] font-semibold text-brand-navy-900">
                    <FileCheck className="h-3.5 w-3.5 text-emerald-600 mr-1.5" />
                    <span>Turnkey Execution</span>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 4. PROJECTS SECTION (Published CMS Project Showcases)                     */}
      {/* ========================================================================= */}
      <section className="bg-slate-50/70 py-16 border-y border-slate-200">
        <Container size="default">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Label, Heading, Description & Button */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  OUR PROJECTS
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Projects &amp; Execution Work
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed">
                We execute site assignments with attention to safety, technical guidelines, and milestone deadlines.
              </p>

              <div className="pt-2">
                <Button
                  href="/projects"
                  variant="primary"
                  className="rounded-full bg-brand-navy-900 hover:bg-brand-navy-800 text-white font-medium px-5"
                >
                  View All Projects
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Right: Featured Project Showcase Cards */}
            <div className="lg:col-span-7">
              {displayShowcases.length > 0 ? (
                <div className="space-y-4">
                  {displayShowcases.map((sc) => (
                    <div
                      key={sc.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-slate-300 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {sc.category}
                            </span>
                            {sc.is_featured && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                                <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> Featured
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-slate-900">
                            {sc.public_title}
                          </h3>
                        </div>

                        {sc.system_capacity && (
                          <div className="shrink-0 px-3 py-1 bg-brand-navy-50 text-brand-navy-900 border border-brand-navy-100 rounded-lg text-xs font-bold font-mono">
                            {sc.system_capacity}
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed mb-3">
                        {sc.scope_description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
                        {sc.public_location && (
                          <span className="flex items-center gap-1 font-medium text-slate-700">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" /> {sc.public_location}
                          </span>
                        )}
                        {sc.completion_date_label && (
                          <span className="flex items-center gap-1 text-slate-500">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" /> {sc.completion_date_label}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xs relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-navy-50 text-brand-navy-800 border border-brand-navy-100">
                      <Briefcase className="h-7 w-7 text-brand-navy-800" />
                    </div>
                    <div className="space-y-3 text-center sm:text-left">
                      <h3 className="text-base font-bold text-slate-900">
                        Project Archive &amp; Field Records
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Projects and completed work will be added here as documented by company management.
                      </p>
                      <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600 border border-slate-200">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Verified Commercial Records Only
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600 border border-slate-200">
                          <ShieldCheck className="h-3.5 w-3.5 text-brand-navy-700" />
                          No Mock Portfolio Data
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* ========================================================================= */}
      {/* 5. WHY WORK WITH KBP ENERGY                                              */}
      {/* ========================================================================= */}
      <section className="py-6">
        <Container size="default">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              OUR APPROACH
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Why Work With KBP Energy
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              A hands-on, practical approach centered on direct accountability and transparent operations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex gap-4 items-start p-5 rounded-xl bg-slate-50/80 border border-slate-200">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Direct Supervision</h4>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Management oversight on site execution to ensure that work adheres to agreed specifications.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start p-5 rounded-xl bg-slate-50/80 border border-slate-200">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Transparent Costing</h4>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Clear accounting for materials, labour, and project expenditures with zero hidden surprises.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start p-5 rounded-xl bg-slate-50/80 border border-slate-200">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Local Presence</h4>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Deep operational roots in Odisha, providing prompt mobilization and reliable local supplier ties.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ========================================================================= */}
      {/* 6. CONTACT CTA BANNER                                                     */}
      {/* ========================================================================= */}
      <section>
        <Container size="default">
          <div className="rounded-2xl bg-brand-navy-900 text-white p-8 sm:p-12 text-center shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Have a requirement or project inquiry?
              </h2>
              <p className="mt-3 text-slate-300 text-xs sm:text-base max-w-xl mx-auto leading-relaxed">
                Reach out to our office in Bhubaneswar to discuss your contracting, engineering, or project requirements.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button
                  href="/contact"
                  variant="secondary"
                  size="lg"
                  className="rounded-full bg-emerald-600 hover:bg-emerald-500 font-semibold px-6"
                >
                  Contact Our Office
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
