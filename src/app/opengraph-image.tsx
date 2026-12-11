import { ImageResponse } from "next/og";

export const alt = "NEXORA — Project management, refined";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares a link. */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 80,
        color: "#fafafa",
        backgroundColor: "#0b0d14",
        backgroundImage: "radial-gradient(circle at 85% 15%, #3b34a8, #0b0d14 60%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <svg width="72" height="72" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="9" fill="#5046e5" />
          <path
            d="M10 22V10l12 12V10"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ fontSize: 40, letterSpacing: 10 }}>NEXORA</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 92, letterSpacing: -3, lineHeight: 1.05 }}>
          Project management, refined.
        </div>
        <div style={{ fontSize: 34, color: "#b4b8c5" }}>
          Projects, tasks, and team progress in one clear view.
        </div>
      </div>
    </div>,
    size,
  );
}
