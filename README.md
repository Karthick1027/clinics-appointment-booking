# Elara Clinic

SK TECH DIGITAL portfolio demo built with React, TypeScript and Vite. All identities, schedules and reviews are illustrative. Photography is AI generated. Use fictional data only.

## Local use

Use Node 22.13+ and run `npm ci`, then `npm run dev`. On Windows where PowerShell blocks npm.ps1 use npm.cmd. Run `npm run lint`, `npm run build` and `npm run preview` to check the compiled app locally. After building, `npm test` uses installed Microsoft Edge, writes sample requests and stores screenshots in checks/. No messages are sent.

## Customise

Edit [clinic.ts](clinic.ts). Replace the sample city, hours, photos, profiles and services. Set phone in international format, whatsapp including country code, email, address, map (full Google Maps directions URL) and social (network names mapped to URLs). Empty contact links explain demo mode. Update static metadata in index.html for social crawlers. Set booking.zone to an IANA timezone, days to weekday numbers starting with Sunday at 0 and times to 24-hour HH:mm values. Times are preferences only. Doctor availability text is informational.

## Request handling

The local Vite dev and preview servers handle POST /api/requests and save one JSON file per request under .requests/ in the project root. Inspect files locally. There is no notification or confirmation service. Matching mobile, service, date and time produce HTTP 409. The inbox contains plaintext demo data. Never collect real patient information here.

For hosting, serve dist with a rewrite to index.html for page routes. Static files alone do not include the API. Deploy a separate protected request service and configure booking.api, or set it to an empty string and supply whatsapp for a WhatsApp-only handoff. The user must send the generated message manually. The fallback excludes email and free text.

The API accepts JSON strings for name, mobile, email, service, doctor, date, time and message. Service and doctor use configuration IDs. Optional fields use empty strings. Return a successful JSON response containing an id only after persistence. Return 409 for duplicates. Revalidate inputs and enforce duplicate protection on the server.

Before live use, replace the local inbox with access-controlled storage, add rate limits, retention controls and staff workflows, review privacy and consent requirements, and update the demo wording and integration tests. Keep Vite development and preview servers local.


## Optional analytics

The footer stores a Google Analytics opt-in in local storage. Analytics.tsx loads Firebase Web SDK 13.5.1 from Google on opted-in visits to /about, /guide and /contact without query strings or fragments. The home and booking forms, doctor and treatment pages are excluded. No appointment data is passed to Firebase. Browser tests mock the CDN modules. Check live delivery separately in the project analytics dashboard after deployment.
