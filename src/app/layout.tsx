import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { site } from "@/config/site";
import { preconnect } from "react-dom";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "MAPTECH — Aluminium & uPVC Windows and Doors",
    template: "%s — MAPTECH",
  },
  description: site.description,
  keywords: [
    "aluminium windows",
    "uPVC windows",
    "aluminium doors",
    "uPVC doors",
    "sliding windows",
    "casement windows",
    "window installation",
  ],
  openGraph: {
    type: "website",
    siteName: "MAPTECH",
    title: "MAPTECH — Precision in Every Frame",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "MAPTECH — Precision in Every Frame",
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#202629",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Open the connection to the image CDN early so the hero photo arrives sooner.
  preconnect("https://images.unsplash.com");
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
