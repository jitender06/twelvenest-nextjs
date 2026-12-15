import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Detailed information about the data TwelveNest uses to coordinate Android app testing and community features.",
};

const sections = [
  ["data-we-handle", "Information we handle"],
  ["permissions", "Android permissions and device access"],
  ["how-we-use-data", "How information is used"],
  ["who-sees-data", "Who can see information"],
  ["providers", "Service providers and sharing"],
  ["retention", "Retention and account deletion"],
  ["security-rights", "Security, choices, and your rights"],
  ["age-changes-contact", "Age, policy changes, and contact"],
];

export default function Privacy() {
  return <main className="mx-auto w-full max-w-[920px] flex-1 break-words px-4 py-7 sm:px-7 sm:py-11">
    <span className="eyebrow mb-2 block">Legal · Clear data practices</span>
    <h1 className="my-3 text-[clamp(34px,8vw,52px)] leading-[1.08] tracking-[-.055em]">Privacy Policy</h1>
    <p className="mb-5 text-[13px] leading-relaxed text-[#626d88]">Last updated 15 December 2026 · CodersChain Technologies, Jaipur, Rajasthan, India</p>
    <p className="mb-3 max-w-[740px] text-base leading-7 text-[#626d88] sm:text-lg">This policy explains what TwelveNest collects, why it is needed, what other people can see, and how you can control or delete it. It applies to the TwelveNest Android app and the related website and services.</p>
    <p className="mb-6 text-sm leading-relaxed text-[#626d88]">Questions about privacy? <a href="mailto:support@coderschain.com?subject=TwelveNest%20privacy">Contact our support team</a>.</p>

    <nav className="my-6 rounded-2xl border border-[#dfe5f2] bg-gradient-to-br from-[#f8f9ff] to-white p-[18px] shadow-[0_8px_24px_#142d8808] sm:px-6 sm:py-[22px]" aria-label="Privacy Policy sections">
      <h2 className="mb-3 text-[17px] font-bold tracking-tight">On this page</h2>
      <ol className="my-0 grid list-decimal grid-cols-1 gap-1 pl-5 text-[#626d88] sm:grid-cols-2 sm:gap-x-7">{sections.map(([id, label]) => <li key={id} className="py-1 leading-snug"><a className="inline-block min-h-8 py-1 text-sm underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2048cf]" href={`#${id}`}>{label}</a></li>)}</ol>
    </nav>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="data-we-handle"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">1. Information we handle</h2>
      <ul className="my-0 grid list-disc gap-2.5 pl-5 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
        <li><strong>Account and profile:</strong> your Supabase account identifier, Google sign-in email and profile details made available during sign-in, developer display name, consent record, settings, and the country code inferred from your device region or entered by you. The country code is a display hint; TwelveNest does not use it as GPS or proof of physical location.</li>
        <li><strong>Apps you choose to list:</strong> app name, Android package name, Play Store or test opt-in links, access instructions, category, device and language preferences, description, icon, screenshots, and any optional developer-reported tester count. We store the details you submit for the app you choose to add, not the complete list shown in the optional installed-app picker.</li>
        <li><strong>Testing and swaps:</strong> swap requests and decisions, setup-step confirmations, testing-day status, app-open observations when Usage Access is enabled, and related support or safety records. A recorded check-in describes an app activity signal; it does not prove Google Play opt-in continuity or the quality of a test.</li>
        <li><strong>Community content:</strong> messages, private feedback, guestbook entries, lounge posts and comments, images you choose to upload, reports, blocks, and moderation actions. Do not include sensitive personal information in public content or messages unless it is necessary and you intend to share it.</li>
        <li><strong>Notifications and technical operation:</strong> notification preferences and a device push token used to route notifications, plus information needed to authenticate requests, prevent abuse, troubleshoot failures, and operate the service.</li>
      </ul>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="permissions"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">2. Android permissions and device access</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">We request access when a feature needs it. You can decline or later change Android permissions in system settings; features that rely on a declined permission may not work.</p>
      <div className="mt-4 border-t border-[#edf0f7] pt-1 first:border-0 first:pt-0"><h3 className="mb-1.5 mt-[18px] text-base font-bold leading-snug">Usage Access — optional testing progress</h3>
        <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">If you enable Android Usage Access, TwelveNest checks foreground-use records for the specific app packages in your active testing swaps. It uses those records to determine whether a relevant app was opened and for how long, then submits testing progress needed for the swap. It is not used to read what you do inside an app, messages, screens, browsing, or content, and TwelveNest does not use it to monitor unrelated apps. Without access, automatic app-open tracking cannot be provided; other app features remain available where their own requirements are met. You can revoke this special access in Android settings.</p>
      </div>
      <div className="mt-4 border-t border-[#edf0f7] pt-1 first:border-0 first:pt-0"><h3 className="mb-1.5 mt-[18px] text-base font-bold leading-snug">App lookup and optional installed-app picker</h3>
        <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">When you enter a Google Play Store link, TwelveNest uses the package name in the link to look up the listing on Google Play. If the name or icon is missing, TwelveNest automatically checks only that package on your Android device. If installed, its name or icon can fill the missing fields. You can edit the name, replace or remove an imported icon, or upload your own. TwelveNest uploads the locally imported details you keep when you submit the listing.</p>
        <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">The Add App form can show launchable apps installed on your device so you can select one and autofill its name, package name and icon. The list is requested after you tap the picker, and the selected app details are used to complete the listing form. TwelveNest does not upload the full picker list as an inventory. You can enter app details manually instead.</p>
      </div>
      <div className="mt-4 border-t border-[#edf0f7] pt-1 first:border-0 first:pt-0"><h3 className="mb-1.5 mt-[18px] text-base font-bold leading-snug">Notifications and selected photos</h3>
        <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">Push notifications are optional and are used for events such as swap updates and messages. If you grant notification permission, a push token is registered so a notification can reach your device. The Android photo picker opens only after you choose to attach an image; TwelveNest receives the image you select for the app listing, post, message, or feedback you submit. The app does not need camera access for this picker flow.</p>
      </div>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="how-we-use-data"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">3. How information is used</h2>
      <ul className="my-0 grid list-disc gap-2.5 pl-5 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
        <li>Sign you in, keep your account secure, and remember consent and preferences.</li>
        <li>Show app listings and developer profiles, help members find reciprocal test partners, and provide the links and steps an app owner supplies.</li>
        <li>Coordinate swap requests, chats, feedback, and testing progress; send the notifications you enable.</li>
        <li>Operate community features, respond to reports, detect abuse, enforce the rules, troubleshoot, and improve reliability.</li>
        <li>Provide an optional message-translation action. If you invoke translation, the selected message text and target language are sent to the translation provider to return a translation.</li>
      </ul>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">We do not use check-ins, Karma, or app-open records to promise Google Play approval. Karma is an in-app participation measure and is not a reward for Play installs, ratings, or reviews.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="who-sees-data"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">4. Who can see information</h2>
      <ul className="my-0 grid list-disc gap-2.5 pl-5 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
        <li><strong>Other TwelveNest members:</strong> app listings and developer profile details you publish, including developer name, app icon, chosen country display, and public community contributions.</li>
        <li><strong>Your swap partner:</strong> information needed to coordinate the swap, messages between you, and the daily opened/not-opened status shared for that swap. Detailed usage duration is not shown to the partner by default; any additional sharing follows the in-app activity-sharing setting.</li>
        <li><strong>Chat or feedback participants:</strong> content and attachments in the conversation. A message already delivered to another participant may remain visible to them after you delete your account or hide a chat on your device.</li>
        <li><strong>Support and authorized moderators:</strong> information needed to answer support requests, review a report, or protect the service. Access is limited to the relevant operational purpose.</li>
      </ul>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">Your Google sign-in email is not part of your public developer profile. It may be shown to the other participant in a direct chat through the chat contact control so testers can coordinate access. Do not assume an email shared in a conversation remains private from that participant.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="providers"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">5. Service providers and sharing</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">TwelveNest uses service providers to operate its features:</p>
      <ul className="my-0 grid list-disc gap-2.5 pl-5 text-[15px] leading-[1.72] text-[#4f5b76] sm:text-base">
        <li><strong>Supabase:</strong> account authentication, database, private image storage, and server-side functions.</li>
        <li><strong>Google:</strong> Google sign-in, Firebase Cloud Messaging for Android push delivery, Google Play links, and Gemini only when you invoke the available chat-translation action.</li>
        <li><strong>Resend:</strong> service email delivery where an email is sent for support or account-related operations.</li>
      </ul>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">These providers process information on TwelveNest’s behalf or as needed to provide their services. They may process it in countries other than yours under their own infrastructure and terms. We do not sell personal information or share it with advertisers for targeted advertising. We may disclose information when required by law or when reasonably needed to protect users, investigate abuse, or secure the service.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="retention"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">6. Retention and account deletion</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">We keep account and app information while it is needed to provide the service and maintain your account. Swap, message, community, and report records may be kept for as long as they are needed for the relevant feature, safety review, dispute handling, or legal obligations.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">You can start deletion in the app or use the <Link href="/delete-account">web account-deletion page</Link>. The deletion process removes your account and associated personal data and private uploads where applicable. To preserve a conversation for its other participant or a safety record, some messages, reports, or community material may remain with your identity removed or may be retained in a limited form. Content already seen, copied, or saved by another person cannot be recalled. Residual copies may also remain temporarily in provider backups before those backups expire under the provider’s normal cycle.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">For an email deletion request, we may ask you to verify account ownership before acting. Visit <Link href="/delete-account">Delete account</Link> for the request process.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="security-rights"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">7. Security, choices, and your rights</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">We use authenticated access controls, server-side authorization, and private image storage with temporary access links. No online service can guarantee absolute security, so protect your Google account and avoid sharing credentials or sensitive information in public areas.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">You can update profile details and available preferences in the app, control Android permissions in device settings, choose what content to submit, report or block members, and request account deletion. Depending on where you live, you may also have rights to access, correct, object to, or restrict certain processing. Contact us and we will handle requests under the laws that apply.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">For help using TwelveNest, visit <Link href="/support">Support</Link>.</p>
    </section>

    <section className="my-3 scroll-mt-5 rounded-2xl border border-[#dfe5f2] bg-white p-5 shadow-[0_8px_24px_#142d8808] sm:my-4 sm:rounded-[18px] sm:p-7" id="age-changes-contact"><h2 className="mb-3 text-[clamp(20px,5vw,24px)] font-bold leading-snug tracking-[-.035em]">8. Age, policy changes, and contact</h2>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">TwelveNest requires users to confirm they are at least 14 years old and meet any higher minimum age required where they live. If you believe a child has provided personal information in violation of this rule, contact us.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base">We may update this policy when our data practices or legal requirements change. We will update the date above and provide additional notice or request renewed consent when required.</p>
      <p className="mb-3 text-[15px] leading-[1.72] text-[#4f5b76] last:mb-0 sm:text-base"><strong>Privacy contact:</strong> CodersChain Technologies, Jaipur, Rajasthan, India · <a href="mailto:support@coderschain.com?subject=TwelveNest%20privacy">support@coderschain.com</a></p>
    </section>
  </main>;
}
