import type { Metadata, Viewport } from "next";
import { Jost, Oswald, Geist_Mono } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

// Stand-ins for Neuzeit Grotesk (a commercial font):
//   Jost   ≈ Neuzeit Grotesk Light/Regular (geometric grotesk) for small text
//   Oswald ≈ Neuzeit Grotesk Condensed Bold for the big words
// To use the real thing, put the licensed .woff2 files in src/fonts and swap in, e.g.:
//   import localFont from "next/font/local";
//   const display = localFont({ src: "../fonts/NeuzeitGrotesk-CondBold.woff2", variable: "--font-big" });
const jost = Jost({ variable: "--font-text", subsets: ["latin"] });
const display = Oswald({ variable: "--font-big", subsets: ["latin"], weight: ["700"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: site.name,
  description: site.tagline,
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jost.variable} ${display.variable} ${geistMono.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
