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
| Abstraction (#120) | waiting for your check | #133 | no |
| Drainage (#121) | waiting for your check | #134 | no |
| BRL (#122) | waiting for your check | #135 | no |
| Dig (#123) | waiting for your check | #136 | no |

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
| 2026-12-17 | Decision | Abstraction chart with `echarts` 6 and `vue-echarts` 8; export with `jszip` and `file-saver` (`jszip-utils` dropped), as the brief says |
| 2026-12-17 | Decision | Top bar buttons follow `actions` in the tool settings, as in the old app: Abstraction step 2 has only "Resetten", step 3 has "Resetten" and "Selectie opslaan". The checklist (section C, step 2) also lists "Selectie opslaan" in step 2; that is not what the old app does |
| 2026-12-17 | Decision | Abstraction step 2 shows the pin but not the soil chart, as in the tool settings (`marker-placed`, `marker-configuration`). The checklist (section C, step 2) says the chart is still shown; that is not what the old app does |
| 2026-12-17 | Decision | The estimate notice keeps the code text "Het aantal rekencellen is … (maximum: 25.000)."; the checklist text "Geschat aantal horizontale cellen" is not in the old code |
| 2026-12-17 | Deviation | Hidden result layers are kept as a list of ids and replaced on each calculation; the old app added to the list every time, with duplicates |
| 2026-12-17 | Deviation | "Lagen exporteren" leaves out layers that fail to download and shows a warning; the old app only wrote them to the console |
| 2026-12-17 | Deviation | "Selectie opslaan" saves the pin as `[lng, lat]` with the result layers and the soil profile. The old app saved a copy of the Mapbox marker object, which could not be turned into JSON reliably |
| 2026-12-17 | Deviation | A failed Abstraction calculation shows a message and stays on step 2; the old app only wrote the error to the console |
| 2026-12-17 | Deviation | The map popup shows an empty value for a layer that fails; the old code threw an error (`toFixed` of nothing) and showed no popup |
| 2026-12-17 | Problem | The GeoServer host (`VITE_GEOSERVER_BASE_URL`, also used in the layer addresses the WPS returns) does not exist in DNS at the moment (`ERR_NAME_NOT_RESOLVED`, also with public DNS). Result layers, legend, map values and "Lagen exporteren" cannot load in the old or the new app until it is back. Calculation, results tree, transparency slider and "Selectie opslaan" were checked; the map values and the export still need checking |
| 2026-12-18 | Note | GeoServer is back. Abstraction checked at the baseline point with the test WPS: the result layer looks like `results/abstraction/step-3.png`; clicking the pin shows -0.18 for "verschil grondwaterstand laag 1" (the baseline -0.07 has no clicked point, see 2026-12-17); `layers.zip` holds one `.tiff` per layer (64 result layers and `AHN_F250_M`); no console errors |
| 2026-12-18 | Decision | Drainage step 2: hovering an area's settings card draws that area's outline in orange (`#f79502`) on the map (asked and agreed). The old code tried to recolour a map layer that the Drainage map never had, so nothing happened and Mapbox logged an error on each hover. BRL and Dig can use the same highlight |
| 2026-12-18 | Decision | The Drainage settings per area live in a `drainage` store; the card title is read from the area name instead of being copied |
| 2026-12-18 | Deviation | Renaming an area in step 1 now also renames its Drainage card. The old rename sent `{ id, name }` while the drainage store read `selection`, so the card kept its first name |
| 2026-12-18 | Deviation | A failed Drainage calculation shows a message and stays on step 2 with Berekenen usable again; the old app threw an error in the console and kept the button spinning |
| 2026-12-18 | Decision | "Totaal drainage veranderingen" stays hidden when the total is 0 or missing, as in the old app (asked and agreed) |
| 2026-12-18 | Deviation | Step 2 zooms to the drawn areas; the old app zoomed to the waterways found within 100 m of them, so the old view is a little wider |
| 2026-12-18 | Note | Drainage checked with the baseline polygon and inputs (checklist G) against the test WPS: step 3 looks like `results/drainage/step-3.png` (no visible change on layer 1), total 0 (so not shown), map value 0.00, 64 result layers, `layers.zip` 6.4 MB; going back keeps the settings, deleting the area removes them; no console errors |
| 2026-12-18 | Decision | BRL: a difference outside the range of its water system and measure shows an orange warning only; Berekenen stays usable, as in the old app (asked and agreed) |
| 2026-12-18 | Decision | BRL: every water system's difference is sent, ticked or not, and the chosen layer (Laag) is never sent, as in the old app (asked and agreed) |
| 2026-12-18 | Decision | BRL: the tooltip and range texts are copied exactly from the old app, including the swapped Waterpeil/Rivierbodem texts and "meter" for Weerstand (asked and agreed) |
| 2026-12-18 | Decision | BRL: "Selectie importeren" reads both the current file (`{ selections: [...] }`) and the old file (`{ selections: { selections: [...] }, mapbox }`) (asked and agreed) |
| 2026-12-18 | Deviation | BRL import works again. Since 2022 the old save wrote `selections: [...]` while load read `selections.selections`, and the step 1 guard wiped the loaded selections. A file that cannot be read now shows a message |
| 2026-12-18 | Deviation | The BRL save file holds only `{ selections }`; the old app also saved the whole map state, which load never used |
| 2026-12-18 | Deviation | BRL import zooms to the areas straight away; the old app waited for the waterways |
| 2026-12-18 | Deviation | BRL Berekenen waits until the waterways of every area are loaded; the old app crashed if one was missing. A failed calculation shows a message instead of a spinner that never ends |
| 2026-12-18 | Deviation | The BRL "Rekengebied" (extent) is kept between steps until the introduction; the old app reset it to 1000 each time step 2 opened |
| 2026-12-18 | Deviation | BRL "Selectie opslaan" is shown in step 3 only, as in the tool configuration; the checklist also mentions step 1 |
| 2026-12-18 | Deviation | BRL step 2: hovering a card highlights the area on the map (the same fix as Drainage; broken in the old app) |
| 2026-12-18 | Problem | Found in the map step (#131): the map boxes (legend, transparency slider) were placed against the page and hidden under the sidebar, because `.tool-maps` was not `position: relative`. Fixed in the BRL pull request; the legend and slider now show |
| 2026-12-18 | Note | BRL checked with the baseline polygon and inputs (checklist G) against the test WPS: the request is the same as the old app's, step 3 looks like `results/brl/step-3.png`, the map value "verschil grondwaterstand laag 1" is 0.60 (the baseline), 64 result layers; saving, importing the current and the old file, and reset work; no console errors |
| 2026-12-18 | Question | BRL: should the layer choice (Laag) and the checkbox change the request? Now they do nothing, as in the old app |
| 2026-12-18 | Question | BRL: should the swapped Waterpeil/Rivierbodem tooltips (and "meter" for Weerstand) be corrected? |
| 2026-12-18 | Decision | BRL: the layer choice (Laag) and the checkbox stay without effect on the request, and the swapped Waterpeil/Rivierbodem tooltips and "meter" for Weerstand stay as they are, as in the old app. Answers the two BRL questions above |
| 2026-12-18 | Decision | From Dig on, bugs of the old app are kept and only listed here as Questions. Fixes already in the stack (Abstraction, Drainage, BRL) stay |
| 2026-12-18 | Decision | Dig step 2 starts both fields again each time it opens (extent 1000, depth 10), as in the old app; BRL keeps its extent in the store |
| 2026-12-18 | Decision | Dig keeps the old behaviour of using only the first area and of not checking the depth field before Berekenen (the depth message still shows), per the rule of 2026-12-18 |
| 2026-12-18 | Deviation | A failed Dig calculation shows a message and stays on step 2, like the other tools; the old app kept the button spinning. Only this error handling is added |
| 2026-12-18 | Deviation | The request now sends the correct CRS key `name` in `crs.properties`; the old code had a typo (`nreturn ame`) that the server ignores |
| 2026-12-18 | Question | Dig: an empty or negative depth still lets Berekenen run (the old code never checked the depth field). Should it block? |
| 2026-12-18 | Question | Dig: only the first drawn area is calculated and the others are silently ignored (the old code says "for now only one"). Should the app say so or allow more? |
| 2026-12-18 | Note | Dig checked with the baseline polygon and inputs (checklist G) against the test WPS: the request has the same inputs as the old app's (area 1000, layer "1", depth 10), step 3 looks like `results/dig/step-3.png`, 64 result layers, tree Verschil/Referentie/Scenario/Basisdata; going back to step 2 clears the layers and resets the fields; no console errors. The map value depends on the clicked point (the baseline -1.65 has no recorded point; the centre of the area gave -2.47) |
| 2026-12-18 | Decision | Added Vitest unit tests (`npm run test:unit`) for the WPS services, GeoServer helpers and cell estimator added in #130, mocking `axios` and stubbing env vars; no live server is used. Added as a CI check in `check.yml` |
| 2026-12-21 | Decision | Text fields and selects default to `variant: 'underlined'` with `color: 'primary'` in `src/plugins/vuetify.js`, so forms look like the old app (plain underlined fields, blue label on focus) instead of the Vuetify 3/4 grey filled default. Set globally, so no form needs its own variant |
| 2026-12-22 | Decision | The waterways reference layer uses `basisdata:bnd_poly` instead of `vaarwegvakken:bnd_l2_d_ln`, following the change on `master` (299a251) that was made after this layer was moved |

| 2026-12-23 | Decision | Home page styling aligned with the old app: Vuetify 2 breakpoints, container widths, typography sizes, uppercase buttons and grey card text are set in src/styles/settings.scss and display.thresholds in src/plugins/vuetify.js. Vuetify 2 typography classes (	ext-h4, 	ext-body-1, ...) were renamed to the Vuetify 4 ones (	ext-headline-large, 	ext-body-large, ...). The hero uses -img with cover instead of -parallax, because the parallax enlarges the image |
| 2026-12-23 | Decision | Tool page styling aligned with the old app: shared Vuetify 2 parity rules (grey disabled buttons, alert spacing and icon size, primary links, list item and field letter spacing, tighter input details) are in src/styles/global.css; the sidebar resets heading and paragraph margins, has an end border and a primary stepper with the old spacing; the header title is 64px high and starts 16px from the left. Not compared: step 3 results (need WPS) and brl step 2 (needs waterway selection) |
