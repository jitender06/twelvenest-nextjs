import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Delete account", description: "Request deletion of your TwelveNest account and associated data." };

export default function DeleteAccount() {
  return <main className="main">
    <span className="eyebrow">Your data</span><h1>Delete your TwelveNest account</h1>
    <p className="lead">You can request permanent deletion of your TwelveNest account and associated data from the app or by email, even if you can no longer access the app.</p>
    <div className="card"><h2>In the Android app</h2><ol><li>Open TwelveNest and go to Settings.</li><li>Select Delete account.</li><li>Review the warning and confirm deletion.</li></ol><p>The app submits the request for the signed-in account. Deletion cannot be undone.</p></div>
    <div className="card"><h2>Without the app</h2><p>Email <a href="mailto:support@coderschain.com?subject=TwelveNest%20account%20deletion">support@coderschain.com</a> from the email address used for your TwelveNest account. Use the subject “TwelveNest account deletion” and ask us to delete your account and associated data. If you cannot use that address, explain that in the email so we can verify ownership before acting.</p><div className="actions"><a className="button" href="mailto:support@coderschain.com?subject=TwelveNest%20account%20deletion">Request deletion by email</a></div></div>
    <div className="card"><h2>What deletion covers</h2><p>Deletion removes your sign-in account and private files uploaded under your account. Related app listings and testing records are removed according to their database relationships. Some messages or community content may remain without your identity where needed for another participant’s conversation, safety, or legal obligations. See the <Link href="/privacy">Privacy Policy</Link> for more detail.</p></div>
  </main>;
}
