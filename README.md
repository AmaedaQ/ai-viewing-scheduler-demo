# Lantern Row: a property website with viewing requests

A demo for small estate agencies. Every home has its own page, link and search
details, and buyers can ask for a viewing at any hour.

**Live:** https://amaeda.vercel.app/demos/lantern-row (this copy keeps requests in your own browser)

![Choosing a price turns off the lights in homes that cost more, and choosing a house opens its front](docs/demo.gif)

The agency, town, homes and prices are **invented**. No agent reads the requests, and the
demo is hidden from search engines so the homes can't be mistaken for real ones.

## The problem it solves

Some agency websites open each property in a popup. The home then has no link a
buyer can share and no page a search engine can list. Viewing requests arrive as
a general message, and the agent has to write back to ask when.

## What it does

- **A page for every home**, with its own title, description, canonical address,
  share preview and `RealEstateListing` structured data.
- **The front of each house opens.** Buyers see every room by floor, with its size,
  before they ask to visit. A test checks the rooms against the listing's bedroom
  and bathroom numbers.
- **A street you can browse.** Choosing a price or bedrooms turns the lights off in
  homes that don't fit. The illustrated houses are drawn in code and link
  to each home. They can be reached and opened with a keyboard.
- **Viewing requests with real dates.** One agent does the viewings, so a taken
  time is blocked on every home, for that date only.
- **An agent dashboard:** requests waiting for a reply, the schedule, and WhatsApp
  messages written and ready to send. Suggesting a time never confirms it.
- **Honest status.** The dashboard says so when storage is temporary or alerts are off.

## Run it

```bash
npm install
cp .env.example .env.local   # OWNER_* values are needed for the dashboard
npm run dev
npm run test:e2e              # 9 browser tests
```

Create the dashboard password with `node scripts/hash-password.mjs`.

| Variable | What it does |
|---|---|
| `OWNER_EMAIL`, `OWNER_PASSWORD_HASH`, `OWNER_SESSION_SECRET` | Agent sign-in |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Saves requests permanently |
| `RESEND_API_KEY`, `ALERT_EMAIL_TO`, `ALERT_EMAIL_FROM` | Emails the agent about each request |
| `N8N_WEBHOOK_URL` | Sends each request to an n8n workflow |

## Using it for a real agency

Replace `src/data/homes.ts` with the agency's listings, remove the `robots`
setting in `src/app/layout.tsx`, and remove the demo notice in `src/components/Shell.tsx`.

## Built with

Next.js 14, TypeScript, React 18, Tailwind CSS and Playwright.
