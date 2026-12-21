# Migration log

One line per decision, deviation or open problem. Newest at the bottom.

## Progress

| Part | Status | Pull request | Checked by developer |
|---|---|---|---|
| Set up the new app (theme, layout, map, checks) | done | #127 (merged) | yes |
| Project brief | done | #128 (merged) | yes |
| Checklist decisions | done; checklist questions H1, H2, H4 and H6 still open | #129 (merged) | partly |
| Baseline results | partly: step 3 screenshots are in `results/<tool>/step-3.png`; Drainage has no value on purpose; the Abstraction clicked point is missing | | |
| Shared calculations and tool settings (#118) | waiting for your check | #130 | no |
| Shared screens and map (#119) | waiting for your check | #131 | no |
| Abstraction (#120) | not started | | |
| Drainage (#121) | not started | | |
| BRL (#122) | not started | | |
| Dig (#123) | not started | | |

## Log

| Date | Type | Note |
|---|---|---|
| 2026-12-10 | Decision | New app is built on the `vue3-rewrite` branch; `master` stays live until the switch (#125) |
| 2026-12-10 | Decision | Stack choices recorded in #100 (Vue 3.5, Vuetify 4.4, Pinia 4.1 setup stores, Vue Router 5.6, Vite 8.4, JavaScript, Node 26, Netlify) |
| 2026-12-10 | Decision | Checklist in `docs/migration/checklist.md`, baseline results in `docs/migration/results/` |
| 2026-12-10 | Problem | `.env.example` is out of date: it lists `VUE_APP_GEO_SERVER` and `VUE_APP_WATERWAYS_WMS`, which the code does not use, and misses `VUE_APP_WPS` and `VUE_APP_WPS_TEST`, which it does use. Fix in the new app's `.env.example` |
| 2026-12-10 | Question | Abstraction, Drainage, BRL and Dig calculations use `VUE_APP_WPS_TEST`; only the soil profile uses `VUE_APP_WPS`. Check with the team whether the live app really calculates against the test server |
| 2026-12-17 | Decision | Requests use `axios` 1, only in `src/services/`, the same as our other apps (see `brief.md`) |
| 2026-12-17 | Decision | Abstraction, Drainage, BRL and Dig keep calculating against `VUE_APP_WPS_TEST` (in the new app `VITE_WPS_TEST`), the same as the old app. Answers the question of 2026-12-10 |
| 2026-12-17 | Decision | The limit of 25,000 estimated cells is final (checklist question H3). Whether the BRL ranges are final is still open |
| 2026-12-17 | Decision | Drainage has no saved value in the baseline (checklist section G); it is compared by screenshot and behaviour only. The other tools keep their value checks |
| 2026-12-17 | Decision | Tool settings move from `public/data/` (downloaded at run time) to `src/config/tools/` (built into the app). The JSON files are unchanged (see `brief.md`) |
| 2026-12-17 | Decision | One WPS XML builder for all POST requests. A comparison script showed the same XML for Dig and BRL waterways as the old `lib/wps` |
| 2026-12-17 | Deviation | Abstraction and Drainage requests no longer swallow errors (the old code only wrote them to the console); the service passes them on so the store can show them |
| 2026-12-17 | Deviation | Dig and BRL waterways requests now also send `Accept: application/json`, like the other WPS POST requests |
| 2026-12-17 | Deviation | `geoServerUrl` leaves out parameters that are `null` (the old `query-string` sent a bare `bbox` when no point or bounds were given); such a request was invalid either way |
| 2026-12-17 | Problem | The soil profile request (`brl_wps_modelprofile`) gets a 500 server error from the production WPS (`VITE_WPS`); the same request works on `VITE_WPS_TEST`. The live old app has the same failure, so it is a server problem, not a migration difference. The soil profile cannot be compared until it is fixed |
| 2026-12-17 | Problem | The Abstraction baseline value (-0.07) does not say where on the map it was read. Through the new services, the first layer gives -0.18 at the pin itself. Record the clicked point (or layer) in the baseline |
| 2026-12-17 | Decision | Home page, legal text and "Over" page keep their text exactly (checklist question H5) |
| 2026-12-17 | Decision | Markdown is turned into HTML with `marked`, the package the old `markdown-loader` used (see `brief.md`) |
| 2026-12-17 | Decision | The step 3 screenshots moved from `docs/migration/<tool>.png` to `docs/migration/results/<tool>/step-3.png` |
| 2026-12-17 | Decision | One `ToolMap` with map settings per map name (`abstraction-map`: pin only; the others: drawing and pin, waterways below the drawn areas) replaces the four old map components. The tool JSON files are unchanged |
| 2026-12-17 | Decision | The draw and pin "locked" state lives in the map store (`drawMode`, `markerStatic`) instead of on the map object (`$root.map.__draw`, `__markerControl`) |
| 2026-12-17 | Deviation | Changing a drawn area (`draw.update`) works again: the old code called `updateSelection` with the event and threw an error, so the change was not saved and the waterways were not fetched again |
| 2026-12-17 | Deviation | When fetching the waterways of a drawn area fails, a message is shown and the spinner stops (the old code wrote to the console and kept spinning) |
| 2026-12-17 | Deviation | Opening a tool introduction also resets the step locks; the old app kept step 2 open from an earlier visit |
| 2026-12-17 | Deviation | The pin button is turned off after a page change; in the old app it stayed on internally and needed two clicks |
| 2026-12-18 | Decision | Added Vitest unit tests (`npm run test:unit`) for the WPS services, GeoServer helpers and cell estimator added in #130, mocking `axios` and stubbing env vars; no live server is used. Added as a CI check in `check.yml` |

