import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Geist } from "next/font/google"

import "../globals.css"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { SiteBackground } from "@/components/layout/site-background"
import { MotionProvider } from "@/components/motion/motion-provider"
import { siteConfig } from "@/config/site"
import { getDictionary } from "@/i18n/dictionaries"
import { LOCALES, isLocale } from "@/i18n/config"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return {
    metadataBase: siteConfig.url,
    title: {
      default: dict.meta.homeTitle,
      template: `%s | ${siteConfig.name}`,
    },
    description: dict.meta.description,
    applicationName: siteConfig.name,
    keywords: ["merge pdf", "split pdf", "convert pdf", "pdf tools"],
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      url: `/${lang}`,
      siteName: siteConfig.name,
      title: dict.meta.homeTitle,
      description: dict.meta.description,
      locale: lang === "es" ? "es_ES" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.homeTitle,
      description: dict.meta.description,
    },
  }
}

export default async function RootLayout({ children, params }: LayoutProps) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return (
    <html lang={lang} className={cn("font-sans", geist.variable)}>
      <body className="flex min-h-dvh flex-col antialiased">
        {/* Reveal animations rely on JavaScript; without it this forces every
            animated element back to its final, fully visible resting state. */}
        <noscript>
          <style>{`.js-reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>

        <MotionProvider>
          <SiteBackground />
          <Navbar lang={lang} dict={dict} />
          {children}
          <Footer lang={lang} dict={dict} />
        </MotionProvider>
      </body>
    </html>
  )
}
