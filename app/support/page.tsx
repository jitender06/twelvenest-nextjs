import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Support", description: "Contact TwelveNest support." };

export default function Support() {
  return <main className="main">
    <span className="eyebrow">Help</span><h1>Contact TwelveNest support</h1>
    <p className="lead">For account access, testing, safety reports, privacy requests, or a moderation decision, email our support team.</p>
    <div className="card"><h2>Email us</h2><p><a href="mailto:support@coderschain.com?subject=TwelveNest%20support">support@coderschain.com</a></p><p>Include the email used for your TwelveNest account and a short description. Never send your password, sign-in code, or private key.</p><div className="actions"><a className="button" href="mailto:support@coderschain.com?subject=TwelveNest%20support">Open email app</a></div></div>
    <div className="card"><h2>Account deletion</h2><p>You can delete your account in the Android app, or request deletion without the app.</p><Link href="/delete-account">See deletion instructions</Link></div>
  </main>;
}
