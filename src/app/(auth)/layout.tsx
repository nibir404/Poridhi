import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { privateRobots } from "@/lib/seo";

export const metadata: Metadata = { robots: privateRobots };

/** Full-screen account flow (sign in, onboarding, pay): no marketing nav or footer. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-page text-ink">
      <header className="relative z-20 flex h-16 items-center px-4 sm:px-6 lg:hidden">
        <Link href="/" aria-label="Poridhi home">
          <Image src="/assets/marketing-pages/logo-small.png" alt="Poridhi" width={96} height={16} className="h-4 w-24" />
        </Link>
      </header>
      <main className="relative flex grow flex-col items-center justify-center px-4 pt-4 pb-12 sm:px-6 lg:py-16">{children}</main>
    </div>
  );
}
