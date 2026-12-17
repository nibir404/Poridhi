import path from "node:path";
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // Mic is used by the AI interview (answer out loud); everything else is off.
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  // Pin the workspace root to this folder (a stray lockfile in the home directory confused Next's detection).
  outputFileTracingRoot: path.join(__dirname),
  poweredByHeader: false,
  // The share-image route reads fonts and the logo from disk; ship them with the function.
  outputFileTracingIncludes: {
    "/og": ["./src/assets/fonts/**/*", "./src/app/icon.png"],
    "/opengraph-image": ["./src/assets/fonts/**/*", "./src/app/icon.png"],
    "/twitter-image": ["./src/assets/fonts/**/*", "./src/app/icon.png"],
  },
  images: { formats: ["image/avif", "image/webp"] },
  // Lab library and lab groups are one tab now.
  async redirects() {
    return [{ source: "/app/library", destination: "/app/lab-groups", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Private screens: also tell crawlers via header, in case a page's metadata is missed.
      ...["/app/:path*", "/app", "/lab/:path*", "/exam/:path*", "/interview/:path*", "/quiz/:path*", "/start/:path*", "/start", "/sign-in"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ];
  },
};

export default nextConfig;
