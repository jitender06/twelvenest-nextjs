import Link from "next/link";

export default function Home() {
  return <main className="main">
    <span className="eyebrow">TwelveNest</span>
    <h1>Better app tests, together.</h1>
    <p className="lead">TwelveNest helps Android developers coordinate reciprocal tests, follow app access steps, and exchange private feedback.</p>
    <div className="card"><h2>Information and help</h2><p>Read how the service works, how we handle information, or how to request account deletion.</p><div className="actions"><Link className="button" href="/support">Get support</Link><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Service</Link><Link href="/delete-account">Delete account</Link></div></div>
  </main>;
}
