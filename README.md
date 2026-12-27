# Tanya Language Academy — personal learning pilot

Five language pathways backed by the V2 curriculum inventory (792 lesson briefs). Thirty-five original starter lessons (seven per language) are available; the rest of the roadmap is clearly marked planned. Draft language content and device speech require independent review. No claim of official exam readiness or job placement.

## Run locally
Node 24: `npm ci`, `npm test`, `npm run dev`. The local dev server has a no-cloud demo; production requires sign-in. `npm run build` creates a static build with relative assets.

## Publish
The `gh-pages` branch contains the tested production build. In repository Settings → Pages choose Deploy from a branch → gh-pages → /(root). For future releases rebuild and replace the gh-pages artifacts. Keep the source on main.

## Backend
Use only the personal Academy Supabase project. The two migrations establish per-user RLS, a private allowlist, invitation-only account creation and atomic voice reservations. The allowlist is seeded privately on the target project and deliberately contains no personal addresses in this repository.
The owner should create/confirm the two approved Auth users with private passwords via Authentication → Users. The default Supabase email sender may not deliver to non-team users; configure a suitable approved mail service before public access. Configure Auth Site URL and redirect allowlist to the Pages URL, and disable open signup once the approved users are provisioned.

The Edge Function `live-token` reads `GEMINI_API_KEY` from Supabase Secrets and verifies the signed-in user before issuing a restricted temporary token. It reserves one five-minute voice session per UTC day; no browser receives the permanent key. Do not enable paid billing. Free Gemini model eligibility and actual conversation audio must be tested with a confirmed learner.

## Pilot limitations
Weekly (7-day), monthly (30-day), and overall cumulative quizzes use completed lessons, vary recall/recognition prompts, and record each answer. Individual spaced-repetition schedules are separate. No claim that all 792 briefs are authored. No expert review yet, no recorded/native audio library, no full offline sync, no complete exam or career bank, no independent speech scoring. Typing is checked against expected forms, not free-form grammar. Browser speech support varies. Cloud attempts are recorded per user; failed writes are explicitly reported, not yet automatically retried. Real account login and audio quality need learner testing. No standardisation of CEFR/JLPT attainment.
