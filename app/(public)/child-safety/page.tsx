import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Child Safety Standards",
  description:
    "TwelveNest's standards for preventing and responding to child sexual abuse and exploitation.",
};

const sections = [
  ["zero-tolerance", "Zero-tolerance standards"],
  ["reporting", "How to report a concern"],
  ["response", "Review and response"],
  ["contact", "Child safety contact"],
];

const cardClass =
  "scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:p-7";
const bodyClass = "mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base";
const headingClass =
  "mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]";

export default function ChildSafety() {
  return (
    <main className="mx-auto flex w-full max-w-[920px] flex-1 flex-col gap-4 break-words px-4 py-7 sm:gap-5 sm:px-7 sm:py-11">
      <header>
        <span className="eyebrow mb-2 block">Safety · TwelveNest</span>
        <h1 className="my-3 text-[clamp(34px,8vw,52px)] leading-[1.08] tracking-[-.055em]">
          Child Safety Standards
        </h1>
        <p className="mb-2 text-[13px] leading-relaxed text-[#626d88]">
          Last updated December 13, 2026 · CodersChain Technologies
        </p>
        <p className="max-w-[740px] text-base leading-7 text-[#626d88] sm:text-lg">
          These standards apply to TwelveNest and the content and interactions available through it.
          TwelveNest prohibits child sexual abuse and exploitation (CSAE) and child sexual abuse
          material (CSAM).
        </p>
      </header>

      <nav
        className="rounded-2xl border border-[#dfe5f2] bg-gradient-to-br from-[#f8f9ff] to-white p-5 shadow-[0_8px_24px_#142d8808] sm:px-6 sm:py-[22px]"
        aria-label="Child Safety Standards sections"
      >
        <h2 className="mb-3 text-[17px] font-bold tracking-tight">On this page</h2>
        <ol className="my-0 grid list-decimal grid-cols-1 gap-1 pl-5 text-[#626d88] sm:grid-cols-2 sm:gap-x-7">
          {sections.map(([id, label]) => (
            <li key={id} className="py-1 leading-snug">
              <a
                className="inline-block min-h-8 py-1 text-sm underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]"
                href={`#${id}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section className={cardClass} id="zero-tolerance">
        <h2 className={headingClass}>1. Zero-tolerance standards</h2>
        <p className={bodyClass}>
          TwelveNest does not allow content or behaviour that sexually abuses, exploits, or endangers
          a child. This includes CSAM, grooming, sexual solicitation of a child, sexualized depictions
          of children, and attempts to arrange or facilitate a child’s sexual exploitation.
        </p>
        <p className={bodyClass}>
          Users must not create, upload, request, store, share, or promote this material or behaviour.
          We may remove content, restrict features, suspend accounts, and take other appropriate
          action when we identify a violation.
        </p>
      </section>

      <section className={cardClass} id="reporting">
        <h2 className={headingClass}>2. How to report a concern</h2>
        <p className={bodyClass}>
          You can report a message, reply, app listing, or member from the report control in
          TwelveNest. For a child-safety concern, choose <strong>Other issue</strong>, then
          <strong> Inappropriate</strong>. If you can, also email our child safety contact with a link
          to the relevant profile or content and a short description.
        </p>
        <p className={bodyClass}>
          Do not download, forward, attach, or email suspected CSAM. Share only the link or other
          identifying information needed to help us locate the concern. If a child is in immediate
          danger, contact local emergency services or the relevant child protection authority.
        </p>
        <a
          className="inline-flex min-h-11 max-w-full items-center justify-center break-all rounded-xl bg-[#2048cf] px-5 py-2.5 text-center text-sm font-bold text-white no-underline shadow-[0_8px_18px_#2048cf30] transition-colors hover:bg-[#1538aa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf] sm:break-normal"
          href="mailto:support@coderschain.com?subject=TwelveNest%20child%20safety%20concern"
        >
          Email the child safety contact
        </a>
      </section>

      <section className={cardClass} id="response">
        <h2 className={headingClass}>3. Review and response</h2>
        <p className={bodyClass}>
          Reports are routed to TwelveNest for review. We assess reported content and accounts and
          may remove content, limit access, or suspend an account. We prioritise child-safety concerns
          and take appropriate action on confirmed CSAE and CSAM.
        </p>
        <p className={bodyClass}>
          When we become aware of confirmed CSAM, we will preserve relevant information and report it
          to the appropriate regional or national authority, as required by applicable law. We
          cooperate with lawful child-safety investigations. We cannot promise a fixed response time
          or outcome for every report.
        </p>
      </section>

      <section className={cardClass} id="contact">
        <h2 className={headingClass}>4. Child safety contact</h2>
        <p className={bodyClass}>
          The designated child safety point of contact for TwelveNest is CodersChain Technologies.
          This contact can receive child-safety reports and inquiries from Google Play.
        </p>
        <a
          className="break-all font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf] sm:break-normal"
          href="mailto:support@coderschain.com?subject=TwelveNest%20child%20safety%20concern"
        >
          support@coderschain.com
        </a>
      </section>
    </main>
  );
}
