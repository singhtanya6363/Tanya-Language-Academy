# Tanya Language Academy — personal learning pilot

Five language pathways backed by the V2 curriculum inventory (792 lesson briefs). 198 playable foundation and beginner practice drafts across all five languages are available (66 units; three stages per unit). The other 594 briefs remain clearly marked planned. Earlier lesson IDs and contents are preserved. The new original practice sets are in src/packs/ and their browser-ready representation is src/beginner-packs.js. Draft language content and device speech require independent review. No claim of official exam readiness or job placement.

## Run locally
Node 24: `npm ci`, `npm test`, `npm run dev`. The local dev server has a no-cloud demo; production requires sign-in. `npm run build` creates a static build with relative assets.

## Publish
The `gh-pages` branch contains the tested production build. In repository Settings → Pages choose Deploy from a branch → gh-pages → /(root). For future releases rebuild and replace the gh-pages artifacts. Keep the source on main.

## Backend
Use only the personal Academy Supabase project. The two migrations establish per-user RLS, a private allowlist, invitation-only account creation and atomic voice reservations. The allowlist is seeded privately on the target project and deliberately contains no personal addresses in this repository.
The two approved Auth users can sign in via Google; email/password is an optional alternative. The default Supabase email sender may not deliver to non-team users; configure a suitable approved mail service before public access. Configure Auth Site URL and redirect allowlist to the Pages URL, and disable open signup once the approved users are provisioned.

The Edge Function `live-token` reads `GEMINI_API_KEY` from Supabase Secrets and verifies the signed-in user before issuing a restricted temporary token. It reserves up to three five-minute voice sessions per learner per UTC day (reset at 5:30 AM IST); no browser receives the permanent key. Do not enable paid billing. Free Gemini model eligibility and actual conversation audio must be tested with a confirmed learner.

## Pilot limitations
Weekly (7-day), monthly (30-day), and overall cumulative quizzes use completed lessons, vary recall/recognition prompts, and record each answer. Individual spaced-repetition schedules are separate. No claim that all 792 briefs are authored or that the beginner drafts fully cover a proficiency level. No expert review yet, no recorded/native audio library, no full offline sync, no complete exam or career bank, no independent speech scoring. Typing is checked against expected forms, not free-form grammar. Browser speech support varies. Cloud attempts are recorded per user; failed writes are explicitly reported, not yet automatically retried. Both approved learners have completed Google sign-in. Actual lesson sync, microphone playback and voice conversation quality need learner testing. No standardisation of CEFR/JLPT attainment.

## Google sign-in setup
The application has a Google OAuth button and uses browser PKCE. Enable Google in the Academy project’s Auth → Sign In / Providers, using a dedicated personal Google Cloud OAuth web client. Google authorized JavaScript origin: `https://singhtanya6363.github.io`; authorized redirect URI: `https://jdaockzzfgqbihoiiigd.supabase.co/auth/v1/callback`. In Supabase Auth URL Configuration set Site URL and the exact redirect allowlist entry to `https://singhtanya6363.github.io/Tanya-Language-Academy/`. Use External testing for both approved Google accounts. Store the client secret only in Supabase provider settings, not source control. Keep signup enabled for approved first-time Google logins; the existing database allowlist trigger and RLS restrict access independently. The first successful authorized Google login creates the Auth user automatically. Email/password remains an alternative; PKCE email confirmation should be opened in the browser used to register. No Google sign-in credentials are committed. Provider activation and end-to-end callback testing are required.
