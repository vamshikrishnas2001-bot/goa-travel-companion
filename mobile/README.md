# Goa Friends Live Tracker

Native companion app for the existing Goa Travel Companion website.

## What it does
- Android + iOS native app using Expo.
- Opt-in background GPS updates through Expo Location / TaskManager.
- Existing Goa trip editor PIN is verified by the existing `goa-trip-api` Edge Function.
- Shared map reads opted-in members from the existing `trip_live_locations` table.
- Start / stop controls; stopping removes that device's current shared location.
- Credentials stored in platform secure storage; no service-role key is shipped in the app.

## Existing backend
Uses the existing project and Edge Function:
- `https://fkpeczcixrlmvxmymkaz.supabase.co/functions/v1/goa-trip-api`
- Actions `share_location`, `list_locations`, `stop_location`.
- Location rows expire server-side after 2 minutes without refresh.
- Does not modify trip expenses, plans, members, backups, or shared trip state.

## Build prerequisites
1. Install Node.js LTS and EAS CLI.
2. From this folder: `npm install`.
3. Run `npx expo install --fix` and `npx expo-doctor` to align native package versions with the installed Expo SDK.
4. Create an Expo account and run `eas login`, then `eas build:configure`.
5. Replace `REPLACE_WITH_EAS_PROJECT_ID` in app.json with the generated EAS project ID.
6. Build Android: `eas build --platform android --profile preview`.
7. Build iOS: `eas build --platform ios --profile preview` (Apple Developer account required).
8. Install builds on physical devices and test background permission flows.

## Background location notes
- Android: grant precise foreground location, then background location ("Allow all the time") where the OS offers it. A persistent foreground-service notification is shown while tracking.
- iOS: grant When In Use, then Always. iOS can throttle updates, and force-quitting the app stops delivery until the user opens it again.
- Neither platform guarantees an exact 5–10 second interval in all conditions. The app requests a 30-second target; operating-system power management, GPS availability and network affect actual delivery.
- Do not promise tracking after force-stop / force-quit, device shutdown, revoked permission, or no network.
- Test Android vendor battery optimisation settings on each phone.

## Security
- Only the publishable Supabase key is included.
- The existing trip PIN is used for API calls and stored in iOS Keychain / Android Keystore via SecureStore.
- Location table access is server-side through Edge Function; table RLS denies direct client access.
- Share only with explicit consent. The group PIN is shared among the trip group, so anyone who knows it can view group locations. Use a separate per-member identity/auth flow before using this beyond the private trip group.
