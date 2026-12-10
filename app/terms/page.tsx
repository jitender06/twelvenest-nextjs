import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Rules and responsibilities for using TwelveNest app testing and community services.",
};

const sections = [
  ["service", "The service"],
  ["eligibility-account", "Eligibility and your account"],
  ["testing-swaps", "App testing and swaps"],
  ["karma-play", "Karma and Google Play"],
  ["community-safety", "Community rules, reports, and blocks"],
  ["your-content", "Your content and visibility"],
  ["availability-deletion", "Availability, restrictions, and deletion"],
  ["terms-contact", "Changes and contact"],
];

export default function Terms() {
  return <main className="mx-auto w-full max-w-[920px] flex-1 break-words px-4 py-7 sm:px-7 sm:py-11">
    <span className="eyebrow mb-2 block">Legal · Using TwelveNest responsibly</span>
    <h1 className="my-3 text-[clamp(34px,8vw,52px)] leading-[1.08] tracking-[-.055em]">Terms of Service</h1>
    <p className="mb-5 text-[13px] leading-relaxed text-[#626d88]">Last updated 10 December 2026 · CodersChain Technologies, Jaipur, Rajasthan, India</p>
    <p className="mb-3 max-w-[740px] text-base leading-7 text-[#626d88] sm:text-lg">These terms explain what TwelveNest provides and what members are responsible for. By creating or using an account, you agree to these Terms and our <Link href="/privacy">Privacy Policy</Link>. Please read them before listing an app or joining a test.</p>
    <p className="mb-6 text-sm leading-relaxed text-[#626d88]">Questions or concerns? <a href="mailto:support@coderschain.com?subject=TwelveNest%20terms">Contact support</a>.</p>

    <nav className="my-6 rounded-2xl border border-[#dfe5f2] bg-gradient-to-br from-[#f8f9ff] to-white p-[18px] shadow-[0_8px_24px_#142d8808] sm:px-6 sm:py-[22px]" aria-label="Terms of Service sections">
      <h2 className="mb-3 text-[17px] font-bold tracking-tight">On this page</h2>
      <ol className="my-0 grid list-decimal grid-cols-1 gap-1 pl-5 text-[#626d88] sm:grid-cols-2 sm:gap-x-7">{sections.map(([id, label]) => <li key={id} className="py-1 leading-snug"><a className="inline-block min-h-8 py-1 text-sm underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]" href={`#${id}`}>{label}</a></li>)}</ol>
    </nav>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="service"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">1. The service</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">TwelveNest is a community service for Android developers to publish app information, find other developers, coordinate voluntary app-testing swaps, share testing instructions, communicate, and exchange private feedback. App owners are responsible for the app, test access, links, eligibility instructions, and information they provide. TwelveNest does not operate Google Play’s testing programs.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="eligibility-account"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">2. Eligibility and your account</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">You must be at least 14 years old and meet any higher minimum age that applies where you live. You are responsible for maintaining access to the Google account used to sign in and for activity carried out through your account. Keep your profile and app information accurate, and tell us if you suspect unauthorized access.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">Use only information and images you have the right to submit. Do not impersonate another person, misrepresent your relationship to an app, or submit misleading tester counts or testing records.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="testing-swaps"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">3. App testing and swaps</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">A swap is a voluntary arrangement between members to test one another’s apps. When you accept one, follow the app owner’s current Play test instructions and only confirm a step after you have actually completed it. App availability can depend on the owner’s Play Console configuration, country, account eligibility, rollout timing, or other Google Play requirements. Contact the owner if an app is unavailable or instructions do not work.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">Testing progress may include user-confirmed setup steps and, when you enable Android Usage Access, observed foreground activity for apps in active swaps. These records are limited signals for coordination. They do not independently verify Play opt-in continuity, prove the quality or results of a test, or guarantee that Google will grant production access.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">Members can end a swap or block another member using the controls available in the app. A block may stop further messages and end active swaps or pending requests between those members. Do not use swaps to pressure someone into a rating, review, purchase, or other unrelated action.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="karma-play"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">4. Karma and Google Play</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">Karma is an optional, non-monetary in-app participation measure. It has no cash value and cannot be exchanged for money, goods, Google Play installs, ratings, reviews, or a promise of test results.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">You must not buy, sell, exchange, or solicit Google Play ratings or reviews; manipulate installs, rankings, or engagement; fabricate testing activity; or claim that TwelveNest guarantees a particular number of testers or production approval. Private feedback within TwelveNest is separate from a public Play Store review. Google independently controls Play testing eligibility and production-access decisions.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="community-safety"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">5. Community rules, reports, and blocks</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">Do not post or send threats, harassment, hate speech, sexual exploitation, spam, scams, malware, unlawful material, impersonation, or another person’s private information without permission. Do not evade blocks, abuse reporting tools, or use the service to coordinate harmful activity.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">You can report objectionable content or a member and block members in the app. Reports may be reviewed by authorized moderators, and TwelveNest may remove content, restrict access, suspend an account, or take other appropriate action. A report does not guarantee a particular outcome or response time. For urgent safety or legal concerns, contact the appropriate local authorities as well.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="your-content"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">6. Your content and visibility</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">You retain ownership of content you submit. You grant TwelveNest a limited, non-exclusive permission to host, store, display to the audiences you select, transmit, and review that content as necessary to operate, secure, and moderate the service. This permission ends when the content is deleted, except where copies need to remain for another participant, safety, legal obligations, or backup recovery.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">App listings, developer profile details, and community posts are intended to be visible to other members according to their in-app visibility. Swap messages and private feedback are shown to their participants and may be accessed by authorized moderators for safety or support. You are responsible for checking the audience before posting and for the accuracy and legality of what you submit.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="availability-deletion"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">7. Availability, restrictions, and deletion</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">We work to keep TwelveNest available and secure, but features may change, be interrupted, or be unavailable. We may limit or suspend access to address a violation, security risk, legal requirement, or harm to members. Where practical, we will use reasonable steps to explain significant restrictions and provide a way to contact support.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">You can delete your account in the app or start a request through the <Link href="/delete-account">web account-deletion page</Link>. Deletion can remove access to your account and its associated information. Content already delivered to another member, or records retained for safety, legal, or backup purposes, may not disappear immediately or from another person’s device. Details are in the <Link href="/privacy">Privacy Policy</Link>.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="terms-contact"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">8. Changes and contact</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">We may update these terms when the service or applicable requirements change. We will update the date above and, when a change materially affects your rights or responsibilities, provide notice or request acceptance before continued use as required.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">These terms are subject to consumer and other protections that cannot be waived under the laws that apply to you. For support, a moderation concern, or a question about these terms, contact <a href="mailto:support@coderschain.com?subject=TwelveNest%20terms">support@coderschain.com</a>.</p>
    </section>
  </main>;
}
