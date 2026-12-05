# Viewing-Qualification & Instant Booking Prototype — Hills Estate Agents

White-label **demo** for **Hills Estate Agents (Eccles, Manchester)** — re-brand in 30 seconds via `src/config/clientConfig.ts`. This is a working prototype built to show how in-chat qualification and instant booking could replace the current email process; it is **not** a live product used by the agency and no real viewings are booked through it.

## Tech stack

Next.js 14 (App Router) · TypeScript · React 18 · Tailwind CSS · Playwright (E2E tests) · JSON-file persistence (`data/bookings.json`, created automatically) · OpenAI `gpt-4o-mini` when a key is set, otherwise a deterministic mock AI · Twilio when keys are set, otherwise simulated SMS logs in the Owner Dashboard.

Works 100% locally with **no paid keys**. If `OPENAI_API_KEY` is set it uses OpenAI `gpt-4o-mini`; if Twilio keys are set it sends real SMS. Otherwise it uses a deterministic fallback AI + simulated SMS logs shown in the Owner Dashboard.

## What is different from the Cypress version (not a name swap)
- **Proof-of-funds qualification step:** the booking form now requires a proof-of-funds status — agreement in principle, bank statement (cash buyer), arranging mortgage, or not yet. It is stored on the booking, shown on the confirmation card and in the Owner Dashboard ("✓ Qualified"), and included in both SMS messages. The API rejects a booking without a valid proof-of-funds value.
- **Chat answers the Hills objection:** asking about proof of funds, guarantees or enquiry volume explains the old email process and that a qualified viewing is now confirmed on the spot.
- **UK wording throughout:** lettings (not rentals), agreement in principle, £ prices, 0161 phone, Eccles / Salford / Monton listings.

## Folder Structure
```
src/config/clientConfig.ts   # single white-label config
src/app/page.tsx             # hero + chat widget + owner dashboard
src/app/api/chat/route.ts    # POST /api/chat (OpenAI or fallback)
src/app/api/bookings/route.ts# GET/POST/DELETE /api/bookings, double-booking guard, proof-of-funds validation
src/lib/store.ts             # data/bookings.json persistence + Twilio sender + PROOF_OF_FUNDS_OPTIONS
data/bookings.json           # persisted bookings (created automatically)
tests/booking-flow.spec.ts   # Playwright E2E (5 tests)
```

## Run Locally
```bash
npm install
cp .env.example .env.local   # optional - leave keys blank for mock mode
npm run dev
# Open http://localhost:3000
```

## Run E2E Tests
```bash
npm install
npx playwright install chromium
npm run test:e2e
```
Playwright auto-starts the dev server on port 3000.

## Demo Script (60s Loom)
1. Show the Hills site, then this demo's hero — point at the Instagram wording: viewers must email name, number, address + proof of funds, and Hills "cannot guarantee a viewing on every house due to the volume of enquiries".
2. Ask "What proof of funds do I need?" in chat.
3. Click "Book a viewing", pick "Viewing — Mather Road, Eccles", pick Monday 10:00 AM, enter Sarah Johnson / 0161 555 0142, pick "Agreement in principle — ready", confirm.
4. Toggle Owner Dashboard — show the qualified viewing booking + buyer SMS + owner alert to Martin live, with the proof-of-funds line.
5. Hit "Reset Demo Data" before re-recording.

## Hills facts — verified vs demo placeholder
Verified on https://www.hills.agency/ (25 Nov 2026) and its About page: founded 2012 by Managing Director Martin Hill MNAEA; office 0161 707 4900, martin@hills.agency, Sentinel House, Albert Street, Eccles, Manchester M30 0SS; 900+ 5-star reviews; North West Agent of the Year 2024 at the ESTAS; Best Estate Agents Guide, voted Exceptional; in-house mortgage brokers and a sales progression department; branches in Eccles, Salford and Swinton. The proof-of-funds email process is quoted verbatim from Hills' own Instagram posts on the homepage: "please email with the following details: full name, contact number, address, proof of funds (agreement in principle or bank statement to show the full cash amount). Please note we cannot guarantee a viewing on every house due to the volume of enquires we receive." Featured listings used as the viewing options are live on the site: Mather Road, Eccles (offers in excess of £210,000, 3-bed terraced), Corbel House, Clifton Road, Eccles (offers in excess of £180,000, 2-bed), Mitchell Street, Monton (offers in excess of £270,000, 3-bed).

Demo placeholders to confirm before sending the Loom:
- "Viewings by appointment — 7 days a week": no office hours are published on the site; this is demo wording, not a verified fact. The viewing slots (Mon–Sat) are demo slots.
- Phone in the demo is the site-published office number 0161 707 4900.
- The Loom script says the bot books "straight into your calendar" and the viewer "uploads proof of funds" — the demo books into its own demo slots and its flow is property → slot → name + phone + proof-of-funds status (a dropdown, not a document upload). Say "qualifies and books a viewing instantly" at recording, or add a real upload step before sending.
- Nothing has been sent to Martin Hill; tracker status is still "Not sent".

## Design — 2026 UI/UX

- **Design tokens:** consistent spacing / type scale and soft shadows via `tailwind.config.ts`; brand colour comes from the white-label config (`--brand` CSS variable), so re-branding keeps the whole UI in sync.
- **Dark + light mode:** class-based dark mode with a header toggle, persisted in `localStorage`, respects `prefers-color-scheme` on first visit, and an inline script in `layout.tsx` applies the theme before first paint (no flash).
- **Mobile-first:** hero, chat and dashboard stack on small screens; chat widget is 600px tall on mobile (720px on desktop); header wraps and contact details collapse below `md`.
- **Micro-interactions:** message fade-in, typing indicator while the assistant replies, hover/focus states on every control, press scale on primary buttons, success toast on booking confirmation.
- **Loading / empty / error states:** dashboard shows skeleton cards while loading, a retryable error state if the feed fails, and a clear empty state; chat shows an error message if the assistant is unreachable instead of failing silently.
- **Accessibility:** semantic landmarks, skip-to-chat link, `role="log"` + `aria-live="polite"` chat, visible focus rings, labelled form fields, `aria-current="step"` booking progress, and `prefers-reduced-motion` disables animation.
