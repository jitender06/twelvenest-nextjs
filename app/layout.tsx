import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL("https://twelvenest.coderschain.com"),
  title: { default: "TwelveNest — Better app tests, together", template: "%s | TwelveNest" },
  description: "Find Android app test partners, organize access steps, and exchange private feedback with TwelveNest.",
  applicationName: "TwelveNest",
  icons: { icon: "/favicon.ico", shortcut: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: { title: "TwelveNest — Better app tests, together", description: "A community for Android app developers to coordinate tests and exchange useful feedback.", siteName: "TwelveNest", type: "website" },
};

const links = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/child-safety", label: "Child Safety" },
  { href: "/delete-account", label: "Delete account" },
  { href: "/support", label: "Support" },
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={cn("font-sans", geist.variable)}><body><div className="shell">
    <header className="header"><div className="header-inner">
      <Link href="/" className="brand"><Image src="/twelvenest-mark.png" alt="" width={40} height={40} /><span>TwelveNest</span></Link>
      <nav className="nav" aria-label="Main navigation">{links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}</nav>
    </div></header>
    {children}
    <footer className="footer"><div className="footer-inner"><span>© 2026 CodersChain Technologies</span><nav className="nav" aria-label="Footer navigation">{links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}</nav></div></footer>
  </div></body></html>;
}
