# Ember Altas

Local winter relief pilot with six fictional Delhi storehouses. Use sample data only. All roles and PINs are accessible to anyone with access to this demo.

![Desktop preview](desktop.jpg)

## Run

Use Node 22.13 or later with node:sqlite. Run `npm ci`, then `npm start`. Open http://127.0.0.1:5195. The local SQLite file ember.db persists across restarts. Set DB to a separate filename for an independent demo. The app only listens on loopback.

## Demonstrate the hard cases

1. Open Volunteer in two tabs and select Aarav and Meera separately. Claim the same Yamuna pickup. Only one reservation can consume the available quantity. The other tab refreshes within a few seconds.
2. Read the pickup PIN in Operations. Confirm pickup as the assigned volunteer.
3. In Shelters, reduce Yamuna's total to six. In Volunteer, reassign the excess to Old Delhi or confirm its return. Use the receipt codes in Operations for each portion. The original trip earns at most one reimbursement.
4. In Operations, preview the redistribution plan. Reserve transfers and claim them in Volunteer. Destination stock is credited only on confirmed receipt. Uncollected reservations expire after 30 minutes.
5. Use Donate now, accept the batch in Operations and open Donations to track it. Received batches are allocated in intake order before sample stock.

## Implementation

The local Node API serializes updates in SQLite transactions. The client polls every 2.5 seconds outside dialogs. Weekly balancing runs on Sundays IST while the server runs. The planner matches nearby surpluses to verified outstanding needs plus a ten-unit buffer per category and respects 1,000-unit storage limits. Distances are approximate zone-to-zone estimates. Rewards are simulated. The city diagram is schematic.

Run `npm test` for logic and API tests. With Edge installed, run `node browser-test.mjs` to test two sessions against an independent in-memory server. Run `node preview.mjs` while the app is running to regenerate the screenshots.

## Credits and scope

Three.js (MIT), Lucide (ISC), Manrope via Fontsource (OFL), Playwright (Apache-2.0). Original procedural winter scene. AI coding assistance from OpenAI Codex. Palette and brief from [Winter Hacks](https://www.wemakedevs.org/aws/winter).

No AWS setup, hosted deployment, real authentication, payouts or external messaging. This is a local demonstration. Do not expose it to the public or use real personal information.

## Winter tools

In Operations, choose Simulate cold wave. Adjust the temperature, compare the two phases and inspect the suggested transfers. A copy of the current inventory is used. Forecast lows from Open-Meteo can be applied manually. The model is an illustrative scenario, not a validated demand forecast.

The Street map button loads OpenStreetMap via Leaflet. The public OSRM demo service receives approximate centre coordinates for route estimates. Tile and road requests need internet access. GPS fixes are shared within this browser profile only. The diagram is available offline. The truck animation illustrates travel, not actual progress.

For a QR handover, open Operations, show the appropriate dispatch QR and save the image. In Volunteer, choose the corresponding pickup, delivery or return and select the photo. Check the PIN and confirm. QR images contain demo handover credentials. Avoid sharing them publicly.

Use the language control for Hindi navigation and common actions. Some explanatory copy remains English. Completed trips unlock badges in Rewards and a printable demo certificate. Donations shows the batch journey.

Run node dashboard-test.mjs to check maps and handovers using a temporary database. Rebuild vendor.js after dependency changes with npx esbuild tools-entry.js --bundle --format=esm --outfile=vendor.js --minify. Additional packages include Leaflet, qrcode and jsQR. See installed package licenses.
