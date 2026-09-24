import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  badge?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  badge,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-12",
        align === "center" ? "text-center mx-auto max-w-3xl" : "text-left max-w-2xl",
        className
      )}
    >
      {badge && (
        <span className="inline-block rounded-full bg-brand-navy-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-navy-700 mb-3 border border-brand-navy-100">
          {badge}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 sm:leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base text-slate-600 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
