import React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  isLink?: boolean;
  variant?: "dark" | "light";
}

export function Logo({ className, isLink = true, variant = "dark" }: LogoProps) {
  const content = (
    <div className={cn("flex items-center", className)}>
      <div className={cn("flex items-center", variant === "light" ? "bg-white/95 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm" : "")}>
        <Image
          src="/branding/kbp-energy-logo.png"
          alt="KBP Energy Private Limited"
          width={240}
          height={80}
          className="h-9 w-auto object-contain"
          priority
        />
      </div>
    </div>
  );

  if (isLink) {
    return (
      <Link href="/" className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
