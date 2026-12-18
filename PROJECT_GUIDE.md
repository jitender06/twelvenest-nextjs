# TwelveNest • Agent guide

Read this before changing the website, admin console or shared backend. This guide describes the development source through migration `20261218002200`. A file in Git says what the code can do. Check the target environment before assuming a feature is live.

## 1. Where to work

TwelveNest helps Android developers find testing partners, coordinate a closed test, record activity and exchange feedback. A developer can own several apps and also be a tester for other developers. An account, an app, a swap and a check-in each have their own identity. A count of tester accounts does not establish how many physical devices participated. TwelveNest cannot certify continuous Google Play enrollment or guarantee production approval.

| Area | Source of truth | What ships it |
| --- | --- | --- |
| Website and admin | This repo, `twelvenest-nextjs`. Next.js App Router, React, TypeScript and Tailwind | Vercel |
| Android and Expo web client | Sibling `../twelvenest`. Expo, React Native, Expo Router, Redux Toolkit and RTK Query | Metro during development, EAS builds and Google Play for Android |
| Database schema, RPCs, RLS, triggers, scheduled SQL | `../twelvenest/supabase/migrations/` | Explicit migration to the selected Supabase project |
| Edge Functions and shared server helpers | `../twelvenest/supabase/functions/` | Individual function deployment to that project |
| Auth providers, redirect URLs, secrets, worker schedules and external delivery credentials | Per-environment platform settings plus SQL where defined | Verify separately in each environment |

Paths below are relative to the named repository. These are two Git repositories. Check the branch and working tree in **both** before a cross-project change. Read each repo's `AGENTS.md`. For Next.js behavior use the installed version's `node_modules/next/dist/docs/`. See [web setup](README.md) and the mobile repo's `docs/ENVIRONMENTS.md`.

```text
Android / Expo UI -> feature hook -> RTK Query -> Supabase Auth, RPC, Storage, Realtime
                                                       |
Next.js dashboard -> server page / action -> user-scoped Supabase client
                                                       |
                                    Postgres rules, private queues and audit
                                                       |
                                    scheduled workers -> Storage / Auth / push
```

The clients share Supabase within an environment. The phone does not need the admin website to be online to send a swap. The dashboard does not read the phone's Redux store. For example, restricting a listing writes a database decision. The next relevant board query applies it. Revalidating a Next.js page does not invalidate a mobile cache. Check each feature's subscriptions and refresh behavior before promising an instant update.

## 2. Environment boundaries

| Setting | Development | Production |
| --- | --- | --- |
| Git branch in each repo | `development` | `main` |
| Supabase project ref | `umyzatojfrzrqjrodaya` | `sxbilrrtvfqttkpikthr` |
| Website | localhost port 3000 or Vercel Preview configured for dev | [twelvenest.coderschain.com](https://twelvenest.coderschain.com) |
| Local env file in each repo | `.env.development.local` | `.env.production.local` |
| EAS environment | `development` | `production` |
| Android application ID | `com.coderschain.twelvenest.dev` | `com.coderschain.twelvenest` |
| Deep link scheme | `twelvenest-dev` | `twelvenest` |

**Local development normally uses a hosted database.** Data written from localhost can reach real accounts if the URL points to production. The branch, CLI target, deployment environment and runtime variables are independent. Treat closed testing as production when it uses the production project.

- **Next.js** reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Set both for the same project. Check `lib/supabase/client.ts` and `lib/supabase/server.ts` together. An `EXPO_PUBLIC_` name will not configure this site. Keep generic local overrides out of the setup. Check inherited shell variables if the wrong backend appears.
- **Expo** reads `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and optional `EXPO_PUBLIC_WEB_URL` in `src/config/env.ts`. Inspect `app.config.js` and `eas.json` for `APP_VARIANT`, Android identity and Google services configuration. The package and signing certificate must match the corresponding OAuth client. EAS cloud builds use EAS environment settings.
- **Hosting** has independent Preview and Production variables. Check the actual preview hostname and Auth redirect allowlist for `/auth/callback`. Redeploy after changing bundled public variables. Keep the production site as the canonical policy URL.
- **Secrets** belong in the relevant provider, Supabase function secrets or Vault. Never copy service-role keys, OAuth secrets, database passwords, private Firebase credentials or worker secrets to public variables. Never commit real env files, print session cookies, log QR enrollment data or paste credentials into documentation.

### Local commands

From the website root with development configuration in place, install dependencies on a fresh checkout and start the site.

```powershell
npm ci
npm run dev
```

Open [admin sign-in](http://localhost:3000/admin/login). The Expo client uses port 8082 in the sibling repository. Use `npm start` there for the installed development client or `npm run dev:web` for Expo web. Native package inspection, usage access and device push require Android testing.

For web validation run `npm run lint`. A normal `npm run build` uses production mode. For a build against development configuration, use a clean shell with no conflicting exported values, confirm the dev project ref, then run the following from the web root with a Node version supporting `--env-file`.

```powershell
node --env-file=.env.development.local node_modules/next/dist/bin/next build
```

## 3. Public site and admin session

`app/(public)/` groups public routes without adding a URL segment. The home page introduces the product. `/terms` and `/privacy` are linked from mobile sign-in and onboarding. `/support`, `/child-safety` and `/delete-account` explain contact, safety and deletion options. The external deletion page gives request instructions. Visiting it does not delete an account. Update the disclosures alongside changes to permissions, data collection, sharing, retention, moderation or deletion. Check the mobile copy as well as the website.

### How admin login works

1. `/admin/login` starts sign-in. `app/auth/callback/route.ts` exchanges the OAuth code, verifies the user and checks the configured admin email. Disallowed users are signed out. Keep the allowlist in its existing server-side location.
2. `/admin/mfa` handles authenticator enrollment and verification. Treat the setup QR like a secret. A successful Google login alone is insufficient.
3. Root `proxy.ts` calls `lib/supabase/proxy.ts` for dashboard, admin and callback paths to maintain the session. Server pages and actions use the request's Supabase cookies.
4. `lib/admin/access.ts` provides `getSignedInAdmin()` and `requireAdmin()`. The latter checks the user, email, current `aal2` assurance and `has_moderation_access`. Missing sessions go to login, insufficient assurance to MFA and denied access to `/admin/not-authorized`.
5. SQL checks the current caller again. Inspect `tn_private.staff_role()`, `tn_private.staff`, the matching `public.accounts` row, suspension and `deletion_requested_at`. Some actions require `super_admin`. A staff row in development grants nothing in production.

For a new dashboard action, require admin inside the server action, validate inputs, call the narrowly scoped RPC with the user's session and handle denial or stale state. Revalidate affected paths after success. Keep authorization and audit decisions inside the database. A hidden sidebar item or a parent layout check alone cannot protect an action.

## 4. Dashboard map

Start with `components/app-sidebar.tsx` for navigation and `app/dashboard/` for pages. Follow a page's RPC to the latest matching SQL definition in the mobile repo. Look for sibling `actions.ts` files for writes. Preserve server-side pagination, filters and minimum necessary fields.

| Dashboard path | RPCs and behavior |
| --- | --- |
| `/dashboard`, `/dashboard/storage`, `/dashboard/health` | `metrics.tsx` calls `admin_metrics` for the requested panel. Review overview, stored objects and operational indicators separately. Confirm platform quotas and billing in Supabase. |
| `/dashboard/users` and `/users/[id]` under dashboard | `admin_users`, `admin_user_detail`, `admin_set_suspension`. Review account and moderation history before a suspension change. |
| `/dashboard/apps` and app detail | `admin_apps`, `admin_app_detail`, `restrict_listing`. Listing visibility and an existing testing relationship are separate concerns. |
| `/dashboard/swaps` | `admin_swaps` reads swap and progress information. Keep this view read-only. |
| `/dashboard/notifications` and notification detail | `admin_notifications`, `admin_notification_detail`, `admin_retry_push`. Inspect delivery jobs before considering a retry. |
| `/dashboard/notifications/announcements` | `admin_campaign_members`, `admin_campaign_list`, `admin_campaign`, `admin_schedule_campaign` and `admin_cancel_campaign` handle recipient selection, immediate sends and scheduling. |
| `/dashboard/reports` and report detail | `admin_report_queue`, `admin_report_case`, `review_content_report` and `review_report_case`. Group decisions use the expected case version. |
| `/dashboard/appeals` | `admin_appeals` and `review_appeal` connect mobile appeals to decisions. |
| `/dashboard/flags` | `admin_flagged_users` and `review_user_flag` handle suspicious activity review. |
| `/dashboard/analytics` | `admin_moderation_analytics` provides moderation metrics for the selected period. |
| `/dashboard/launches` | `admin_showcases` and `review_showcase` handle launch submissions and visibility. Requires the showcase migration. |

## 5. Follow a user through the mobile app

All paths in this section refer to `twelvenest`. Start with `src/app/` for routing, `src/features/` for screens and `src/services/supabase/` for data contracts. `src/services/api/baseApi.ts` owns the shared RTK Query API. Use typed hooks, stable arguments and scoped cache invalidation. Do not duplicate query results in another slice or put tokens in Redux.

### Sign-in, onboarding and guests

`src/providers/AppProviders.tsx` shares session state. Google sign-in and the callback feed account readiness checks. Supabase Auth establishes identity. `my_account` and `complete_onboarding` handle the app profile and agreements. Keep the readiness cache keyed by user and refresh it when onboarding succeeds. Test the first login, a returning member, sign-out followed by another account and a guest. A guest can browse permitted data. Skip protected requests and show a sign-in action where needed. The tour in `src/features/onboarding/AppTour.tsx` is a local UI concern with replay from Settings.

### My Apps and Swap

1. `WorkspaceScreen.tsx` shows owned apps. `appsApi.ts` loads the overview, `my_app_workspace` for detail and `my_owned_app_testers` on demand. Avoid issuing a tester or screenshot request per card.
2. Registration extracts the package from a Play link. Closed listings may have no accessible public name or icon. Check `lookup-play-app-icon`, Android installed-package fallback and manual input before treating missing metadata as a failure. Save via `register_app_with_icon` or `update_owned_app_with_icon`. Keep developer-reported outside testers distinct from TwelveNest activity. The tester goal is a progress target.
3. `boardApi.ts` uses `board_search` and related discovery RPCs. The owner, listing settings, recruitment, blocks, restrictions and existing relationships can affect visibility. Use app IDs to associate icons with results. Check storage access separately from listing visibility.
4. A trade links two apps and the participating accounts. Pending requests appear in Received or Sent. A sender can withdraw from Sent even if the other card disappears. Check `my_sent_swap_requests`, `my_personal_requests` and `change_trade`. Requests expire after seven days. Test accept, decline, cancellation and expiry races against the server state.
5. Once accepted, testing lives in My Swaps. A listing change should not silently terminate a live swap. Check both partners' access to setup links and progress after any board or admin restriction change. Blocking has its own explicit termination behavior.

### Testing and progress

`TestingScreen.tsx` and `testingApi.ts` connect My Swaps and Today to `my_personal_testing`, `my_today_testing`, `set_trade_setup`, `record_today_checkins` and `log_checkin`. Keep setup steps, daily activity and the swap lifecycle separate.

- The recorded calendar uses the UTC start date through that date plus 13 days. The finish job uses 336 elapsed hours. For a start at 16:00 UTC on January 1, the calendar covers January 1–14 and the elapsed window ends January 15 at 16:00 UTC. Avoid using the phone's midnight to calculate server eligibility.
- Standard Android detection checks usage for the target package against the 30-second threshold. Explain Usage Access before opening Android settings. Do not substitute elapsed time away from TwelveNest for measured native app use.
- Recognized browser-backed apps can have estimated check-ins after a launch through TwelveNest and sufficient time away. This cannot establish continuous foreground use. Preserve the estimate distinction and test short returns and unrecognized packages. Do not reintroduce automatic cycling through installed apps.
- Completion and daily participation are separate. Karma rules were revised after the original rewards migration. Check the later feedback rules before changing copy. Never promise rewards for Play ratings, installs or approval.

### Community, safety and feedback

`CommunityScreen.tsx` coordinates chats, Dev Hub, feedback and the launch feed. Inspect `communityChatApi.ts`, `communityLoungeApi.ts` and `communityLaunchedApi.ts`. Some features have older internal names such as lounge, trade or board. A historical migration or API module alone does not establish that its tab is enabled.

For chat, verify initial positioning, loading older messages, concurrent live arrivals, image preview and unread counts. Merge pages by stable message ID. Keep the current 30-message page size and image resize behavior unless the change explicitly requires otherwise. A realtime event, an inbox item and a device push are three separate signals.

Reports originate in the mobile reporting controls and `contentReportsApi.ts`. The server checks the actor, target, duplicates and applicable limits. Admin review can involve evidence, related reports, warnings, restrictions and outcomes. Keep reporter identities and protected attachments scoped to authorized viewers. Re-read case state after a revision conflict. Check `appealsApi.ts` for the member side of a review. Test with reporter, reported member, unrelated member and admin. Check both directions of a block, including direct chat and active swaps. A suspicious activity flag needs review before drawing conclusions.

### Launch showcase example

Trace `src/features/apps/Showcase.tsx` → `appsApi.ts` → `supabase/functions/submit-showcase/index.ts` → `20261218002200_launch_showcase.sql` → web `app/dashboard/launches/` and mobile `communityLaunchedApi.ts`.

1. Successful completion creates eligibility in `tn_private.showcases` once per app. Both sides of a finished swap can qualify. Closed parties and historical completions also have eligibility paths. Eligibility alone does not publish anything.
2. Eligible listed apps can show an owner prompt after 24 hours. New qualifying swaps schedule a reminder after 168 hours. The hourly job runs at minute 17. Historical backfill does not send a wave of invitations. Dismissal clears the reminder. A unique invitation index protects against repeated notifications.
3. `my_apps_with_showcase` augments the overview. The mobile client falls back to `my_apps_overview` on missing RPC code `PGRST202`. This fallback does not implement submission or admin review on an older database.
4. The owner chooses to submit. The Edge Function authenticates the caller, obtains the package and revision through `showcase_candidate` and checks the public Play listing. The server limits repeated checks. `submit_showcase` rechecks ownership, package, revision and restrictions. A positive check publishes the entry. An inconclusive listing can go to pending review. Public listing checks cannot establish a developer's private Play Console approval state.
5. `review_showcase` accepts approve, decline, hide or restore subject to state and revision. `manage_showcase` handles owner dismissal or removal. `launched_apps` serves the feed. Keep the app's `launched` flag separate from consent to display a showcase. Test withdrawal during review, stale approvals, hidden apps and repeated completion. No showcase operation should change a swap's progress.

## 6. Background work and failure diagnosis

### Notifications

An event can create a `public.notifications` inbox row. Push eligibility then depends on the recipient, preferences, device registration, lease and notification type. `tn_private.queue_push` and `tn_private.push_queue` connect database activity to delivery. The receiver needs a valid device even when the sender does not have push enabled.

The scheduled delivery call invokes `deliver-push`. Follow `claim_push_with_attempt`, `push_notice_details`, provider responses, `finish_push`, `retire_push_device` and `record_push_rejections`. Preserve job locks, retry keys and eligibility checks. A successful cron run or HTTP 204 alone does not prove delivery. Never retry an ambiguous provider result as if it were a confirmed rejection.

- Inspect the recipient's inbox first, then settings, current device and 30-day lease, then queue attempts, worker logs and provider response. Check OS permission and foreground presentation on the device. Avoid logging push tokens or message bodies.
- `twelvenest-daily-testing` evaluates pending testing every 15 minutes with daily deduplication. `twelvenest-campaigns` processes announcements every minute. A scheduled campaign, processed inbox recipients and delivered pushes have different counts. Test with individual development accounts before any wider send. Do not send test announcements to production.
- If the unread badge is stale while pushes arrive, inspect subscriptions, read markers and RTK Query invalidation before changing delivery code.

### Account deletion and storage

The mobile `delete-account` function validates confirmation and calls `request_my_account_deletion` as the user. HTTP 202 means the request was recorded and access disabled. Local logout can happen before cleanup completes. `cleanup-app-images` also handles account deletion. It calls `claim_account_deletion`, cleans associated data and Auth, and records results through `finish_account_deletion`. App-image jobs use their own claim and finish RPCs.

For a delayed deletion inspect `tn_private.account_deletion_queue`, due time, attempts, lock expiry and the matching worker's schedule, authorization and logs. Zero attempts on an overdue unlocked job points first to invocation or claiming. A pending deletion can also explain admin access denial. Never clear flags, delete queue rows, bypass MFA or re-enable an account as a diagnostic shortcut. Confirm outcomes from another account after refreshing its cache.

For media, trace the database reference, bucket object, visibility decision and signed URL expiry separately. See `public-app-icons` and `public-app-images`. Do not make a private bucket public to resolve an image error. Monitor object counts and storage bytes separately from Postgres size. Avoid large media downloads and repeated full-table scans in dashboard summaries.

## 7. Migration history and safe changes

The shared migration directory is in **twelvenest**, even for an admin-only RPC. The snapshot contains 113 SQL migrations. Read them in timestamp order. Later `create or replace` definitions, overloads, grants, policies and triggers can change what an earlier migration appears to do.

| File date or version suffix | Main changes to trace |
| --- | --- |
| 20261122–23 | Core testing, parties, community, accounts, operations, lifecycle, discovery, app registration, owned workspace, testing queues and chat |
| 20261124–27 | Lounge, original launched feed, rankings, guides, settings, search, limits, app detail, media, verified opens and guests |
| 20261130–20261204 | Icon lookup and validation, realtime reads, push details, app deletion, tester targets and reconciliation, feedback inbox, rewards and board filtering |
| 20261207–08 | Active tester uniqueness, expiry, chat actions, replies, image cleanup, leases, country, auto-finish, revised karma, blocking and unified reports |
| 20261210–16 | Auto-open removal, retryable deletion, check-in threshold, pending deletion visibility, withdrawal, estimated PWA activity, feedback chat and Sent requests |
| 20261217 | UTC calendar, 30-day device leases, reminders, admin metrics, users, apps and restricted partner setup |
| 20261218 versions 000100–000600 | Admin swaps, notifications, retries, campaigns, recipients and scheduling |
| 20261218 versions 000700–001300 | Reports, evidence, posting limits, outcomes, moderation history, grouping and appeals |
| 20261218 versions 001400–002100 | Privacy, blocking, consistent reporting, duplicate text, rate limits, flags, analytics, guide appeals and review guards |
| 20261218002200 | Launch eligibility, owner consent, feed, invitations and admin review |

### Trace a contract before editing

From the mobile root, these read-only examples locate definitions, callers and tests. Replace the search term with the relevant RPC name.

```powershell
Get-ChildItem supabase/migrations -Filter *.sql | Sort-Object Name | Select-Object -ExpandProperty Name
rg -n "review_showcase|admin_showcases" supabase/migrations supabase/tests ../twelvenest-nextjs/app
rg -n "my_apps_with_showcase|my_apps_overview" src supabase/migrations
```

1. Confirm the latest signature, argument names, return shape, caller role, grants, policies and dependent triggers. Preserve RPCs used by installed clients. For breaking changes introduce a compatible wrapper or a versioned function first.
2. Add a new unique `YYYYMMDDHHMMSS_description.sql` after the latest version. Never rewrite an applied migration. Keep new functions least-privileged, explicitly qualify objects in security-definer routines, set a safe search path and restrict execute grants. Validate ownership or staff role inside the database. Avoid trusting a submitted user ID.
3. Bound queries, index hot filters, use stable pagination and review locks and backfills. Protect repeated submissions with database constraints or transactional state checks. Keep background batches bounded. Do not enqueue historical pushes accidentally.
4. Add regression coverage in `supabase/tests/database/`. Use isolated fixtures and rollback where applicable. Review tests for external effects before running them in a hosted environment. Cover access denial, duplicate requests, stale revisions and compatibility with older mobile clients.
5. Compare local and remote history and inspect **all** pending files. A push can include unrelated migrations. Stop on missing versions, duplicate timestamps or unexpected changes. Investigate before using `--include-all`, migration repair or a reset.

### Commands and authorization

Use the mobile repository's CLI scripts. Start with the development history and dry run.

```powershell
npm run supabase:migrations:dev
npm run supabase:dry-run:dev
```

Only when a development deployment is requested and the exact set is approved, apply the migration and verify history. Deploy only functions that changed or gained dependencies. The final line is an example for the showcase feature.

```powershell
npm run supabase:push:dev
npm run supabase:migrations:dev
npx supabase functions deploy submit-showcase --remote=umyzatojfrzrqjrodaya --use-api
```

For an authorized production review, use explicit read-only target checks from the mobile root.

```powershell
npx supabase migration list --remote=sxbilrrtvfqttkpikthr
npx supabase db push --remote=sxbilrrtvfqttkpikthr --dry-run
```

Never infer the remote from the branch or rely on the CLI's linked default. Obtain explicit production approval for the exact migrations, function deployments and any data operations. Check recovery options and live traffic impact first. A web rollback leaves the database and functions in place. Prefer a forward-compatible corrective migration where needed.

## 8. Verification and handoff

- **Web** — lint and build against the intended project. Check public pages at phone width, signed-out redirects, MFA, unauthorized users, allowed users, pagination, empty results, loading, failed RPCs and stale actions.
- **Mobile** — run `npm run check` in `twelvenest`. This runs TypeScript, lint, format checks, theme and icon tests. Run feature tests separately, for example `node --experimental-strip-types --test tests/showcase.test.mjs` and review `supabase/tests/database/showcase.test.sql`. Exercise native flows on a real development device.
- **Integration** — use two development members and an authorized development admin. Exercise the mobile write, admin read, admin decision, client refresh and expected inbox or push behavior. Repeat a submission to check idempotency. Confirm an unrelated member cannot read private evidence or change another owner's record.
- **Release** — compare both Git branches, migration history, deployed function versions, required secrets and schedules. Deploy compatible backend changes before dependent clients. Check Vercel Preview and development Android separately. A production SQL change can affect the installed Android version immediately. Merging website code does not update the Android binary. A successful Vercel build does not verify Supabase permissions.
- **Handoff** — record which repo changed, target project, migration versions, functions deployed, checks actually run and any untested device or production behavior. Keep this guide current when changing contracts, environment names or release steps. Do not claim a deployment based only on local files.
