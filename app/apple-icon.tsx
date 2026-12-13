import { ImageResponse } from "next/og";
import { ShareMark } from "@/lib/shareCard";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** iOS rounds the corners itself, so the square behind the mark is filled with its own color. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1f1c2c" }}>
        <ShareMark size={180} />
      </div>
    ),
    size,
  );
}
