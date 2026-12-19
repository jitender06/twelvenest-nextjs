import Image from "next/image"
import Link from "next/link"

const links = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/child-safety", label: "Child Safety" },
  { href: "/delete-account", label: "Delete account" },
  { href: "/support", label: "Support" },
]

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="shell public-site">
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <Image src="/twelvenest-mark.png" alt="" width={40} height={40} />
            <span>TwelveNest</span>
          </Link>
          <nav className="nav" aria-label="Main navigation">
            <Link href="/#how">How it works</Link>
            <Link href="/#faq">FAQ</Link>
            <Link href="/support">Support</Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="footer">
        <div className="footer-inner">
          <span>© 2026 CodersChain Technologies</span>
          <nav className="nav" aria-label="Footer navigation">
            {links.map((link) => (
              <Link href={link.href} key={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  )
}
