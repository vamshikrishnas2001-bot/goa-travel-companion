# Destination research and implementation workflow

## Purpose
Create a high-quality destination experience for the user's personal travel app. AI performs research and curates the destination profile; the website presents and manages the trip. Do not treat a geocoding result or raw OpenStreetMap query as equivalent to researched travel recommendations.

## Reference example: Goa Discovery Catalogue\nUse the user-supplied `Goa_Discovery_Catalogue_Interactive.pdf` as the canonical structure/depth example. Read `GOA_PDF_REFERENCE_EXAMPLE.md` for its 26-page organisation: cover/trip context, how-to-use, popularity legend, numbered categories with counts, separate Must-Visit shortlist, category lists with locality and editorial popularity, practical cautions, checklist, map-search index, trip planner and expense tracker. It is a browsing catalogue, not a fixed itinerary. Adapt the taxonomy to the new destination; never copy Goa facts or categories blindly. If the PDF itself is unavailable in a later session, ask the user to attach it again.\n\n## 1. Intake
Ask for destination first. Then collect:
- Destination and preferred base/areas
- Travel dates and duration
- Number and type of travellers
- Starting point and transport mode
- Total/per-person budget and currency
- Accommodation style and comfort level
- Interests, pace, food preferences and accessibility needs
- Any attached PDF, spreadsheet, booking list or notes

For attached source documents, inspect the exact source. Keep its terminology, facts and constraints distinct from additional web research. Flag conflicts and unknowns.

## 2. Research standards
Use current, trustworthy sources. Prioritise official tourism boards, attraction operators, transport agencies, park authorities, government advisories, venue websites and established booking providers. Use reputable editorial and community sources as supporting context, not sole authority for safety, opening hours or availability.

For each recommendation, capture:
- Name and exact area
- Why it is worth visiting and who it suits
- Category and subcategory
- Practical visit duration
- Best time/season and day-of-week considerations
- Opening hours, entry fees and booking requirements when verified
- Access, parking, public transport and mobility considerations
- Source URL, checked date and confidence
- Caveats: seasonal closure, permit, weather, tides, operator variability, etc.

Never invent ratings, reviews, availability, contact details, exact prices or travel times. Label estimates. If details cannot be verified, say so.

## 3. Explore taxonomy
Use only relevant categories, but consider:
1. Iconic attractions and landmarks
2. Hidden gems and viewpoints
3. Beaches, islands, lakes, rivers and waterfalls
4. Nature, wildlife, parks and gardens
5. Forts, castles, historic sites and archaeology
6. Museums, galleries, architecture and heritage quarters
7. Religious and cultural sites
8. Hiking, trekking and outdoor activities
9. Adventure, water sports and guided experiences
10. Markets, shopping and local crafts
11. Food streets, local dishes and culinary experiences
12. Restaurants, cafés, bakeries and local specialties
13. Nightlife, events and evening activities
14. Villages, countryside and scenic drives
15. Family-friendly and rainy-day options
16. Practical visitor facilities and transport hubs

Do not force every category into every destination. Curate by trip length, geography and season. Prefer a useful shortlist with clear reasons over a huge undifferentiated list.

## 4. Separate practical directories
Explore cards currently have a compact place model: `name`, `location`, `category`, and `stars`. Inspect the current renderer before changing its shape. Do not cram unverified details into these fields.

Where useful, build separate structured directories for:
- Restaurants and local food
- Hotels, villas, hostels, resorts and camps
- Activities and tours
- Fuel, food, tea/coffee, toilets, pharmacies, hospitals, mechanics and parking along the actual route
- Transport, ferry, rail, bus and airport information
- Emergency numbers and local safety guidance

Use verified addresses and direct booking/contact links. If availability is not checked live, say it is unverified. For navigation, use reliable map links and group stops by route/area.

## 5. Itinerary design
Create day-by-day plans matched to dates, weather/season, transport, budget and pace. Cluster geographically; avoid backtracking and unrealistic travel loads. Include meal breaks, rest, check-in/out, opening days, booking lead times and alternatives for bad weather or closures.

## 6. Destination profile schema
Use `destination-schema.json`. Keep source records and verification metadata with the profile. Keep editorial priority separate from provider ratings. Add stable IDs to avoid collisions with saved places.

## 7. Integration with this app
Inspect `index.html`, `sw.js`, manifest, GitHub Actions workflow and the current Supabase Edge Function before editing. Reuse existing technology where suitable:
- Static HTML/CSS/vanilla JavaScript on GitHub Pages
- Supabase Postgres and existing `goa-trip-api` for shared state
- Open-Meteo for weather/geocoding
- OpenStreetMap/Overpass for map/POI support where appropriate
- Frankfurter for reference currency rates
- Google Maps search links for navigation

AI research should be curated and stored as a destination profile. APIs can supplement live operational details; they should not replace research quality. Do not add a backend AI API key to public client-side code.

Keep the existing tabs and tools functioning: Explore, Must visit, Saved, Quick stops, Fuel cost, Trip planner, Expenses, Checklists, Group sync, Bookings, Weather, Safety, Tools and AI trip setup. Do not assume every field is Goa-neutral; audit hardcoded labels, defaults, categories and route assumptions.

Destination profile switching must be reversible and separate from trip finances and group state. Do not overwrite shared expenses, wallet, bookings, backups, checklists, editor settings or local notes/calendar. Preserve the Goa guide as a profile. Ask before data migration or destructive changes.

## 8. Validation and release
- Check schema and data shape.
- Remove duplicates and verify links.
- Validate inline JavaScript syntax.
- Check DOM IDs, tab/section correspondence, event handlers and category filters.
- Check responsive layout assumptions and keyboard/accessibility basics.
- Run relevant API/database checks without mutating production data.
- Commit only authorised changes.
- Check GitHub Actions and wait for success before calling it live.
- Do not claim real-device/browser E2E testing unless actually performed.
- Report changes, evidence, limitations and next steps clearly.
