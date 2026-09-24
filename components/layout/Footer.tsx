import React from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/layout/Logo";
import { MapPin, Building2 } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-brand-navy-950 text-slate-300">
      <Container size="default" className="py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Company Profile */}
          <div className="space-y-4">
            <Logo variant="light" />
            <p className="text-xs text-slate-400 leading-relaxed">
              Energy and engineering solutions provider incorporated in Odisha, India. Committed to reliable project execution and quality workmanship.
            </p>
            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="font-mono text-[11px]">CIN: U74999OR2017PTC028012</span>
              </div>
              <p className="text-[11px] text-slate-500">Inc. Date: 08 December 2017</p>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Company
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white transition-colors">
                  Projects & Work
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Registered Office */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Registered Office
            </h3>
            <div className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
              <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <address className="not-italic">
                Plot No. 43, Rangabazar,<br />
                Bhubaneswar, Khordha,<br />
                Odisha – 751014, India
              </address>
            </div>
          </div>

          {/* Column 4: Communication Details (Placeholder Note) */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">
              Official Communication
            </h3>
            <div className="rounded-md border border-slate-800 bg-slate-900/50 p-3 space-y-2 text-xs">
              <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <span>[Editable Contact Details]</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Official phone numbers, email addresses, and direct enquiry channels can be updated in the system settings.
              </p>
              <div className="pt-1">
                <Link
                  href="/contact"
                  className="text-xs text-emerald-400 hover:text-emerald-300 underline font-medium"
                >
                  Visit Contact Page &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {currentYear} KBP ENERGY PRIVATE LIMITED. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-slate-300 transition-colors">
              Business Portal Login
            </Link>
            <span className="text-slate-700">|</span>
            <span className="text-slate-500">Registered with RoC-Cuttack</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
