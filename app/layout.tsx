import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://kbpenergy.com"),
  title: {
    template: "%s | KBP ENERGY PRIVATE LIMITED",
    default: "KBP ENERGY PRIVATE LIMITED — Energy & Engineering Solutions",
  },
  description:
    "Official corporate portal of KBP ENERGY PRIVATE LIMITED. Incorporated in Odisha, India (CIN: U74999OR2017PTC028012).",
  keywords: [
    "KBP Energy",
    "KBP Energy Private Limited",
    "Energy Engineering",
    "Bhubaneswar Odisha",
    "Engineering Contracting",
  ],
  authors: [{ name: "KBP ENERGY PRIVATE LIMITED" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://kbpenergy.com",
    title: "KBP ENERGY PRIVATE LIMITED",
    description:
      "Energy and engineering solutions provider based in Bhubaneswar, Odisha.",
    siteName: "KBP ENERGY PRIVATE LIMITED",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="font-sans min-h-full flex flex-col bg-white text-slate-900 antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
