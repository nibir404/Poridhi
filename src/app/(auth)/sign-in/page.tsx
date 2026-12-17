import type { Metadata } from "next";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { AuthBackdrop } from "@/components/marketing-pages/AuthBackdrop";
import { SignInView } from "@/components/marketing-pages/SignInView";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to launch your lab. No password." };

export default function SignInPage() {
  return (
    <>
      <div className="fixed inset-0 bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-ink)_10%,transparent)_1px,transparent_1.5px)] bg-[length:24px_24px]">
        <AuthBackdrop />
      </div>
      <Suspense>
        <SignInView />
      </Suspense>
      <StateSwitcher
        states={[
          { value: "default", label: "Sign in" },
          { value: "invalid", label: "Invalid email" },
          { value: "sending", label: "Sending link" },
          { value: "sent", label: "Link sent" },
          { value: "expired", label: "Link expired" },
          { value: "oauth", label: "Redirecting (OAuth)" },
        ]}
      />
    </>
  );
}
