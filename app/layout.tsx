import type { Metadata } from "next"
import { Geist } from "next/font/google"
import { cn } from "@/lib/utils"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  metadataBase: new URL("https://twelvenest.coderschain.com"),
  title: { default: "TwelveNest — Better app tests, together", template: "%s | TwelveNest" },
  description: "Find Android app test partners, organize access steps, and exchange private feedback with TwelveNest.",
  applicationName: "TwelveNest",
  icons: { icon: "/favicon.ico", shortcut: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: {
    title: "TwelveNest — Better app tests, together",
    description: "A community for Android app developers to coordinate tests and exchange useful feedback.",
    siteName: "TwelveNest",
    type: "website",
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="min-h-svh bg-background text-foreground antialiased">{children}</body>
    </html>
  )
}
