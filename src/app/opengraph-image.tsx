import { ImageResponse } from "next/og";

export const alt = "Poridhi — Break it. Fix it. Then you own it. Hands-on labs on real machines.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Ring of eight petals, echoing the Poridhi mark. */
function Ring({ px }: { px: number }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg width={px} height={px} viewBox="0 0 100 100">
      <defs>
        <linearGradient id="p" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB347" />
          <stop offset="0.55" stopColor="#F2545B" />
          <stop offset="1" stopColor="#4B1D6B" />
        </linearGradient>
      </defs>
      {petals.map((deg) => (
        <ellipse key={deg} cx="50" cy="14" rx="9" ry="13" fill="url(#p)" transform={`rotate(${deg} 50 50) rotate(35 50 14)`} />
      ))}
    </svg>
  );
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#080907",
          backgroundImage: "radial-gradient(circle at 85% 20%, rgba(176,179,252,0.22), transparent 55%), radial-gradient(rgba(236,236,230,0.08) 1.5px, transparent 1.5px)",
          backgroundSize: "100% 100%, 28px 28px",
          color: "#ECECE6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Ring px={64} />
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1 }}>Poridhi</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.05, letterSpacing: -3, maxWidth: 980 }}>Break it. Fix it. Then you own it.</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, color: "#B0B3FC" }}>
            <div style={{ width: 14, height: 14, background: "#B0B3FC" }} />
            Hands-on labs on real machines
          </div>
        </div>
        <div style={{ display: "flex", gap: 32, fontSize: 24, color: "#9A9B93" }}>
          <span>700+ labs</span>
          <span>·</span>
          <span>AI exams</span>
          <span>·</span>
          <span>AI interviews</span>
          <span>·</span>
          <span>Puku AI editor</span>
        </div>
      </div>
    ),
    size,
  );
}
