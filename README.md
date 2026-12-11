# Grondwater Toolbox

[BRL](https://basisrivierbodemligging.netlify.com) makes it possible to simulate the effects of changing the depth of a river bed.

[![Netlify Status](https://api.netlify.com/api/v1/badges/1535c4c2-d3d3-496e-b404-38e41899efea/deploy-status)](https://app.netlify.com/sites/basisrivierbodemligging/deploys)

## Development

The projects stack is comprised of:
* [Vue 3](https://vuejs.org/) as application framework
* [Vue Router](https://router.vuejs.org/) for routing
* [Pinia](https://pinia.vuejs.org/) for state management
* [Vuetify 4](https://vuetifyjs.com/) for styling
* [Vite](https://vite.dev/) for development and building
* [Mapbox](https://www.mapbox.com/) as the map solution

### Getting started

* Clone the repository.
* Copy `.env.example` to `.env` and set the environment variables. Copy them from the [Netlify build configuration](https://app.netlify.com/sites/basisrivierbodemligging/settings/deploys#environment-variables) or ask your tech lead.
* Run app in development mode (`npm run dev`), see [scripts](#scripts).
* Changes on master trigger a new build and deploy to the [live environment](https://basisrivierbodemligging.netlify.com).

### Running locally

1. Install [Node.js](http://nodejs.org/) 26 (see `.nvmrc`; on Windows use [nvm-windows](https://github.com/coreybutler/nvm-windows): `nvm install 26` and `nvm use 26`).
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env` and fill in the values (Mapbox token, geoserver URLs, WPS URLs). Without a valid Mapbox token the map will not load. Restart the server after changing `.env`.
4. Start the dev server: `npm run dev`.
5. Open [`http://localhost:3000`](http://localhost:3000). Changes to the front end are reloaded automatically on save.

### Scripts

This project requires [Node.js](http://nodejs.org/) 26 and npm.

After installing dependencies using `npm install` the following scripts are available:

`npm run ...` | Description
---|---
`dev` | Serves app on [`http://localhost:3000`](http://localhost:3000) with hot reloading.
`build` | Builds app for production to `dist/`.
`preview` | Serves the production build locally.
`lint` | Checks the code style.
`lint:fix` | Checks the code style and fixes what it can.

### Migration

This app is being moved from Vue 2 to the stack above. What the app must do is in [`docs/migration/checklist.md`](docs/migration/checklist.md). The old app, including its configuration notes (tool definitions, the waterways reference layer, the 25,000-cell limit), is on the `master` branch.

## License

[GNU General Public License v3.0](license) (GNU GPLv3) © [Deltares](https://www.deltares.nl) and [De Voorhoede](https://www.voorhoede.nl)
