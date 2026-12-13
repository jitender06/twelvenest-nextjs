import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Delete account", description: "Request deletion of your TwelveNest account and associated data." };

export default function DeleteAccount() {
  return (
    <main className="mx-auto flex w-full max-w-[920px] flex-1 flex-col gap-4 break-words px-4 py-7 sm:gap-5 sm:px-7 sm:py-11">
      <header>
        <span className="eyebrow mb-2 block">Your data · TwelveNest</span>
        <h1 className="my-3 text-[clamp(34px,8vw,52px)] leading-[1.08] tracking-[-.055em]">
          Delete your TwelveNest account
        </h1>
        <p className="max-w-[740px] text-base leading-7 text-[#626d88] sm:text-lg">
          You can request permanent deletion of your TwelveNest account and associated data from the
          app or by email, even if you can no longer access the app.
        </p>
      </header>

      <section className="rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:p-7">
        <h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">
          In the Android app
        </h2>
        <ol className="mb-4 list-decimal space-y-2 pl-5 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
          <li>Open TwelveNest and go to Settings.</li>
          <li>Select Delete account.</li>
          <li>Review the warning and confirm deletion.</li>
        </ol>
        <p className="mb-0 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
          The app submits the request for the signed-in account. Deletion cannot be undone.
        </p>
      </section>

      <section className="rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:p-7">
        <h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">
          Without the app
        </h2>
        <p className="mb-0 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
          Email{" "}
          <a
            className="break-all font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf] sm:break-normal"
            href="mailto:support@coderschain.com?subject=TwelveNest%20account%20deletion"
          >
            support@coderschain.com
          </a>{" "}
          from the email address used for your TwelveNest account. Use the subject “TwelveNest account
          deletion” and ask us to delete your account and associated data. If you cannot use that
          address, explain that in the email so we can verify ownership before acting.
        </p>
        <a
          className="mt-5 inline-flex min-h-11 max-w-full items-center justify-center rounded-xl bg-[#2048cf] px-5 py-2.5 text-center text-sm font-bold text-white no-underline shadow-[0_8px_18px_#2048cf30] transition-colors hover:bg-[#1538aa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]"
          href="mailto:support@coderschain.com?subject=TwelveNest%20account%20deletion"
        >
          Request deletion by email
        </a>
      </section>

      <section className="rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:p-7">
        <h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">
          What deletion covers
        </h2>
        <p className="mb-0 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
          Deletion removes your sign-in account and private files uploaded under your account. Related
          app listings and testing records are removed according to their database relationships.
          Some messages or community content may remain without your identity where needed for another
          participant’s conversation, safety, or legal obligations. See the{" "}
          <Link
            className="font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]"
            href="/privacy"
          >
            Privacy Policy
          </Link>{" "}
          for more detail.
        </p>
      </section>
    </main>
  );
}
