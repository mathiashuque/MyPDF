const DEV_FALLBACK_URL = "http://localhost:3000"

function resolveSiteUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL

  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL must be set to the canonical production URL."
      )
    }
    return new URL(DEV_FALLBACK_URL)
  }

  const url = new URL(raw)
  if (url.hostname === "localhost" && process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_SITE_URL must not be localhost in production.")
  }
  return url
}

export const siteConfig = {
  name: "MyPDF",
  description:
    "Merge, split, and convert PDFs online. No account required — upload, process, and download.",
  url: resolveSiteUrl(),
}
