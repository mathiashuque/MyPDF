import type { Metadata } from "next"
import "./globals.css"
import { Geist } from "next/font/google"
import { Navbar } from "@/components/layout/navbar"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "PDF Tools",
  description: "PDF tools project foundation",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  )
}
