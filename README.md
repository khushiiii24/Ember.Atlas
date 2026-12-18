# EmberAtlas

**Mapping need. Delivering warmth.**

EmberAtlas helps winter relief teams decide where to send blankets, coordinate pickups, and verify handovers. Teams can start with Delhi’s public shelter directory or add verified shelters and collection hubs in their own city. The Digital Twin lets coordinators simulate a cold night, a closed warehouse, or a shortage of drivers before changing any assignments.

![EmberAtlas winter village with a snowman, an igloo and a delivery truck](images/previews/landing.png)

## Project structure

| Folder | Contents |
| --- | --- |
| [src](src/) | React pages, TypeScript planning logic and Three.js scene |
| [src/styles](src/styles/) | Stylesheets for the public pages and dashboards |
| [backend](backend/) | Python API, accounts and shelter data refresh |
| [data](data/) | Public shelter snapshot |
| [images/app](images/app/) | Artwork and icon served by Vite |
| [images/previews](images/previews/) | README screenshots, excluded from the production bundle |
| [tests](tests/) | Python integration checks and Playwright workflows |
| [scripts](scripts/) | Winter village rendering utility |

Run commands from the repository root. Private workspace records stay in their existing location and are excluded from Git.

## Try it locally

Use Node.js 22.13 or newer in the 22.x series, npm, and Python 3.10 or newer. The Python server uses the standard library.

```sh
npm ci
npm run build
npm start
```

Open [EmberAtlas on localhost](http://127.0.0.1:8018) and choose **Sign in → NGO** for coordinator setup. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`. The first NGO user sets the coordinator password. There is no email recovery in this prototype.

## Four workspaces

| Role | What you can do |
| --- | --- |
| NGO | Confirm stock, enroll shelters, issue invitations, assign deliveries and compare allocation plans. |
| Donor | Pledge blankets, withdraw an open pledge and track the share of pooled stock assigned or delivered. |
| Shelter | Report additional needs, flag urgency and give the volunteer a handover code. |
| Volunteer | Claim a pickup, share GPS while on a delivery and submit a handover offline for later verification. |

[Account selection](images/previews/welcome.png) · [Night scene](images/previews/night.png) · [Operations dashboard](images/previews/desktop.png) · [Mobile preview](images/previews/mobile.png) · [Digital Twin](images/previews/twin.png)

## Explore the winter village

The public landing and sign-in pages use an icy blue palette. After sign-in, forest green, cream and sunset orange distinguish the operational tools. The illustrated headers change by workspace.

Explore the blue winter village by selecting a 3D model or its labeled button. Choose **Snowman** for donations, **Igloo** for shelter requests, or **Truck** for volunteer deliveries. Select the same stop again to return to the village. Scroll or use the time slider to change the light. Pause motion using the bottom-right control. The labeled buttons also work with the still illustration shown for reduced motion and browsers without WebGL.

On the login page, choose a role and select any of its three steps to preview the task. Volunteer and shelter registration require an NGO invitation.

[Truck close-up](images/previews/truckTour.png) · [Mobile village](images/previews/landingMobile.png) · [Mobile login](images/previews/entryMobile.png)

## Planning a blanket run

![NGO dashboard with shelter needs and a proposed pickup](images/previews/desktop.png)

For a quick demo, open the urgent request in the overview header. If a shelter needs 240 blankets and you preview a load of 100, the planner shows 140 still needed. Change the load to see the shortfall update. Nothing is reserved until a coordinator confirms an assignment.

Use **Quick find** in the sidebar or press **Ctrl + K** (Windows/Linux) or **⌘ + K** (macOS) to search pages, shelters, hubs, volunteers and delivery IDs. Press Enter to open the first result.

| Workspace | What to try |
| --- | --- |
| [Shelters](images/previews/workspace-1.png) | Choose a shelter to rank hubs by straight-line distance and check stock. |
| [Inventory](images/previews/workspace-2.png) | Move the reserve slider to estimate each hub’s shortfall. |
| [Volunteers](images/previews/workspace-3.png) | Select available people to preview their combined carrying capacity. |
| [Deliveries](images/previews/workspace-4.png) | Select a stage to filter trips and review the blanket count. |
| [Digital Twin](images/previews/workspace-5.png) | Load a freeze, outage or donation scenario and play the timeline. |
| [Impact Lab](images/previews/workspace-6.png) | Compare planned allocations for one shelter across three strategies. |

Reserve targets, crew selections, simulations and strategy previews do not reserve stock or assign volunteers.

In the [overview](images/previews/overview.png), select **Urgent only** to focus on urgent requests. Choose a shelter bar to see its suggested pickups, then adjust **Preview load** to see how many blankets would still be needed. **Review assignment** carries that quantity into the confirmation form. The [Nightfall switch](images/previews/nightfall.png) changes the illustrated sky without changing the planning data.

Use the landing page trip planner to estimate trips and the final load from a blanket count and vehicle capacity. This estimate does not reserve stock.

![The winter scene continues into the relief journey](images/previews/journey.png)

In the NGO overview, use **Dispatch queue** to review urgent needs, reports at least 24 hours old, and active deliveries. Select a row to inspect the record or download **Shift CSV** for a shelter handover. One-trip coverage uses available volunteers, stock and outstanding requests. **Compare plans** opens Impact Lab. The donor, volunteer and shelter dashboards show blanket totals by stage for the signed-in account.

## Daylight and local areas

Scroll on the landing or sign-in scene, or select a time using the slider and four sky icons. The clock controls the illustration only. The login landscape is original generated artwork.

Choose **Set location** to use browser geolocation or search for a city. Coordinates are rounded to two decimals and saved in the current tab. Open-Meteo receives the city search or rounded coordinates for forecasts. The NGO street map can switch between **My area** and **Network**. Donor and volunteer hub selectors show approximate straight-line distances. Clear the selection from the same menu. Volunteer GPS sharing is separate.

Coordinators can add a public shelter or collection hub in **Directory → Add a network location**. Verify coordinates before saving. These additions share the existing network. The schematic and government dataset are specific to Delhi.

## Walk through a delivery

1. Create the NGO account. In **Team access**, issue separate invitations for the first volunteer and first shelter. Both profiles are linked to an example delivery. Each invitation is single-use and lasts 24 hours.
2. Open the local address in fresh tabs and register the invited accounts. Donors can sign up directly. Sessions are per tab and end after 12 hours or a server restart.
3. Pledge blankets as a donor. In **NGO → Inventory**, confirm receipt. Only confirmed blankets become available for assignment.
4. From the shelter dashboard, enter additional need. A volunteer can complete the existing example trip with the shelter code, then claim a new pickup.
5. On an active trip, volunteers can opt into **Share GPS**. The coordinator sees updates under **Live GPS**. The overview map uses illustrative truck positions.
6. Confirm pickup, then enter the destination shelter’s code. If disconnected, keep the tab open until the queued verification syncs. The donor sees pooled allocation totals without beneficiary details.

## Run a simulation

Open **Digital Twin**, enter `60 arrivals, 2 volunteers cancel, 50 blankets donated`, and select **Set inputs**. Close a hub and play the scenario. Reset takes a fresh snapshot. Simulations never reserve live inventory.

**Impact Lab** compares three allocation strategies using the same supply, requests and carrying capacity.

- **Balanced** reserves a minimum share where feasible, then gives urgent shelters double weight for the remaining stock.
- **First come** fills the oldest reports first.
- **Proportional** divides supply according to outstanding need.

Each available driver contributes one load. Suggested legs use a greedy nearest-pair heuristic and approximate straight-line distances. Review one leg at a time and recalculate after assignment. The prototype uses explicit rules. No trained model or AWS account is required.

## Data sources and privacy

- **Shelters.** The December 18, 2026 snapshot contains 369 positive-capacity, non-summer entries from the [DUSIB directory](https://delhishelterboard.in/occupancy-report/index-ag2.php). The [occupancy report](https://delhishelterboard.in/occupancy-report/) supplied 283 matched night counts for December 17. Run `python -m backend.refresh` to refresh the snapshot. Confirm coordinates and operational status before enrollment. Occupancy does not establish blanket need or current vacancy.
- **Demo data.** The eight starting sites, sample accounts shown in previews, stock levels and activity history are illustrative. Accounts for your local workspace are created during setup.
- **Maps and weather.** The default schematic works offline. Street tiles come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Leaflet. Weather estimates come from [Open-Meteo](https://open-meteo.com/). Optional browser voice recognition may process audio online.
- **Location.** GPS sharing requires browser permission. The server holds active fixes in memory and removes stale positions from the feed after 90 seconds. Stop sharing or complete the trip to clear a location.
- **Local storage.** The server binds to loopback. Use test accounts. Protect `workspace.json`, legacy `operations.json` and any synced copies. These files can contain private records, password hashes and verification codes. They are excluded from Git. Use one server process. Separate physical devices require a secure network deployment.

## Development and checks

The frontend uses React, TypeScript, Three.js, Leaflet, Tailwind CSS and Vite. The Python server enforces role permissions, serializes updates and checks inventory versions. Run `npm run dev` in a second terminal alongside the Python server for hot reload. Rebuild after editing to update the version served on port 8018.

```sh
npm run typecheck
npm run build
npm test
```

The end-to-end suite uses Playwright and installed Microsoft Edge with a temporary database. It checks competing claims, all four dashboards, invitation registration, simulated GPS, cancellation recovery, offline handovers and donor allocation. It also checks Quick find, urgent shelter filtering, the load preview, CSV export and the six planning tools. It refreshes the dashboard screenshots.

With the local server running on port 8018, run the public page checks in a second terminal.

```sh
npm run test:scenes
```

These checks exercise the village tour, day-to-night transitions, role guidance and responsive layouts. They simulate location and weather responses and refresh the public page previews.
