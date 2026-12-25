import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import { loadFonts, OG_SIZE } from "@/lib/og-image";

export const alt = "Join Gitcoin for $100 a year or 10,000 GTC staked";
export const size = OG_SIZE;
export const contentType = "image/png";

const cover = `data:image/png;base64,${fs
  .readFileSync(
    path.join(process.cwd(), "public/assets/join/fund-what-matters-issue-01.png"),
  )
  .toString("base64")}`;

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
        <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.1,
            }}
          >
            <span>See where</span>
            <span>techno-capital</span>
            <span>is headed.</span>
            <span>Help steer it.</span>
          </div>
          <div style={{ marginTop: 36, fontSize: 27, color: "#02E2AC" }}>
            Join Gitcoin: $100 a year, or 10,000 GTC staked
          </div>
        </div>
        <img src={cover} width={352} height={528} />
      </div>
    ),
    { ...OG_SIZE, fonts: loadFonts() },
  );
}
