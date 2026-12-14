# Goa Travel Companion — AI handoff and engineering guide

Last updated: 15 December 2026

## What this project is
A mobile-first, static web app for planning a group trip. It began as a Goa guide but now includes a destination profile switcher so the guide can be reused for other cities, regions and countries. The public site is hosted on GitHub Pages.

Live site: https://vamshikrishnas2001-bot.github.io/goa-travel-companion/
Repository: https://github.com/vamshikrishnas2001-bot/goa-travel-companion

## Instructions for any AI assistant receiving this project
1. Read this file fully before changing anything.
2. Inspect the current `index.html`, `manifest.webmanifest`, `sw.js`, and this file; do not rely on stale chat summaries.
3. Preserve existing trip data and the current Supabase schema. Never run a reset, delete trip rows, rotate credentials, or change RLS without explicit approval.
4. Do not expose Supabase service-role credentials, master reset code, editor PINs, or private contact/location information.
5. Keep changes mobile-first and test the complete inline JavaScript syntax before committing.
6. Check the GitHub Actions deployment workflow after every commit. Do not say a change is live until deployment has succeeded.
7. Distinguish local device data from shared Supabase data and explain persistence clearly.
8. Ask before destructive changes or changing authentication / permissions.
9. For live data, state the source, refresh time and limitations. Exchange rates here are reference rates, not bank cash/card rates.
10. No background location tracking is currently part of the product. A one-time location share for nearby searches is separate.

## Current stack
- Frontend: one-page HTML5, CSS and vanilla JavaScript in `index.html`; no frontend framework or bundler.
- Hosting / CI: GitHub Pages; GitHub Actions workflow `.github/workflows/pages.yml` (inspect actual workflow file before editing).
- PWA: `manifest.webmanifest`, `sw.js`, `goa-icon.svg`.
- Database / backend: Supabase Postgres and one Supabase Edge Function, `goa-trip-api`.
- Frontend database access: HTTPS POST requests to the Edge Function using the public publishable key. Service-role key is held only in Supabase server environment.
- Weather: Open-Meteo forecast API and Open-Meteo geocoding API.
- Destination search: Open-Meteo geocoding API.
- Destination attraction guide: OpenStreetMap Overpass API; POIs are fetched around selected coordinates.
- Currency list and conversion: Frankfurter API v2 (`https://api.frankfurter.dev/v2`), no API key. Reference rates refresh as upstream providers publish; they are not real-time trading quotes.
- Maps: Google Maps search URLs opened from the browser.
- Browser storage: localStorage for personal device-only notes, calendar reminders, preferences and some local UI data. Shared trip records are managed through the Edge Function.

## Current project architecture and flow
### Frontend
- `index.html` contains the HTML sections, responsive CSS and all application JavaScript.
- Tabs are buttons with `data-id`; sections use matching `id` and class `panel`.
- Existing tabs include Explore, Must visit, Saved, Quick stops, Fuel cost, Trip planner, Expenses, Checklists, Group sync, Bookings, Weather, Safety, Tools, Destination.
- Shared app state is initialized in the script and rendered into DOM elements.
- Existing trip group features include expense ledger, common wallet, checklists, trip planner, booking list, safety contacts, weather and shared sync.
- Notepad and calendar are local to each browser/device. They are not shared to the group unless a future explicit sync feature is built.
- Calculator runs locally in the page.
- Currency converter loads the available currencies and pair reference rate from Frankfurter.
- Destination selector geocodes a selected place, saves its name/country/coordinates locally, updates the app's title/context and fetches attraction POIs from Overpass within roughly 25 km. Existing Goa dataset is the initial/default guide.
- If Overpass is unavailable or lacks coverage, the existing guide remains visible and Quick Stops / Google Maps search can still be used.
- Weather tab retains the existing weather picker and custom geocoding. Destination change selects the destination coordinates in the weather dropdown when applied.

### Supabase backend
Project ID: `fkpeczcixrlmvxmymkaz`
Project URL: `https://fkpeczcixrlmvxmymkaz.supabase.co`
Edge Function URL: `https://fkpeczcixrlmvxmymkaz.supabase.co/functions/v1/goa-trip-api`
Function has custom request-body PIN verification and `verify_jwt=false`; do not casually change this.
Trip ID in the function: `a37818d3-d2b5-44ce-9617-bea53b40b347`.
Trip code: `GOA-DEC26`.

Important security:
- The frontend may include the Supabase publishable key; it is not a secret.
- Never place the Supabase service-role key or master reset code in frontend files, GitHub, public docs or chat.
- Editor PIN verification happens server-side through the existing RPC. Do not weaken this.
- Keep RLS enabled and do not grant public direct access to sensitive tables.
- Never expose the live-location table to clients directly. Background live tracking was removed at the user's request.
- The user explicitly asked to remove the live location companion app. The `mobile/` files have been deleted. Do not recreate live tracking unless asked again.

### Shared vs local data
- Shared data is accessed through the Edge Function and the trip shared-state / backup / activity flows. Check the latest function source before changing action names or state schema.
- Local data is stored in browser localStorage. Personal notes and calendar reminders introduced in the Tools tab use keys `travel_tool_notes` and `travel_calendar_events`.
- Selected destination is stored as `travel_destination`.
- Destination selection does not reset expenses, bookings, backups, checklists or group state.
- Do not assume localStorage data is synced between devices.

## How to make changes safely
1. Fetch the current file from GitHub and use its latest blob SHA.
2. Make a minimal targeted edit. Preserve the single-page structure unless there is a strong reason to refactor.
3. Check JavaScript syntax by extracting text between `<script>` and `</script>` and compiling it in a JS parser / `new Function` in a safe development environment.
4. Check referenced IDs exist, there are no duplicate IDs, and tab IDs match section IDs.
5. Verify all APIs have error handling, loading states, and honest source / freshness labels.
6. Commit to the default branch using the GitHub contents API.
7. Check the Pages workflow run for the commit and wait for success.
8. Browser/device E2E testing must be performed separately on actual devices; source checks do not prove mobile browser behavior.

## Destination-switcher limitations to keep in mind
- The destination switcher currently fetches OpenStreetMap attractions around the selected geocoded place, not a curated full travel guide with verified opening hours, safety ratings or provider reviews.
- Overpass public instances can be slow, rate-limited or unavailable. Handle failure gracefully.
- A destination can be a city, region or country, but geocoding may return a city-level result. For large countries, a city/region is a better practical selection.
- Destination-specific weather is available through coordinates. Weather API forecast horizon and accuracy depend on Open-Meteo.
- Some existing trip data fields and labels originated in the Goa-specific trip. Review them before claiming all app content is fully destination-neutral.

## Currency converter notes
- Uses `GET https://api.frankfurter.dev/v2/currencies` and `GET https://api.frankfurter.dev/v2/rate/{BASE}/{QUOTE}`.
- Rate date is displayed. Data is reference exchange-rate data, not a guaranteed live FX quote, card conversion, cash exchange rate or financial advice.
- Some currencies may not be supported by the provider. Show a useful error instead of inventing a conversion.
- Official documentation: https://frankfurter.dev/

## User-facing product principles
- The user wants a reusable travel companion, not a Goa-only site.
- Keep existing Goa content as the default destination profile.
- Keep group trip records intact when changing destination.
- Use concise mobile-friendly cards, clear labels, large tap targets and visible loading/error states.
- Prefer features that help on a road trip: route stops, fuel/tolls, day planner, expense split, bookings, weather and safety.
- Do not call the app a native Android/iOS app; it is a static website/PWA unless native builds are explicitly added later.
