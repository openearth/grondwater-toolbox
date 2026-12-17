# Grondwater Toolbox: project brief for the migration

Read by the `vue-modernize` skill before moving any code. General rules are in the skill; this page holds only what is specific to this app. Old app: `master`. New app: `vue3-rewrite`.

## What the app does
The Direct Online Grondwatereffect Tool (DOG Tool) calculates the 3D groundwater effect of measures such as pumping (abstraction), drainage, building pits (BRL) and digging. It is used by Rijkswaterstaat and its partners. Steps per tool: [`docs/workflow.md`](../workflow.md).

## What users do
See [`checklist.md`](checklist.md), with the fixed examples per tool.

## How the old app is built
- **One app, four tools.** The address `/tools/:config` picks the tool (`abstraction`, `drainage`, `brl`, `dig`). Each tool has an introduction and three steps (`/tools/:config/step-1` to `step-3`), shared by all tools. An unknown tool name goes to the first tool.
- **Tool settings are data, not code.** Each tool has a JSON file in `public/data/` (`abstraction.json`, `drainage.json`, `brl.json`, `dig.json`, plus `available-configs.json`), loaded at run time by `src/repo/configRepo.js`.
- **Per-tool parts:** a map (`components/tool-maps/`), a store module (`store/modules/<tool>/`) and step actions (`components/step-actions/`, only for abstraction and BRL).
- **Stores:** 8 Vuex modules: `app`, `data`, `mapbox`, `selections`, `abstraction`, `drainage`, `brl`, `dig`. The router resets several of them when a tool introduction opens.
- **Outside services:**
  - WPS (calculations and the soil profile): `VUE_APP_WPS` and `VUE_APP_WPS_TEST`. The calculations use the test address; see the open question in [`log.md`](log.md).
  - GeoServer (map layers, legends, feature info): `VUE_APP_GEOSERVER_BASE_URL`.
  - Mapbox (background map and place search): `VUE_APP_MAPBOX_TOKEN`.
- **Service calls are spread out:** in `lib/` (`wps/`, `get-*-data.js`, `geoserver-url.js`, `legend-url.js`, `get-feature-info.js`), in `repo/` and in store actions.
- **Outside `src/`:** nothing besides `public/data/` and `netlify.toml`.

## Special parts
- **Map drawing:** markers, polygons and lines with `@mapbox/mapbox-gl-draw`, with our own styles and a "static" mode (`lib/static-mode.js`) that disables the draw button.
- **Size limit:** a calculation is blocked above 25,000 estimated cells (`lib/calculation-estimate.js`, `MAX_ESTIMATED_CELLS`). The limit is final. Whether the BRL ranges are final: (?).
- **Soil profile:** `components/surface-profile/`, from WPS.
- **Charts:** one line chart with `vue-echarts`.
- **Export and loading:** results as a ZIP (`jszip`, `file-saver`); BRL can save and load a JSON file.
- **Terms dialog:** acceptance stored in the cookie `gtb_tac_accepted`.
- **Texts in markdown:** `content/legal.md`, used by the terms dialog and the "Bijsluiter" page.
- **Layer order:** the waterways reference layer sits above the results and below the drawn shapes; it is left out of exports and opacity controls.
- **Probably unused:** `lib/vue2mapbox/` (nothing imports it) and `@vue/composition-api` (in `package.json`, not imported) (?).

## Packages
| Package | Used for | Vue 3 version? | Proposal |
|---|---|---|---|
| `vue-mapbox`, `mapbox-gl` 1 | map | no | our map components with `@studiometa/vue-mapbox-gl` and `mapbox-gl` 3 (done for the empty map) |
| `@mapbox/mapbox-gl-draw` | drawing | not Vue-specific | keep; check it works with `mapbox-gl` 3 |
| `@mapbox/mapbox-gl-geocoder` | place search | not Vue-specific | keep; check with `mapbox-gl` 3  |
| `vue-echarts` 6, `echarts` 5 | chart | yes (newer versions) | keep, update |
| `@voorhoede/deltares-vuetify-theme` | theme | no | replaced by our theme (done) |
| `@mdi/js` | icons | yes | replace with `@mdi/font` icon names |
| `axios` | requests | yes | keep, update to `axios` 1; used only in `services/` (done) |
| `jszip`, `jszip-utils`, `file-saver` | export | not Vue-specific | keep `jszip` and `file-saver`; `jszip-utils` probably not needed (?) |
| `@turf/bbox`, `@turf/helpers` | map maths | not Vue-specific | keep, update (`@turf/bbox` 7 done) |
| `query-string` | GeoServer addresses | not Vue-specific | replace with the browser's `URLSearchParams` (done) |
| `uuid` | ids for drawn shapes | not Vue-specific | replace with `crypto.randomUUID()` |
| `html-loader`, `markdown-loader` | markdown texts | no (webpack) | `?raw` import plus `marked` |
| `@vue/composition-api`, `core-js` | old helpers | not needed | drop |

## Project choices
| Topic | Choice | Why |
|---|---|---|
| Map library | Mapbox | Already in use; drawing and search depend on it |
| Language | JavaScript | Stack default; no TypeScript in the old app |
| Requests | `axios` 1, used only in `services/` | All our other apps use `axios`, including the Vue 3 ones (LARE Viewer, Shoreline Monitor); it treats failed requests as errors by itself |
| Markdown package | `marked` | The old `markdown-loader` uses `marked`, so the HTML stays the same |
| Tool settings | `src/config/tools/<tool>.json`, built into the app instead of downloaded from `public/data/` | Nobody edits them on the server without a new build; no extra request or loading state |
| WPS XML | one builder (`services/wps-template.js`, the old `lib/wps-template`); the old `lib/wps` calls (Dig, BRL waterways) send the same inputs through it | One place for the XML; the request content is the same |
| Order of moving | shared calculations and tool settings (#118), shared screens and map (#119), then Abstraction, Drainage, BRL, Dig (#120–#123) | Shared parts first, as the skill says; Abstraction is the first tool in the old app |
