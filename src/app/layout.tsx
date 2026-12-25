import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Inter_Tight } from "next/font/google";
import "./globals.css";
import { TopNav } from "@/components/layout/top-nav";
import { Footer } from "@/components/layout/footer";
import { CommandPalette } from "@/components/layout/command-palette";
import { getGlobalSearchIndex } from "@/lib/data/repository";
import { withBasePath } from "@/lib/base-path";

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
  metadataBase: new URL("https://rrsathe.github.io/CivicPulse/"),
  title: "CivicPulse | PCMC & PMC Public Projects & Contractor Intelligence",
  description:
    "Multi-page civic infrastructure & contractor accountability dashboard for Pune Municipal Corporation (PMC) and Pimpri-Chinchwad Municipal Corporation (PCMC).",
  icons: {
    icon: withBasePath("/icon-64.png"),
    shortcut: withBasePath("/icon-64.png"),
    apple: withBasePath("/apple-icon.png"),
  },
  openGraph: {
    title: "CivicPulse | PCMC & PMC Public Projects & Contractor Intelligence",
    description:
      "Track municipal infrastructure budgets, contractor risk, ward-level equity, and project execution across PMC and PCMC.",
    url: "https://rrsathe.github.io/CivicPulse/",
    siteName: "CivicPulse",
    type: "website",
    images: [
      {
        url: withBasePath("/og-image.png"),
        width: 1200,
        height: 630,
        alt: "CivicPulse PCMC & PMC Public Projects Dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CivicPulse | PCMC & PMC Public Projects & Contractor Intelligence",
    description:
      "Track municipal infrastructure budgets, contractor risk, ward-level equity, and project execution across PMC and PCMC.",
    images: [withBasePath("/og-image.png")],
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
