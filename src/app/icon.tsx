import { ImageResponse } from "next/og"

export const size = { width: 32, height: 32 }
export const contentType = "image/png"

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#18181b",
        borderRadius: 6,
      }}
    >
      <div
        style={{
          width: 14,
          height: 18,
          border: "3px solid #fafafa",
          borderTopRightRadius: 8,
        }}
      />
    </div>,
    { ...size }
  )
}
