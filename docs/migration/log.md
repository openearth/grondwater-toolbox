# Migration log

One line per decision, deviation or open problem. Newest at the bottom.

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
