import { ImageResponse } from "next/og";

export const alt =
  "Kinlight: one calm, shared place for your family's care updates, appointments, and tasks";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#fbf8f3",
        color: "#14283a",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width="72" height="72" viewBox="0 0 32 32">
          <path
            d="M16 2.5c1 6.5 7 12.5 13.5 13.5C23 17 17 23 16 29.5 15 23 9 17 2.5 16 9 15 15 9 16 2.5Z"
            fill="#a83f22"
          />
        </svg>
        <span style={{ fontSize: 56, fontWeight: 800 }}>Kinlight</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <span style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.1 }}>
          Caring for someone, together.
        </span>
        <span style={{ fontSize: 34, color: "#3d5263" }}>
          Updates, appointments, medicines, and tasks in one shared place.
        </span>
      </div>
      <div
        style={{
          display: "flex",
          alignSelf: "flex-start",
          borderRadius: 999,
          background: "#0f625e",
          color: "#ffffff",
          fontSize: 30,
          fontWeight: 700,
          padding: "14px 32px",
        }}
      >
        Free to start · getkinlight.com
      </div>
    </div>,
    size,
  );
}
