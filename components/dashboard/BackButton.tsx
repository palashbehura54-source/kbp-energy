import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  href: string;
  label: string;
  className?: string;
}

export function BackButton({ href, label, className = "" }: BackButtonProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-navy-900 transition-colors py-1 px-1.5 -ml-1.5 rounded-md hover:bg-slate-100/80 group ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-400 group-hover:text-brand-navy-900" />
      <span>{label}</span>
    </Link>
  );
}
