# TwelveNest Web Platform

The public TwelveNest website hosts the service information and account support pages used by the TwelveNest Android app. Its canonical production domain is **https://twelvenest.coderschain.com**.

## Public pages

- `/` — TwelveNest service overview.
- `/privacy` — Privacy Policy for the Android app and related website and services.
- `/terms` — Terms of Service.
- `/delete-account` — Account deletion instructions, including a way to request deletion by email when the app is unavailable.
- `/support` — Support contact and account deletion guidance.

The app links to the Privacy Policy and Terms during onboarding. Account deletion can also be started from the app's Settings; the website provides the external deletion-request instructions. The app's production links point to the canonical domain above.

## Local development

Requirements: Node.js and npm.

Use `development` for testing and `main` for production. Create a separate
Supabase development project and apply the same approved migrations there.
Fill `.env.development.local` with that project's URL and publishable key.
Fill `.env.production.local` with production values for local production builds.
Keep `.env.local` absent because it overrides
the environment-specific files. Never put privileged keys in `NEXT_PUBLIC_`.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build and run

```bash
npm run build
npm run start
```

`npm run lint` runs ESLint. The website is built with Next.js App Router, React, and TypeScript.

## Deployment

Connect `development` to a preview deployment using the development Supabase
project's URL and publishable key. Configure the production deployment on
`main` with the production project's values. Allow each deployment's
`/auth/callback` URL in its matching Supabase Auth redirect settings. Test the
preview deployment, then merge `development` into `main` for production.

Deploy this Next.js application to the hosting environment configured for `twelvenest.coderschain.com`. After publishing changes to legal or support pages, verify the public routes and keep the Android app's links aligned with the canonical domain.
# TwelveNest admin authentication

The `/admin/login` and `/dashboard` routes use the Supabase project configured for the current environment. Set these public client variables in `.env.development.local` for local development, `.env.production.local` for a local production build, and in the matching deployment environment:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://sxbilrrtvfqttkpikthr.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<Production publishable key>
```

Only `twelvenest12@gmail.com` is accepted by the server-side callback and protected-page checks. The dashboard also verifies access through the boolean `has_moderation_access` RPC, which enforces the active staff role and AAL2 in the database. The first admin must enroll a TOTP authenticator after Google sign-in. No service-role key is used by this app.

In Supabase Auth URL Configuration, add the deployed callback URL `https://twelvenest.coderschain.com/auth/callback` to the allowed redirect URLs. For local development, add `http://localhost:3000/auth/callback` as well. Keep the production publishable key in deployment environment settings; do not commit local environment files.

The `/dashboard/reports` page loads the protected open or resolved queue from `admin_report_queue`. Dismiss, hide, and restrict actions call `review_content_report` with a required audit note; Supabase enforces the staff role and MFA level.
