import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Support", description: "Contact TwelveNest support." };

export default function Support() {
  return (
    <main className="mx-auto flex w-full max-w-[920px] flex-1 flex-col gap-4 break-words px-4 py-7 sm:gap-5 sm:px-7 sm:py-11">
      <header>
        <span className="eyebrow mb-2 block">Help · TwelveNest</span>
        <h1 className="my-3 text-[clamp(34px,8vw,52px)] leading-[1.08] tracking-[-.055em]">
          Contact TwelveNest support
        </h1>
        <p className="max-w-[740px] text-base leading-7 text-[#626d88] sm:text-lg">
          For account access, testing, safety reports, privacy requests, or a moderation decision,
          email our support team.
        </p>
      </header>

      <section className="rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:p-7">
        <h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">
          Email us
        </h2>
        <p className="mb-3 break-all text-[15px] leading-[1.72] text-[#4f5b76] sm:break-normal sm:text-base">
          <a
            className="font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]"
            href="mailto:support@coderschain.com?subject=TwelveNest%20support"
          >
            support@coderschain.com
          </a>
        </p>
        <p className="mb-0 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
          Include the email used for your TwelveNest account and a short description. Never send your
          password, sign-in code, or private key.
        </p>
        <a
          className="mt-5 inline-flex min-h-11 max-w-full items-center justify-center rounded-xl bg-[#2048cf] px-5 py-2.5 text-center text-sm font-bold text-white no-underline shadow-[0_8px_18px_#2048cf30] transition-colors hover:bg-[#1538aa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]"
          href="mailto:support@coderschain.com?subject=TwelveNest%20support"
        >
          Open email app
        </a>
      </section>

      <section className="rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:p-7">
        <h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">
          Account deletion
        </h2>
        <p className="mb-4 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
          You can delete your account in the Android app, or request deletion without the app.
        </p>
        <Link
          className="inline-flex min-h-11 max-w-full items-center justify-center rounded-xl border border-[#dfe5f2] px-5 py-2.5 text-center text-sm font-bold text-[#2048cf] underline-offset-4 hover:bg-[#f8f9ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]"
          href="/delete-account"
        >
          See deletion instructions
        </Link>
      </section>
    </main>
  );
}
