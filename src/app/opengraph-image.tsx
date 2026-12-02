import { ImageResponse } from "next/og";

export const alt = "P. Mohana Priya | AI & Full Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #070d20 0%, #1a2457 60%, #3b2a7a 100%)",
          color: "#f4f6ff",
        }}
      >
        <div style={{ fontSize: 30, color: "#8fcaff", letterSpacing: 4 }}>PORTFOLIO</div>
        <div style={{ fontSize: 88, fontWeight: 700, marginTop: 20 }}>P. Mohana Priya</div>
        <div style={{ fontSize: 40, marginTop: 20, color: "#c9b5ff" }}>
          AI &amp; Full Stack Developer
        </div>
      </div>
    ),
    size
  );
}
