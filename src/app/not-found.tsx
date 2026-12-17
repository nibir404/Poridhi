import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="dot-grid flex min-h-dvh items-center justify-center bg-window p-6">
      <div className="flex w-full max-w-[440px] flex-col items-center gap-4 text-center">
        <span className="font-mono text-[56px] leading-none font-medium text-ink-4">404</span>
        <h1 className="text-[22px] leading-7 font-medium text-ink">This page doesn&apos;t exist</h1>
        <p className="text-[14px] leading-[21px] text-ink-3">The link may be old or mistyped. Here are good places to continue.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/app" className="btn-sheen flex h-8 items-center rounded-[4px] bg-accent px-3 text-[13px] font-medium text-on-accent hover:bg-accent-hover">
            Your dashboard
          </Link>
          <Link href="/app/lab-groups" className="flex h-8 items-center rounded-[4px] border border-line bg-card px-3 text-[13px] text-ink-2 hover:bg-raised hover:text-ink">
            Lab groups
          </Link>
          <Link href="/" className="flex h-8 items-center rounded-[4px] border border-line bg-card px-3 text-[13px] text-ink-2 hover:bg-raised hover:text-ink">
            Home page
          </Link>
        </div>
      </div>
    </main>
  );
}
