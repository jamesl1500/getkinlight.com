import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f625e",
      }}
    >
      <svg width="120" height="120" viewBox="0 0 32 32">
        <path
          d="M16 2.5c1 6.5 7 12.5 13.5 13.5C23 17 17 23 16 29.5 15 23 9 17 2.5 16 9 15 15 9 16 2.5Z"
          fill="#fdf0c2"
        />
      </svg>
    </div>,
    size,
  );
}
