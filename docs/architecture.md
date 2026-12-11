# Grondwater Toolbox — Component Architecture

> **Describes the old Vue 2 / Vuex app on `master`.** The file paths below do not exist on this branch. This document is rewritten as the parts are moved to the new app (#118–#123).

This document maps the frontend components, the Vuex stores, the `lib/` service
layer, and the external services — showing **which component calls which** and
**what data is fed between them**.

Legend:
- **View / Component** = Vue single-file component
- **Store** = Vuex module (`src/store/modules/*`)
- **Lib** = plain JS helper in `src/lib/*` (builds requests, parses responses)
- **External** = backend WPS, GeoServer, PostGIS, Mapbox

---

## 1. Component tree (UI composition)

```mermaid
flowchart TD
    main["main.js"] --> App["App.vue"]
    App -->|route = home| Home["layouts/home"]
    App -->|otherwise| Tool["layouts/tool"]

    Tool --> Sidebar["app-sidebar"]
    Tool --> AppBar["v-app-bar"]
    Tool --> ToolMaps["tool-maps"]
    Tool --> Welcome["welcome-dialog"]
    Tool --> Toast["toast-message"]

    Sidebar --> Progress["sidebar-progress"]
    Sidebar --> RouterView["router-view (the step view)"]
    AppBar --> StepActions["step-actions"]

    RouterView --> Intro["introduction"]
    RouterView --> S1["step-1"]
    RouterView --> S2["step-2"]
    RouterView --> S3["step-3"]

    S1 --> StepComp["step-components"]
    S2 --> StepComp
    S1 --> Footer["sidebar-footer"]
    S2 --> Footer

    StepComp -.dynamic from config.-> SelList["selection-list"]
    StepComp -.-> SelConf["selection-configuration"]
    StepComp -.-> PolyConf["polygon-selection-configuration"]
    StepComp -.-> PolyDrnConf["polygon-drainage-selection-configuration"]
    StepComp -.-> MarkConf["marker-configuration"]
    StepComp -.-> MarkPlaced["marker-placed"]
    StepComp -.-> MarkNotif["marker-notification"]
    StepComp -.-> Surface["surface-profile"]

    Surface --> Chart["app-chart -> line-chart"]
    SelConf --> ConfCard["configuration-card"]
    SelConf --> ConfForm["configuration-form"]
    PolyDrnConf --> DrnForm["drainage-configuration-form"]

    StepActions -.dynamic from config.-> Save["brl/abstraction save"]
    StepActions -.-> Load["brl load"]
    StepActions -.-> Reset["brl/abstraction reset"]
```

> `step-components` and `tool-maps` and `step-actions` are **dynamic dispatchers**:
> they read the active tool config (`/data/{tool}.json`) and render only the
> components listed for the current step.

---

## 2. Map component tree

```mermaid
flowchart TD
    ToolMaps["tool-maps"] -.dynamic from config.-> Map["{tool}-map<br/>(brl / abstraction / dig / drainage)"]

    Map --> SelectTool["map-select-tool"]
    Map --> Search["map-search"]
    Map --> Legend["map-legend"]
    Map --> Levels["map-levels (brl only)"]
    Map --> Opacity["map-raster-opacity-control"]
    Map --> Raster["raster-layer (xN)"]
    Map --> LayerInfo["map-layer-info"]
    Map --> Popup["map-popup"]

    SelectTool --> Draw["map-draw-control"]
    SelectTool --> Marker["map-marker-control"]
```

---

## 3. Vuex store map (state ownership)

```mermaid
flowchart LR
    subgraph Stores["Vuex modules"]
        app["app<br/><small>viewerConfig, name, steps, map,<br/>currentStep, lockedSteps, toast</small>"]
        data["data<br/><small>orchestrates config load + export</small>"]
        selections["selections<br/><small>drawn polygons + configuration</small>"]
        mapbox["mapbox<br/><small>features, wmsLayers, layersGrouped,<br/>activeMarker, activePopup, loading</small>"]
        abstraction["abstraction<br/><small>profile, chartData</small>"]
        brl["brl<br/><small>calculateResult</small>"]
        dig["dig<br/><small>calculateResult</small>"]
        drainage["drainage<br/><small>drainageConfigurations,<br/>drainageSum, calculateResult</small>"]
    end
```

The four tool stores (`abstraction`, `brl`, `dig`, `drainage`) all expose a
`calculateResult` action and all feed their results into the shared **`mapbox`**
store (via `setLayers`). The `mapbox` store is the single source of truth for what
is drawn on the map.

---

## 4. Data flow — loading a tool config

```mermaid
sequenceDiagram
    participant Router as router.js (beforeEach)
    participant appS as store: app
    participant dataS as store: data
    participant repo as repo/configRepo
    participant json as public/data/{tool}.json

    Router->>appS: setViewerConfig({ config })
    Router->>dataS: getAppData(route)
    dataS->>repo: getConfig(tool)
    repo->>json: axios GET /data/{tool}.json
    json-->>repo: { name, steps, map, introduction }
    repo-->>dataS: config object
    dataS->>appS: setViewerName / Steps / Map / Introduction
    Note over appS: step-components & tool-maps<br/>read these getters to render
```

---

## 5. Data flow — Step 1 selection (draw polygon / place marker)

```mermaid
sequenceDiagram
    participant Draw as map-draw-control
    participant selS as store: selections
    participant mapS as store: mapbox
    participant wps as lib/wps
    participant BE as WPS backend
    participant Marker as map-marker-control
    participant absS as store: abstraction
    participant prof as lib/get-profile-data

    rect rgb(232,240,254)
    Note over Draw,BE: Polygon tools (brl / dig / drainage)
    Draw->>selS: addSelection({ feature })
    Draw->>mapS: getFeature({ feature })
    mapS->>wps: wps(brl_watercourses, polygon)
    wps->>BE: Execute brl_watercourses
    BE-->>wps: watersCollection + watersIdentifier
    wps-->>mapS: addFeature (line layer)
    mapS-->>Draw: feature drawn on map
    end

    rect rgb(230,244,234)
    Note over Marker,prof: Abstraction tool
    Marker->>prof: getProfileData({ lng, lat })
    prof->>BE: Execute brl_wps_modelprofile
    BE-->>prof: layer tops/bottoms
    prof-->>absS: addProfile -> profile + chartData
    absS-->>Marker: surface-profile chart renders
    end
```

---

## 6. Data flow — Step 2 calculation ("Berekenen")

```mermaid
sequenceDiagram
    participant Conf as configuration component
    participant toolS as store: {tool}
    participant lib as lib/get-*-data or wps
    participant BE as WPS backend
    participant mapS as store: mapbox
    participant Map as {tool}-map + raster-layer

    Conf->>toolS: calculateResult(params)
    toolS->>mapS: setWmsLayersLoading(true)
    toolS->>lib: getAbstractionData / getDrainageData /<br/>getSystemData / wps(digit)
    lib->>BE: Execute brl_wps_{...}
    BE-->>lib: layer tree JSON (+ waterstat for drainage)
    lib-->>toolS: grouped layers
    toolS->>mapS: setLayers(layers)
    mapS->>mapS: parseLayersStructure + flatten -> wmsLayers
    toolS->>mapS: setWmsLayersLoading(false)
    mapS-->>Map: wmsLayers -> raster-layer renders WMS tiles
```

---

## 7. Data flow — Step 3 result (query + export)

```mermaid
sequenceDiagram
    participant Map as {tool}-map
    participant Info as map-layer-info
    participant fi as lib/get-feature-info
    participant GS as GeoServer
    participant S3 as step-3 view
    participant dataS as store: data
    participant exp as lib/export-layers-data

    Map->>Info: user clicks a point
    Info->>fi: getFeatureInfo(layer, lng, lat)
    fi->>GS: WMS GetFeatureInfo
    GS-->>fi: GRAY_INDEX value
    fi-->>Info: value -> map-popup

    S3->>dataS: exportLayerData()
    dataS->>exp: build WCS urls per wmsLayer
    exp->>GS: WCS GetCoverage (GeoTIFF)
    GS-->>exp: tiff bytes
    exp-->>S3: layers.zip download
```

---

## 8. The `lib/` service layer → external services

```mermaid
flowchart LR
    subgraph libs["lib/ (request builders + parsers)"]
        wps["wps/ (XML)"]
        wpst["wps-template/ (XML)"]
        gab["get-abstraction-data"]
        gdr["get-drainage-data"]
        gsy["get-system-data"]
        gpr["get-profile-data"]
        gfi["get-feature-info"]
        gsu["geoserver-url"]
        exl["export-layers-data"]
        legend["legend-url"]
    end

    subgraph ext["External services"]
        WPS["PyWPS /wps<br/>(LHM model)"]
        GS["GeoServer<br/>WMS / WCS"]
        MB["Mapbox<br/>tiles + geocoder"]
    end

    wps --> WPS
    wpst --> WPS
    gab --> WPS
    gdr --> WPS
    gsy --> WPS
    gpr --> WPS
    gfi --> GS
    exl --> GS
    legend --> GS
    gsu -. builds urls for .- GS
```

Env vars: `VUE_APP_WPS_TEST` / `VUE_APP_WPS` (WPS), `VUE_APP_GEOSERVER_BASE_URL`
(GeoServer OWS/WMS/WCS + base layers), `VUE_APP_MAPBOX_TOKEN` (Mapbox).

---

## 9. Consolidated: who calls whom, and what flows

```mermaid
flowchart TD
    Config["/data/{tool}.json"] -->|steps, map| appStore["store: app"]
    appStore -->|current step| stepComp["step-components"]
    appStore -->|map config| toolMaps["tool-maps"]

    drawCtrl["map-draw-control"] -->|feature| selStore["store: selections"]
    drawCtrl -->|feature| mapStore["store: mapbox"]
    mapStore -->|polygon| wpsLib["lib/wps"] -->|brl_watercourses| WPS["WPS backend"]
    WPS -->|water lines| mapStore

    markerCtrl["map-marker-control"] -->|point| profLib["lib/get-profile-data"] --> WPS
    WPS -->|layer profile| absStore["store: abstraction"] -->|chartData| surface["surface-profile"]

    confComp["configuration components"] -->|params| toolStores["store: brl/dig/drainage/abstraction"]
    toolStores -->|request| dataLibs["lib/get-*-data"] -->|brl_wps_*| WPS
    WPS -->|layer tree| toolStores -->|setLayers| mapStore
    mapStore -->|wmsLayers| rasterLayer["raster-layer"] -->|WMS tiles| GS["GeoServer"]

    layerInfo["map-layer-info"] -->|GetFeatureInfo| GS
    step3["step-3"] -->|exportLayerData| dataStore["store: data"] -->|WCS GetCoverage| GS
    GS -->|GeoTIFF zip| step3
```

---

## Summary of key relationships

- **Config-driven UI:** `app` store holds the loaded tool config; `step-components`,
  `tool-maps`, and `step-actions` dynamically render from it.
- **`mapbox` store is the hub:** all selections and all calculation results flow
  into it; every map layer/marker/popup is derived from its state.
- **Tool stores are thin:** each `{tool}/calculateResult` just calls a `lib/`
  helper (which builds the WPS request + parses the response) and pushes the
  result into `mapbox` via `setLayers`.
- **`lib/` isolates I/O:** components/stores never talk to WPS/GeoServer directly;
  they go through `lib/` request builders.
- **Results are WMS layers:** the backend returns a layer tree referencing
  GeoServer coverages; the frontend renders them as raster tiles and reads values
  via `GetFeatureInfo`, exports via `WCS GetCoverage`.
