# Personal Travel Companion — AI handoff and engineering guide

Last updated: 15 December 2026

## Project purpose
A personal mobile-first travel planning website. The user wants AI to research each new destination deeply, create a curated destination profile and—when authorised—integrate it into the existing app. The app is not being prepared as a public SaaS product.

Live website: https://vamshikrishnas2001-bot.github.io/goa-travel-companion/
Repository: https://github.com/vamshikrishnas2001-bot/goa-travel-companion

## Canonical example guide\nThe user supplied `Goa_Discovery_Catalogue_Interactive.pdf` as the reference example for future destination guides. It is a browsing catalogue, not a fixed itinerary. Follow its structural strengths: cover and trip context, how-to-use, explicit editorial popularity legend, numbered categories/counts, separate Must-Visit shortlist, category lists with locality and popularity, practical cautions, checklist, Maps search appendix, trip planner and expense tracker. Read `GOA_PDF_REFERENCE_EXAMPLE.md`. Do not copy Goa facts/categories to other destinations. The original PDF is an uploaded conversation source; if not present in a future AI session, ask the user to attach it again.\n\n## Start here for every AI-assisted trip
1. Read `AI_START_HERE.md`, `DESTINATION_WORKFLOW.md`, and `destination-schema.json`.
2. Inspect current code and docs; code is authoritative if documentation is stale.
3. Ask the user where they are travelling, then gather dates, duration, group size, origin, transport, budget and preferences.
4. If the user supplies a PDF or other source, inspect that exact source first. Distinguish document-derived facts from additional web research.
5. Research current information and prepare a source-backed destination profile. Do not invent ratings, prices, phone numbers, availability or opening hours.
6. Only make repository changes when authorised. Preserve all personal and shared trip data.
7. Validate code and verify GitHub Pages deployment before claiming the site is updated.

The website's **AI trip setup** tab contains a permanent copyable master prompt. Keep it aligned with `AI_START_HERE.md`.

## Current technology
- Frontend: single-page HTML5, CSS and vanilla JavaScript in `index.html`; no frontend framework or bundler.
- Hosting / CI: GitHub Pages; inspect `.github/workflows/pages.yml`.
- PWA: `manifest.webmanifest`, `sw.js`, `goa-icon.svg`.
- Database/backend: Supabase Postgres and Edge Function `goa-trip-api`.
- Frontend calls the Edge Function over HTTPS using the public publishable key. Service-role key stays only in Supabase server environment.
- Weather and geocoding: Open-Meteo.
- Map/POI support: OpenStreetMap/Overpass where appropriate.
- Currency: Frankfurter API v2 reference rates.
- Navigation: Google Maps search URLs.
- Local storage: notes, calendar reminders and other local device preferences.

## Existing app features
Tabs include Explore, Must visit, Saved, Quick stops, Fuel cost, Trip planner, Expenses, Checklists, Group sync, Bookings, Weather, Safety, Tools and AI trip setup.
Tools include a local notepad, calculator, local calendar reminders and a currency converter.
Explore cards currently use a compact shape with `name`, `location`, `category` and `stars`; inspect `index.html` before changing this contract. The existing Goa guide remains the current built-in Explore profile.
The AI trip setup tab stores a copyable master prompt. It does not itself invoke ChatGPT, browse autonomously or deploy code; the user copies the prompt into an AI conversation and authorises repository access as needed.

## Supabase project and security
Project ID: `fkpeczcixrlmvxmymkaz`
Project URL: `https://fkpeczcixrlmvxmymkaz.supabase.co`
Edge Function URL: `https://fkpeczcixrlmvxmymkaz.supabase.co/functions/v1/goa-trip-api`

Security rules:
- The frontend publishable key is not a service-role secret.
- Never expose service-role credentials, editor PINs, master reset codes or private user data.
- Editor PIN verification occurs server-side. Do not weaken it.
- Keep RLS enabled. Do not grant public direct access to sensitive tables.
- Never execute master reset, delete shared data, alter trip identifiers or change permissions without explicit approval.
- Background live location tracking was removed at the user's request. Do not recreate it. One-time user-initiated location sharing is separate.

## Shared versus local data
Shared trip data uses the existing Edge Function and shared-state/backup/activity flows. Local device data includes notes and calendar reminders. Do not assume localStorage is synced between devices.
Changing destination content must not erase or overwrite expenses, wallet records, bookings, checklists, backups, activity history, notes, calendar reminders or other personal data.

## APIs and freshness
- Open-Meteo forecasts are estimates and have a limited forecast horizon.
- Frankfurter rates are reference rates, not guaranteed cash/card/bank quotes; supported currencies depend on the provider.
- OpenStreetMap/Overpass coverage and uptime vary. Raw POI results are not a substitute for curated travel research.
- Google Maps search links provide navigation/search, not verified venue availability.
For all external research, record sources and checked dates. Distinguish verified facts, estimates and unknowns.

## Destination content architecture
The former basic destination-name/Overpass switcher has been removed. Do not recreate that limited behaviour as if it were AI research.
Use `DESTINATION_WORKFLOW.md` for the research process and `destination-schema.json` for a structured profile format. AI should curate and verify a destination guide, then integrate it carefully into the existing app. Keep destination profiles reversible and separate from shared trip finance/booking state. Preserve the Goa profile.
Audit Goa-specific labels, default routes, categories and assumptions when implementing another destination. Ensure the active destination is reflected consistently across Explore, categories, Must visit, maps, Quick stops, weather, trip planner and relevant content.
Do not add a client-side AI provider secret. If an actual in-app AI API is proposed, design a secure server-side integration and ask before adding cost or credentials.

## Safe implementation workflow
1. Fetch the latest repository files and blob SHA.
2. Inspect the complete relevant code and current GitHub workflow.
3. Make minimal, well-scoped changes.
4. Validate inline JavaScript syntax, DOM IDs, tab/section mappings, category data and event handlers.
5. Check API failure handling and data persistence.
6. Commit only authorised changes.
7. Check GitHub Actions for the latest commit and wait for success.
8. Be transparent about anything not tested in a real browser/device.
