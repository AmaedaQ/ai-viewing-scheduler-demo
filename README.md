# AI Viewing Scheduler & Instant Booking — Hills Estate Agents

White-label **production-ready demo** for **Hills Estate Agents (Eccles, Manchester)** — re-brand in 30 seconds via `src/config/clientConfig.ts`. This is a working product demo built to show what an AI viewing assistant could do for a small agency; it is **not** a live product used by the agency and no real viewings are booked through it.

**Live:** https://ai-viewing-scheduler-demo-amaedas-projects.vercel.app/

## What makes this production-level

- **Simple by design:** one thing per screen, 3 taps to book a viewing (property → slot → done), big clear buttons, plain words. Nobody should have to think to use it.
- **Clinic-booking patterns (Dribbble-grade):** mobile-first single column, persistent search + category chips (All / Houses / Apartments / Valuations) filtering the property cards, a horizontal day strip + tappable slot chips in the booking flow (unavailable slots visibly disabled, never hidden), one accent colour, rounded 16px cards, soft shadows, generous whitespace. Prices, ratings and times are always dark, high-contrast text — never light grey on white.
- **Upcoming-viewing card:** after booking, the home screen shows the buyer's next viewing (property, time, agent) with Reschedule and Cancel. Cancel uses a one-time token issued at booking time (DELETE /api/bookings?id=…&token=…); rescheduling releases the old viewing once the new one is confirmed.
- **Mobile bottom nav:** Home / Properties / Book (primary) / Owner — always visible on phones, no hamburger-only navigation.
- **Owner dashboard behind sign-in:** visitors can chat and book; only the signed-in owner can see viewings, SMS logs, or reset data. Unauthenticated requests to the bookings list return 401.
- **Real persistence:** Upstash Redis free tier when configured (bookings survive restarts and are shared across Vercel instances); local JSON file / in-memory fallback when not.
- **Agentic AI:** Google Gemini free tier (Google AI Studio key) — the agent understands booking intent and asks one clarifying question at a time. Falls back to OpenAI, then to deterministic mock replies. The chat never breaks if no key is set.
- **n8n-ready:** every booking POSTs a `booking.created` event to `N8N_WEBHOOK_URL` when set, for SMS/email/CRM workflows. Fire-and-forget — it never blocks the booking.
- **Security:** scrypt-hashed owner password (env only), HMAC-signed httpOnly session cookie (12h), rate limiting on chat / booking / login, input validation on every API input, security headers (`X-Frame-Options`, `nosniff`, referrer + permissions policy).

## Tech stack

Next.js 14 (App Router) · TypeScript · React 18 · Tailwind CSS · System font stacks (Georgia serif display + system sans — `next/font/google` was removed because it fails the Vercel build when Google Fonts is unreachable) · Playwright (E2E tests) · Upstash Redis REST (optional) · Gemini 2.0 Flash (optional) · Twilio (optional, otherwise simulated SMS).

## Setup — environment variables

Copy `.env.example` to `.env.local` (local) or set them in Vercel → Project → Settings → Environment Variables (production). **Never commit real values.**

| Variable | Required? | What it does |
|---|---|---|
| `OWNER_EMAIL` | Yes, for dashboard | Owner sign-in email |
| `OWNER_PASSWORD_HASH` | Yes, for dashboard | scrypt hash from `node scripts/hash-password.mjs` — format `scrypt$<salt>$<hash>` |
| `OWNER_SESSION_SECRET` | Recommended | Long random string signing session cookies |
| `GEMINI_API_KEY` | No | Free Google AI Studio key for the agentic AI path; without it the mock replies are used |
| `OPENAI_API_KEY` | No | Fallback AI if Gemini is unset |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | No | Free Upstash Redis database — bookings persist across restarts/instances; without them the JSON file / memory fallback is used |
| `N8N_WEBHOOK_URL` | No | n8n webhook receiving `booking.created` events |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` | No | Real SMS; otherwise simulated SMS logs in the dashboard |
| `RESEND_API_KEY` | No | Reserved for email (not wired yet) |

Generate the owner password hash:

```bash
node scripts/hash-password.mjs
# paste the printed OWNER_PASSWORD_HASH into .env.local / Vercel env vars
```

Reset a forgotten owner password: generate a new hash the same way and replace `OWNER_PASSWORD_HASH` in Vercel (then redeploy or wait for the next deploy — env changes apply on deploy).

## Run Locally
```bash
npm install
cp .env.example .env.local   # fill in OWNER_* at minimum to use the dashboard
npm run dev
# Open http://localhost:3000
```

## Run E2E Tests
```bash
npm install
npx playwright install chromium
npm run test:e2e
```
Playwright auto-starts the dev server on port 3000 with test-only owner credentials (`owner@hills.test` / `owner-test-pass`, hash in `playwright.config.ts` — test-only, never a real credential). 6 tests: page load, hours answer, full booking + dashboard SMS, double-booking guard, reset, and unauthenticated-access rejection (401).

## Demo Script (60s)
1. Show the featured property photo + trust pill, tap "Book a viewing".
2. Ask "What properties are available?" in chat.
3. Pick Mather Road, pick Monday 10:00 AM, choose In person, enter Sarah Johnson / 01615550142, proof of funds "Agreement in principle — ready", confirm.
4. Sign in to the Owner Dashboard (owner email + password) — show the qualified viewing + proof-of-funds status + SMS logs live.
5. Hit "Reset Demo Data" before re-recording.

## Design — 2026 UI/UX (production rebuild)

- **Identity:** warm, confident, property-led — deep green `#1B4D2E`, brass gold `#B98A2F` (prices/CTAs only), warm off-white `#FAF8F4`, Georgia display + system sans, real property photos (Unsplash) on every property card.
- **Layout:** warm utility bar (viewings + phone) → sticky glass header → 5:7 hero (featured property photo card) + elevated chat → photo-led listings grid → "How it works" (3 steps) → full-width Owner Dashboard (KPI cards + viewing rows with proof-of-funds status) → footer. No black demo banner, no 3-column split, no developer controls in the header.
- **Booking:** 4 micro-steps (Property → Slot → Details → Done) with a tour-type selector (In person / Video), "Next available" shortcut, slot chips, name + phone + one-tap proof of funds, confirmation card with "Book another viewing". Sticky mobile "Book a viewing" + "Call agent" bar.
- **Responsive:** verified at 390px / 768px / 1280px — no horizontal overflow, tap targets ≥ 44px, chat usable one-handed, single column on mobile.
- **Dark + light mode:** class-based, header toggle, persisted in `localStorage`, respects `prefers-color-scheme`, no flash on load.
- **Micro-interactions:** message fade-in, typing indicator, hover/focus states, press scale, success toast (4.5s auto-dismiss).
- **Loading / empty / error states:** dashboard skeleton, retryable error, clear empty state; chat error message if the assistant is unreachable.
- **Accessibility:** semantic landmarks, skip-to-chat link, `role="log"` + `aria-live="polite"` chat, visible focus rings, labelled fields, `aria-current="step"` progress, `prefers-reduced-motion` disables animation.

## Folder Structure
```
src/config/clientConfig.ts   # single white-label config (listings, photos, slots)
src/app/page.tsx             # hero + chat widget + listings grid + owner dashboard (sign-in gated)
src/app/api/chat/route.ts    # POST /api/chat (Gemini → OpenAI → mock fallback), rate-limited
src/app/api/bookings/route.ts# GET/POST/DELETE /api/bookings (GET/DELETE owner-only), double-booking guard, n8n webhook
src/app/api/bookings/slots/route.ts # GET public taken-slot labels only (no buyer data)
src/app/api/auth/login|logout|session/route.ts # owner sign-in (scrypt + HMAC cookie)
src/lib/auth.ts              # owner password verify + session tokens
src/lib/rateLimit.ts         # in-memory fixed-window limiter
src/lib/store.ts             # Upstash Redis → JSON file → memory persistence + Twilio + n8n notify
scripts/hash-password.mjs    # generate OWNER_PASSWORD_HASH
scripts/screenshot.mjs       # desktop/mobile screenshots
tests/booking-flow.spec.ts   # Playwright E2E (6 tests)
```
