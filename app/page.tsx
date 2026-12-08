import Image from "next/image";
import Link from "next/link";

const features = [
  { number: "01", title: "Find your next test partner", body: "Browse Android apps from other developers and send a clear, one-to-one test request." },
  { number: "02", title: "Follow each app’s access steps", body: "Keep group links, opt-in instructions, and Play links together while you test." },
  { number: "03", title: "Stay in touch and share feedback", body: "Coordinate in chat and send private, useful feedback directly to the app owner." },
];

export default function Home() {
  return <main className="landing">
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">A community for Android app developers</span>
        <h1>Build better apps,<br /><span>one test at a time.</span></h1>
        <p className="lead">TwelveNest helps developers find test partners, organize app access, and exchange thoughtful feedback in one place.</p>
        <div className="actions"><Link className="button" href="/support">Explore TwelveNest</Link><Link className="text-link" href="/terms">How it works</Link></div>
        <p className="fine-print">Testing activity in TwelveNest does not verify Google Play opt-in or guarantee production access.</p>
      </div>
      <div className="hero-art" aria-label="TwelveNest app logo">
        <div className="glow" />
        <Image className="hero-logo" src="/twelvenest-logo.png" alt="TwelveNest" width={360} height={360} priority />
        <div className="float-card"><span className="float-dot" /> Find a test. Share feedback. Grow together.</div>
      </div>
    </section>
    <section className="features-section">
      <div className="section-heading"><span className="eyebrow">A simpler testing workflow</span><h2>Everything around your test, together.</h2><p>Keep the coordination clear, so developers can focus on making their apps better.</p></div>
      <div className="feature-grid">{features.map((feature) => <article className="feature-card" key={feature.number}><span className="feature-number">{feature.number}</span><h3>{feature.title}</h3><p>{feature.body}</p></article>)}</div>
    </section>
    <section className="closing-card"><div><span className="eyebrow">TwelveNest</span><h2>Make testing feel more connected.</h2><p>Questions about the service, your account, or your data? We’ve made the important information easy to find.</p></div><div className="closing-links"><Link href="/support">Get support <span>↗</span></Link><Link href="/privacy">Read the privacy policy <span>↗</span></Link><Link href="/delete-account">Manage or delete your account <span>↗</span></Link></div></section>
  </main>;
}
