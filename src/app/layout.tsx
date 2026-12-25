import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Inter_Tight } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/layout/top-nav";
import { Footer } from "@/components/layout/footer";
import { CommandPalette } from "@/components/layout/command-palette";
import { getGlobalSearchIndex } from "@/lib/data/repository";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-garnett",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
  variable: "--font-apercu",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "CivicPulse | PCMC & PMC Public Projects & Contractor Intelligence",
  description:
    "Multi-page civic infrastructure & contractor accountability dashboard for Pune Municipal Corporation (PMC) and Pimpri-Chinchwad Municipal Corporation (PCMC).",
  icons: {
    icon: "/logo.webp",
    shortcut: "/logo.webp",
    apple: "/logo.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const searchIndex = getGlobalSearchIndex();

  return (
    <html
      lang="en"
      className={`${hankenGrotesk.variable} ${interTight.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#1f2023] antialiased">
        <TopNav />
        <CommandPalette index={searchIndex} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
