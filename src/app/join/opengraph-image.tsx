import { ImageResponse } from "next/og";
import { loadFonts, OG_SIZE } from "@/lib/og-image";

export const alt = "Join Gitcoin for $100 a year or 10,000 GTC staked";
export const size = OG_SIZE;
export const contentType = "image/png";

const SEEDS = Array.from({ length: 200 }, (_, i) => {
  const angle = i * 2.39996;
  const distance = 9.4 * Math.sqrt(i + 0.5);
  const r = 1.4 + distance / 36;
  return { r, x: 180 + distance * Math.cos(angle), y: 330 + distance * Math.sin(angle) };
});

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
          backgroundColor: "#1C1A17",
          color: "#FBFAF9",
          fontFamily: "BDOGrotesk, sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05 }}>
            Join Gitcoin. Fund what matters.
          </div>
          <div style={{ marginTop: 36, fontSize: 34, color: "#02E2AC" }}>
            $100 a year, or 10,000 GTC staked
          </div>
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            width: 360,
            height: 500,
            padding: 28,
            backgroundColor: "#F6E5DF",
            color: "#33141F",
            fontSize: 38,
            fontWeight: 700,
            lineHeight: 1.05,
          }}
        >
          <div>What if we could fund</div>
          <div style={{ color: "#B93A4B" }}>what we love?</div>
          {SEEDS.map((s, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: s.x - s.r,
                top: s.y - s.r,
                width: s.r * 2,
                height: s.r * 2,
                borderRadius: 99,
                backgroundColor: i % 13 === 0 ? "#C98A2B" : "#B93A4B",
              }}
            />
          ))}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: loadFonts() },
  );
}
