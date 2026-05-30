import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import AuthProvider from "@/components/auth-provider";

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
    "Portfolio of Topon Mohonto — 7+ years engineering high-performance marketing ecosystems. $10M+ revenue generated, 500+ automation pipelines, 50+ global brands served.",
  keywords: [
    "Topon Mohonto",
    "Growth Strategist",
    "CRM Architect",
    "Marketing Automation",
    "GoHighLevel",
    "HubSpot",
    "AI Marketing",
  ],
  openGraph: {
    title: "Topon Mohonto | Growth Strategist & CRM Architect",
    description:
      "7+ years engineering high-performance marketing ecosystems. $10M+ revenue, 500+ automation pipelines.",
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
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
