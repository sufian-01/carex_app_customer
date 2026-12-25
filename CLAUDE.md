# carex-customer-app

CareX **customer PWA** (families booking caregivers). Talks only to `carex-backend` (`/v1/customer`, `/v1/auth`). Plan & screens: `../carex/docs/PLAN.md` (§3, §6).

## Stack
React 19 + TypeScript, Vite 8, `vite-plugin-pwa` (installable PWA, manifest + PNG icons + service worker), React Router 7, plain CSS. No state library: tiny stores in `src/lib` (`session`, `loc`), `useQuery` hook with polling. Talks to `carex-backend` via `src/lib/api.ts` (JWT, auto refresh).

## Flow to build
OTP login → location picker (GPS / typed address / saved) → services available **in that area** → provider list (rank: distance, rating, experience, price) → provider detail (reviews, experience, verified badge, price) → booking request → "searching" screen (WebSocket) → provider accepted → pay online or pay-after-service → live tracking + start OTP + SOS → rate.

## Rules
- No business logic or price calculation client-side; backend is source of truth.
- Mobile-first (360px+), low-end Android, low data, large touch targets. Hindi + English from day 1; no hardcoded strings.
- Design tokens match landing site: obsidian bg `#060b14`, surface `#0b1526`, primary `#0ea5e9`, Inter/Manrope.
- Tokens in memory/secure storage rules: JWT access in memory, refresh in httpOnly cookie where possible; never log PII.
- Realtime via WebSocket `/ws`, fallback polling. Web Push for booking updates.
- Offline: cache shell + show friendly offline screen; never queue payments offline.
- Payments via Razorpay checkout only; never touch card data.
- API client generated/typed from backend OpenAPI.

## Structure (target)
`src/{app,pages,features/{auth,location,catalog,booking,tracking,payments,reviews},components,lib/api,i18n}`

## Commands
`npm run dev` · `npm run build` · `npm run lint` · `docker compose up`

## Status
Production-ready phase 1, wired to the real backend (no mocks): OTP login by phone or email (tabs shown per backend `/auth/channels`), profile + photo, address by live location or OpenStreetMap search, serviceability, provider list/detail, booking (now or scheduled), polling booking screen (searching → accepted → confirm (pay after service) → code → in progress → rate), SOS, install prompt (Chrome/Android native, iOS instructions).
Env: `VITE_API_URL` (e.g. https://api.carexhelper.com), `VITE_LANDING_URL` (https://carexhelper.com). Deploy on Vercel (`vercel.json` included), domain below. Domain: app.carexhelper.com.
Run: `npm install && npm run dev` (port 5173; needs backend on :8000). Check: `npm run build`.
Not yet: online payment UI (hidden until backend `online_payments`), live provider map, push notifications.
