/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/layout.tsx
 *
 * Description:
 * This is the root layout that wraps every page in the LittleSteps application.
 * Its inputs are the page content rendered by each route and the global
 * stylesheet with the design tokens. Processing loads Plus Jakarta Sans for body text and
 * Young Serif for large headings through next/font (self-hosted at build time, so no extra request to Google at
 * runtime), sets the document language to Canadian English, and defines the
 * default page title, description, and theme colour used by browsers and search
 * engines. The output is the outer <html> and <body> structure shared by the
 * public website, the sign-in pages, and all three role-based portals.
 */
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Young_Serif } from "next/font/google";
import "./globals.css";

// ---- Font ----
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// Warm serif used only for large page headings.
const youngSerif = Young_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-young-serif",
  display: "swap",
});

// ---- Metadata ----
export const metadata: Metadata = {
  title: {
    default: "LittleSteps Early Learning Centre · Calgary Daycare",
    template: "%s · LittleSteps",
  },
  description:
    "Licensed infant, toddler, preschool, and before & after school care in Calgary. View programs and fees, apply online, or join the waitlist.",
};

export const viewport: Viewport = {
  themeColor: "#4DFFBC",
};

// ---- Layout ----
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-CA" className={`${jakarta.variable} ${youngSerif.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
