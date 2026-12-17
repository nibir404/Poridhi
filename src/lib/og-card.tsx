import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * Branded 1200×630 social share card (Open Graph + Twitter/X, also used by
 * LinkedIn, Slack, WhatsApp, Discord, Facebook). Left: brand, eyebrow, title,
 * subtitle. Right: a small product window so the preview reads as the product.
 */
export const OG_SIZE = { width: 1200, height: 630 };

export type OgCardInput = {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  /** Which product preview to draw on the right. */
  variant?: "lab" | "exam" | "interview" | "pricing" | "library";
};

const C = {
  frame: "#080907",
  window: "#0F100E",
  card: "#171815",
  line: "#24261F",
  ink: "#EEEEE5",
  ink2: "#C8CBBE",
  ink3: "#9DA193",
  ink4: "#8D9084",
  accent: "#B0B3FC",
  success: "#94C7A0",
  warning: "#E8B187",
  danger: "#FF9198",
  docker: "#2496ED",
};

async function asset(rel: string) {
  return readFile(path.join(process.cwd(), rel));
}

let cache: Promise<{ fonts: NonNullable<ConstructorParameters<typeof ImageResponse>[1]>["fonts"]; mark: string }> | null = null;
function load() {
  cache ??= (async () => {
    const [r, m, b, mono, icon] = await Promise.all([
      asset("src/assets/fonts/inter-400.woff"),
      asset("src/assets/fonts/inter-500.woff"),
      asset("src/assets/fonts/inter-600.woff"),
      asset("src/assets/fonts/jetbrains-mono-500.woff"),
      asset("src/app/icon.png"),
    ]);
    return {
      fonts: [
        { name: "Inter", data: r, weight: 400 as const, style: "normal" as const },
        { name: "Inter", data: m, weight: 500 as const, style: "normal" as const },
        { name: "Inter", data: b, weight: 600 as const, style: "normal" as const },
        { name: "Mono", data: mono, weight: 500 as const, style: "normal" as const },
      ],
      mark: `data:image/png;base64,${icon.toString("base64")}`,
    };
  })();
  return cache;
}

function Dot({ c }: { c: string }) {
  return <div style={{ width: 10, height: 10, borderRadius: 5, background: c, display: "flex" }} />;
}

function Row({ ok, text, meta }: { ok: boolean | null; text: string; meta?: string }) {
  const color = ok === null ? C.ink4 : ok ? C.success : C.danger;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderTop: `1px solid ${C.line}` }}>
      <div style={{ width: 16, height: 16, borderRadius: 8, border: `2px solid ${color}`, background: ok ? color : "transparent", display: "flex" }} />
      <div style={{ display: "flex", flex: 1, fontSize: 17, color: ok === null ? C.ink3 : C.ink2 }}>{text}</div>
      {meta && <div style={{ display: "flex", fontFamily: "Mono", fontSize: 14, color: C.ink4 }}>{meta}</div>}
    </div>
  );
}

function Preview({ variant }: { variant: OgCardInput["variant"] }) {
  const bar = (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", borderBottom: `1px solid ${C.line}` }}>
      <Dot c="#3A3C34" />
      <Dot c="#3A3C34" />
      <Dot c="#3A3C34" />
      <div style={{ display: "flex", marginLeft: 10, fontSize: 14, color: C.ink4 }}>
        {variant === "exam" ? "AI exam · Users and groups" : variant === "interview" ? "AI interview · URL shortener" : variant === "pricing" ? "Full access · yearly" : variant === "library" ? "Lab library · 700+ labs" : "Introduction To jq"}
      </div>
      <div style={{ display: "flex", marginLeft: "auto", fontFamily: "Mono", fontSize: 14, color: variant === "exam" ? C.warning : C.success }}>
        {variant === "exam" ? "24:18" : variant === "interview" ? "REC 02:41" : variant === "pricing" ? "Hands-on" : variant === "library" ? "34 groups" : "1h 12m left"}
      </div>
    </div>
  );

  let body: React.ReactNode;
  if (variant === "exam") {
    body = (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", padding: "14px 14px 12px", fontSize: 18, color: C.ink }}>4 of 6 checks pass</div>
        <Row ok text="Group devs exists" meta="0.2s" />
        <Row ok text="alice and bob are in devs" meta="0.3s" />
        <Row ok={false} text="sudoers file is valid" meta="0.4s" />
        <Row ok text="Homes have .bash_aliases" meta="0.2s" />
        <Row ok={null} text="2 hidden checks run on submit" />
      </div>
    );
  } else if (variant === "interview") {
    body = (
      <div style={{ display: "flex", flexDirection: "column", padding: 16, gap: 14 }}>
        <div style={{ display: "flex", fontSize: 18, color: C.ink, lineHeight: 1.3 }}>How are short URLs redirected to the long URL?</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {[40, 70, 52, 88, 60, 96, 74, 48, 82, 58, 66, 90, 44, 72, 56, 80].map((h, i) => (
            <div key={i} style={{ display: "flex", width: 8, height: h * 0.5, borderRadius: 4, background: i % 3 ? C.accent : C.ink3 }} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {["Browser", "Redirect", "Cache"].map((n, i) => (
            <div key={n} style={{ display: "flex", padding: "10px 14px", border: `1.5px solid ${[C.accent, C.success, C.warning][i]}`, borderRadius: 4, fontSize: 15, color: C.ink2 }}>
              {n}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (variant === "pricing") {
    body = (
      <div style={{ display: "flex", flexDirection: "column", padding: 18, gap: 10 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 500, color: C.ink3, marginRight: 2 }}>BDT</div>
          <div style={{ display: "flex", fontSize: 54, fontWeight: 600, color: C.ink, letterSpacing: -2 }}>25,000</div>
          <div style={{ display: "flex", fontSize: 18, color: C.ink3 }}>/ year</div>
        </div>
        {["Every lab on a real machine", "AI exams and AI interviews", "Puku AI editor credits", "Certificates you can verify"].map((t) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 17, color: C.ink2 }}>
            <div style={{ display: "flex", width: 8, height: 8, background: C.success }} />
            {t}
          </div>
        ))}
      </div>
    );
  } else if (variant === "library") {
    body = (
      <div style={{ display: "flex", flexWrap: "wrap", padding: 14, gap: 10 }}>
        {[
          ["Linux For DevOps", C.warning],
          ["Docker", C.docker],
          ["Kubernetes", "#326CE5"],
          ["AWS Core", "#FF9900"],
          ["Terraform", "#7B42BC"],
          ["System design", C.danger],
        ].map(([t, c]) => (
          <div key={t} style={{ display: "flex", flexDirection: "column", gap: 8, width: 196, padding: 12, background: C.card, border: `1px solid ${C.line}`, borderRadius: 2 }}>
            <div style={{ display: "flex", width: 26, height: 26, borderRadius: 4, background: c }} />
            <div style={{ display: "flex", fontSize: 15, color: C.ink }}>{t}</div>
          </div>
        ))}
      </div>
    );
  } else {
    body = (
      <div style={{ display: "flex", flexDirection: "column", padding: 16, gap: 8, fontFamily: "Mono", fontSize: 16 }}>
        <div style={{ display: "flex", color: C.success }}>ubuntu@lab:~$ <span style={{ color: C.ink, marginLeft: 8 }}>jq --version</span></div>
        <div style={{ display: "flex", color: C.ink3 }}>jq-1.7.1</div>
        <div style={{ display: "flex", color: C.success }}>ubuntu@lab:~$ <span style={{ color: C.ink, marginLeft: 8 }}>jq &apos;.[0].state&apos; vms.json</span></div>
        <div style={{ display: "flex", color: C.warning }}>&quot;running&quot;</div>
        <div style={{ display: "flex", marginTop: 6, alignItems: "center", gap: 10, padding: "10px 12px", background: "rgba(148,199,160,0.1)", border: "1px solid rgba(148,199,160,0.35)", borderRadius: 4, fontFamily: "Inter", fontSize: 16, color: C.success }}>
          4 of 4 checks passed · +40 coins
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", width: 460, background: C.window, border: `1px solid ${C.line}`, borderRadius: 10, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
      {bar}
      {body}
    </div>
  );
}

export async function renderOgCard({ title, eyebrow, subtitle, variant = "lab" }: OgCardInput) {
  const { fonts, mark } = await load();
  const long = title.length > 34;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: C.frame,
          backgroundImage: "radial-gradient(circle at 78% 30%, rgba(176,179,252,0.20), transparent 52%), radial-gradient(rgba(238,238,229,0.07) 1.4px, transparent 1.4px)",
          backgroundSize: "100% 100%, 26px 26px",
          fontFamily: "Inter",
          color: C.ink,
        }}
      >
        {/* Four-colour brand rule */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, display: "flex" }}>
          {[C.accent, C.success, C.warning, C.docker].map((c) => (
            <div key={c} style={{ display: "flex", flex: 1, background: c }} />
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 56px 72px", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mark} width={52} height={52} alt="" style={{ borderRadius: 12 }} />
            <div style={{ display: "flex", fontSize: 34, fontWeight: 600, letterSpacing: -1 }}>Poridhi</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {eyebrow && (
              <div style={{ display: "flex", fontFamily: "Mono", fontSize: 20, letterSpacing: 3, color: C.accent, textTransform: "uppercase" }}>{eyebrow}</div>
            )}
            <div style={{ display: "flex", fontSize: long ? 58 : 68, fontWeight: 600, lineHeight: 1.04, letterSpacing: -2.5 }}>{title}</div>
            {subtitle && <div style={{ display: "flex", fontSize: 26, lineHeight: 1.35, color: C.ink3, maxWidth: 540 }}>{subtitle}</div>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 21, color: C.ink4 }}>
            <span>poridhi.io</span>
            <span>·</span>
            <span>Hands-on labs on real machines</span>
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", paddingRight: 56 }}>
          <Preview variant={variant} />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
