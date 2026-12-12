# Vike operations dashboard

Next.js admin frontend with a server-side proxy to the active Django API.

## Run

Install with `npm ci` and run `npm run dev`. Run `npm run build` before deploying.
Configure `BACKEND_API_URL` (API origin, without `/api`) and a random `SESSION_SECRET` of at least 32 characters using `.env.example`.
On Vercel, set these variables for the deployment environment. Point the URL at the active backend; historical render.yaml is not evidence of the active deployment.

## Authentication and permissions

Sign in using a Django staff account email and password. The password is checked by Django; there is no shared dashboard password or operations secret. A one-hour Django access token is encrypted into a Secure/HttpOnly/SameSite cookie in production. It is never returned to browser JavaScript. Mutations require a matching Origin header.
Staff can view the dashboard. Removing, restoring and dismissing post reports requires superuser status or the `posts.delete_post` permission. Each action records actor, reason and time. Removing a post is a soft deletion: it disappears from the app but remains reviewable and restorable.

## Data and freshness

The console polls every 15 seconds and shows last successful refresh; failures retain a stale-data warning. It lists posts (including reported and removed), uploads, polls, discussion summaries, named authors for moderation, and searchable student profiles. Direct-message contents are not exposed; message totals are aggregate only.

Deploy the backend migrations and updated mobile/web app to collect activity. Foreground heartbeats run every 30 seconds. Server receipt times determine recorded foreground duration; gaps over 60 seconds are not credited. ?Online recently? is a foreground heartbeat within 75 seconds. Daily counts use Asia/Kolkata. Staff are excluded from metrics. This is approximate foreground time, not proof of attention, physical campus presence, or exact session duration. There is no historical backfill. Per-student pages show active days and daily foreground minutes for the last 30 days.

## Deployment order

1. Apply Django migrations (`python manage.py migrate`) and deploy the backend.
2. Deploy this separate dashboard repository with the correct API origin and session secret.
3. Release the updated app for activity collection.
4. Sign in as staff, verify new posts appear, and test removal/restoration on a designated test post.

Local build validation does not establish Vercel/Azure deployment status.
