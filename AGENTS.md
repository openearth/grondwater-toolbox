# Agent instructions

## Project overview

This is a Vue 2 single-page app using Vue Router, Vuex, Vuetify, and Mapbox GL. The router serves a shared three-step workflow; the active tool is selected by `/tools/:config`.

For detailed component, store, and service relationships, see [docs/architecture.md](docs/architecture.md). For the user's end-to-end workflow, see [docs/workflow.md](docs/workflow.md).

## Setup and commands

Run commands from the repository root. The project uses Yarn and recommends Node.js 12.11.0 (`.nvmrc`).

| Purpose | Command |
| --- | --- |
| Start the development server at `http://localhost:8080` | `yarn start` |
| Build for production | `yarn build` |
| Lint the project | `yarn lint` |
| Lint one file | `yarn lint src/path/to/file.vue` |
| Apply ESLint autofixes | `yarn format` |

There is no test script or test suite configured. Before starting the app, copy `.env.example` to `.env` and provide the required Mapbox token and service URLs; never commit `.env` or expose credentials. With Node 17+, the legacy webpack build may need `NODE_OPTIONS=--openssl-legacy-provider` in the same terminal.

## Architecture and change boundaries

- Tool definitions live in `public/data/<tool>.json`; `public/data/available-configs.json` is the allowlist for tool routes.
- The router loads definitions through `src/repo/configRepo.js` and `src/store/modules/data`. The `app` Vuex module holds the active name, steps, and map definition.
- Configured component, action, and map names are resolved through registries in `src/components/step-components.vue`, `src/components/step-actions/step-actions.vue`, and `src/components/tool-maps/tool-maps.vue`. When adding a tool or configured name, update the relevant allowlist, registry, and JSON definition together.
- Keep calculation logic in tool-specific Vuex modules. Components should focus on rendering and user interaction; use Vuex for state and asynchronous operation status/error handling.
- Keep WPS and GeoServer request construction and response handling in `src/lib`. Do not construct those requests directly in components or stores.
- Shared selections and map state belong in `src/store/modules/selections` and `src/store/modules/mapbox`. Calculation results flow through the shared mapbox state.
- When introducing a map layer, follow the existing raster-layer loading pattern where applicable. Use environment variables for service URLs and configuration rather than hardcoding them.
- The shared waterways reference layer is above calculation/system layers and below drawing layers; it is not part of calculation exports or result opacity controls.

## Conventions

- Use Vue 2 single-file components and the Options API.
- Vuex modules are namespaced. Use local actions/getters through `mapActions` and `mapGetters`; dispatch across modules with `{ root: true }`.
- Use the `@` alias for imports from `src`.
- Configured step components may be a component-name string or an object with `name` and `props`; preserve this shape when changing the config-driven renderer.
- Follow `.eslintrc.js`: single quotes and semicolons are errors; Vue script blocks use two-space indentation.
- Avoid direct DOM manipulation outside Vue templates and lifecycle methods.

## Validation and documentation

Run the relevant lint/build commands for code changes. There is no configured test suite.

Update the architecture or workflow docs when a change materially changes the behavior they describe. Keep detailed explanations in the docs and the instructions here concise and actionable.

## Migration

This app is being rebuilt with Vue 3, Vuetify 4, Pinia and Vite on the `vue3-rewrite` branch (#110). `master` stays the live old app until the switch (#125).

- Checklist of what the app must do: `docs/migration/checklist.md`
- Saved results of the old app (baseline): `docs/migration/results/`
- Decisions, deviations and open problems: `docs/migration/log.md`
- Stack choices: #100
