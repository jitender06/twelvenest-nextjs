import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "TwelveNest", template: "%s | TwelveNest" },
  description: "TwelveNest helps Android developers coordinate app tests and private feedback.",
};

const links = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/delete-account", label: "Delete account" },
  { href: "/support", label: "Support" },
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <header className="header">
            <div className="header-inner">
              <Link href="/" className="brand"><span className="brand-mark">12</span>TwelveNest</Link>
              <nav className="nav" aria-label="Main navigation">
                {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
              </nav>
            </div>
          </header>
          {children}
          <footer className="footer"><div className="footer-inner"><span>© 2026 CodersChain Technologies</span><nav className="nav" aria-label="Footer navigation">{links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}</nav></div></footer>
        </div>
      </body>
    </html>
  );
}
