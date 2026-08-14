import { ImageResponse } from "next/og"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        background: "#18181b",
        color: "#fafafa",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            width: 64,
            height: 82,
            border: "10px solid #fafafa",
            borderTopRightRadius: 30,
          }}
        />
        <div style={{ fontSize: 96, fontWeight: 700 }}>MyPDF</div>
      </div>
      <div style={{ fontSize: 34, color: "#a1a1aa" }}>
        Merge, split, and convert PDFs online
      </div>
    </div>,
    { ...size }
  )
}
