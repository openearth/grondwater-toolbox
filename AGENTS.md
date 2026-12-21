# Agent instructions

## Project overview

This is a Vue 3 single-page app using Vue Router, Pinia, Vuetify 4, Vite and Mapbox GL. It is being rebuilt from the old Vue 2 app (see Migration). The router serves a shared three-step workflow; the active tool is selected by `/tools/:config`. The home page, the tool layout (sidebar with the steps, map with drawing, pin and search) and the terms dialog are in place; the tool forms and calculations (abstraction, drainage, brl, dig) are not moved yet.

For the user's end-to-end workflow, see [docs/workflow.md](docs/workflow.md). [docs/architecture.md](docs/architecture.md) still describes the old app on `master`; it is rewritten as parts are moved.

## Setup and commands

Run commands from the repository root. The project uses npm and Node.js 26 (`.nvmrc`).

| Purpose | Command |
| --- | --- |
| Start the development server at `http://localhost:3000` | `npm run dev` |
| Build for production | `npm run build` |
| Lint the project | `npm run lint` |
| Lint one file | `npm run lint src/path/to/file.vue` |
| Apply ESLint autofixes | `npm run lint:fix` |

There is no test suite yet. Before starting the app, copy `.env.example` to `.env` and provide the required Mapbox token and service URLs; never commit `.env` or expose credentials.

## Architecture and change boundaries

- Folder layout: `src/pages` (one component per route), `src/components` (shared components, map wrappers in `src/components/map`), `src/stores` (Pinia setup stores), `src/services` (all calls to outside services), `src/utils` (pure helpers: no Vue, no store, no requests), `src/config` (static settings), `src/composables`, `src/plugins`, `src/router`.
- Tool definitions are configuration data, not code: each tool lists its steps, components and map, in `src/config/tools/<tool>.json`; `src/config/tools/index.js` lists the tools and resolves a name. Adding a tool or a configured name means updating the definition and the place that resolves the name together.
- Keep calculation logic in stores. Components focus on rendering and user interaction; stores hold state and asynchronous operation status and errors.
- Keep WPS and GeoServer request construction and response handling in `src/services`. Do not construct those requests directly in components or stores.
- Only the files in `src/components/map` import the map library.
- Use environment variables (`VITE_*`) for service URLs and configuration rather than hardcoding them.
- The shared waterways reference layer is above calculation/system layers and below drawing layers; it is not part of calculation exports or result opacity controls.

## Conventions

- Use Vue 3 single-file components with `<script setup>` and the Composition API.
- Pinia stores are setup stores (`defineStore('name', () => { ... })`). Vue, Vue Router and Pinia functions, store composables and components in `src/components` are auto-imported; the generated `auto-imports.d.ts`, `components.d.ts` and `.eslintrc-auto-import.json` are committed.
- Use the `@` alias for imports from `src`.
- Follow `eslint.config.js` (`eslint-config-vuetify`): no semicolons, single quotes, two-space indentation. `npm run lint` must pass.
- Avoid direct DOM manipulation outside Vue templates and lifecycle methods.

## Validation and documentation

Run `npm run lint` and `npm run build` for code changes. There is no configured test suite yet.

Update the architecture or workflow docs when a change materially changes the behavior they describe. Keep detailed explanations in the docs and the instructions here concise and actionable.

## Migration

This app is being rebuilt with Vue 3, Vuetify 4, Pinia and Vite on the `vue3-rewrite` branch (#110). `master` stays the live old app until the switch (#125).

- Checklist of what the app must do: `docs/migration/checklist.md`
- What this app is, its special parts and its own choices (read before moving code): `docs/migration/brief.md`
- Saved results of the old app (baseline): `docs/migration/results/`
- Decisions, deviations and open problems: `docs/migration/log.md`
- Stack choices: #100
