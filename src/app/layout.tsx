import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import { themeScript } from "@/components/providers/Theme";
import { siteDescription, siteName, siteTagline, siteUrl } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${siteName} — Hands-on labs on real machines`, template: `%s · ${siteName}` },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "hands-on labs",
    "DevOps labs",
    "Linux labs",
    "Kubernetes labs",
    "cloud labs",
    "real machines",
    "virtual machine labs",
    "AI exam",
    "AI interview",
    "system design interview",
    "Poridhi",
    "Bangladesh",
  ],
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "education",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
    url: "/",
    title: `${siteName} — ${siteTagline}`,
    description: siteDescription,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${siteName} — ${siteTagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} — ${siteTagline}`,
    description: siteDescription,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${siteName} — ${siteTagline}` }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#080907" },
    { media: "(prefers-color-scheme: light)", color: "#ececE6" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${inter.variable} ${interTight.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
