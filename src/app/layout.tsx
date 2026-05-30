import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Topon Mohonto | Growth Strategist & CRM Architect",
  description:
    "Results-oriented Growth Strategist with 7+ years engineering high-performance marketing ecosystems. Generated $10M+ revenue and built 500+ automation pipelines for 50+ global brands.",
  keywords: [
    "Growth Strategist",
    "CRM Architect",
    "Digital Marketing",
    "GoHighLevel",
    "HubSpot",
    "Automation",
    "AI",
    "SEO",
  ],
  authors: [{ name: "Topon Mohonto" }],
  openGraph: {
    title: "Topon Mohonto | Growth Strategist & CRM Architect",
    description:
      "7+ years engineering high-performance marketing ecosystems. $10M+ revenue generated. 500+ automation pipelines built.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
