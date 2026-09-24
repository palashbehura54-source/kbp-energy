import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  href?: string;
}

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  href,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-md";

  const variants = {
    primary:
      "bg-brand-navy-900 text-white hover:bg-brand-navy-800 focus-visible:ring-brand-navy-900 shadow-sm",
    secondary:
      "bg-brand-green-700 text-white hover:bg-brand-green-800 focus-visible:ring-brand-green-700 shadow-sm",
    outline:
      "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 hover:text-brand-navy-900 focus-visible:ring-brand-navy-900",
    ghost:
      "text-slate-700 hover:bg-slate-100 hover:text-brand-navy-900 focus-visible:ring-brand-navy-900",
  };

  const sizes = {
    sm: "h-9 px-3 text-xs",
    md: "h-10 px-4 py-2 text-sm",
    lg: "h-11 px-6 text-base",
  };

  const combinedClassName = cn(baseStyles, variants[variant], sizes[size], className);

  if (href) {
    return (
      <Link href={href} className={combinedClassName}>
        {children}
      </Link>
    );
  }

  return (
    <button
      className={combinedClassName}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
