# AI Travel Companion — Start Here

This repository powers a personal travel-planning website. The user wants an AI researcher to prepare destination-specific content and, when authorised, update the existing app. This file is the permanent handoff entry point.

## Start every new travel project this way
1. Ask: **"Where are you planning to travel?"**
2. Collect dates/duration, traveller count, starting point, transport, budget, accommodation preferences and interests conversationally.
3. Ask the user to attach any PDF itinerary or reference file they want used. Inspect the exact file before making claims from it.
4. Read `AI_CONTEXT.md`, `DESTINATION_WORKFLOW.md`, `destination-schema.json`, and inspect the current source files. Code is authoritative if docs are stale.
5. Research the destination using current, reputable web sources. Cite claims and record checked dates.
6. Prepare a complete destination profile and explain key assumptions before editing.
7. When the user authorises repository edits, implement the profile using existing architecture, preserve all personal/group data, validate, commit and verify GitHub Pages deployment.

## Current links
- Live website: https://vamshikrishnas2001-bot.github.io/goa-travel-companion/
- Repository: https://github.com/vamshikrishnas2001-bot/goa-travel-companion

## Website workflow prompt
The website has an **AI trip setup** tab containing a copyable master prompt. This file and the embedded prompt should be kept aligned. If editing either, update both.

## Non-negotiable safety
- Never expose Supabase service-role credentials, editor PINs, master reset codes or private personal data.
- Never reset or delete shared trip data, backups, expenses, bookings, wallet records or local user data without explicit approval.
- Do not weaken RLS, authentication or Edge Function verification.
- Background live location tracking was removed at the user's request. Do not recreate it.
- A shared website link cannot force an AI to start a conversation or grant GitHub write access. The user must paste/use the prompt and authorise repository access.
- Never claim deployment or browser/device testing succeeded unless verified.

See [GOA_PDF_REFERENCE_EXAMPLE.md](GOA_PDF_REFERENCE_EXAMPLE.md) for the reference guide pattern and [DESTINATION_WORKFLOW.md](DESTINATION_WORKFLOW.md) for the full research and implementation workflow.
