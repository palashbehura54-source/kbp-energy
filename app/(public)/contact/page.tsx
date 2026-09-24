import React from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { MapPin, Phone, Mail, Clock, Building2, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import {
  getPublishedCompanyProfile,
  getPublishedContactContent,
} from "@/lib/supabase/public-cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with KBP ENERGY PRIVATE LIMITED for energy, contracting, and engineering requirements in Bhubaneswar, Odisha.",
};

export default async function ContactPage() {
  const [profile, contact] = await Promise.all([
    getPublishedCompanyProfile(),
    getPublishedContactContent(),
  ]);

  return (
    <div className="py-12 sm:py-16 space-y-16">
      <section>
        <Container size="default">
          <SectionHeading
            badge="Get In Touch"
            title="Contact KBP ENERGY PRIVATE LIMITED"
            description="Have an inquiry, project proposal, or contracting requirement? Reach out to our registered office."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column: Contact Particulars */}
            <div className="lg:col-span-5 space-y-6">
              <Card className="p-6 shadow-2xs">
                <h3 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-brand-navy-800" />
                  <span>Office &amp; Legal Details</span>
                </h3>

                <div className="space-y-4 text-sm">
                  {/* Verified Address */}
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-semibold text-slate-900 text-xs">
                        Registered Office
                      </span>
                      <address className="not-italic text-slate-600 text-xs mt-0.5 leading-relaxed">
                        {contact.registered_office_address ||
                          "Plot No. 43, Rangabazar, Bhubaneswar, Khordha, Odisha – 751014, India"}
                      </address>
                    </div>
                  </div>

                  {contact.site_office_address && (
                    <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                      <MapPin className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="block font-semibold text-slate-900 text-xs">
                          Site / Yard Office
                        </span>
                        <address className="not-italic text-slate-600 text-xs mt-0.5 leading-relaxed">
                          {contact.site_office_address}
                        </address>
                      </div>
                    </div>
                  )}

                  {/* Primary Phone */}
                  <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                    <Phone className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-semibold text-slate-900 text-xs">
                        Phone Hotlines
                      </span>
                      <p className="text-xs text-slate-700 mt-0.5 font-medium">
                        {contact.primary_phone || "+91 94370 00000"}
                      </p>
                      {contact.secondary_phone && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          Alt / Helpline: {contact.secondary_phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Primary Email */}
                  <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                    <Mail className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-semibold text-slate-900 text-xs">
                        Official Communications
                      </span>
                      <p className="text-xs text-slate-700 mt-0.5 font-medium">
                        {contact.primary_email || "info@kbpenergy.com"}
                      </p>
                      {contact.inquiry_email && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          Tenders / Inquiries: {contact.inquiry_email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Business Hours */}
                  <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                    <Clock className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-semibold text-slate-900 text-xs">
                        Working Hours
                      </span>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {contact.working_hours ||
                          "Monday – Saturday: 9:00 AM – 6:30 PM IST\nSunday: Closed"}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Statutory Note */}
              <div className="rounded-xl bg-brand-navy-50 border border-brand-navy-100 p-4 text-xs text-brand-navy-900 space-y-1 shadow-2xs">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Verified Corporate Entity</span>
                </div>
                <p className="text-slate-600 font-mono text-[11px]">
                  CIN: {profile.cin_display || "U74999OR2017PTC028012"}
                </p>
                {profile.gstin_display && (
                  <p className="text-slate-600 font-mono text-[11px]">
                    GSTIN: {profile.gstin_display}
                  </p>
                )}
                <p className="text-slate-500 text-[10px] mt-1">
                  Registered with Registrar of Companies (RoC), Cuttack, Odisha.
                </p>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7">
              <Card className="p-6 sm:p-8 shadow-2xs">
                <h3 className="text-lg font-bold text-slate-900 mb-2">Send an Official Message</h3>
                <p className="text-xs text-slate-500 mb-6">
                  Fill out the form below for business inquiries, project proposals, or official consultations.
                </p>

                <ContactForm />
              </Card>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
