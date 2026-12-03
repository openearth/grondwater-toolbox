# Grondwater Toolbox — User Workflow (behind the clicks)

This document explains the end-to-end workflow of the Grondwater Toolbox: what the
user does, and what happens behind every click across the frontend, the WPS
backend, PostGIS, the LHM groundwater model, and GeoServer.

- **Frontend:** Vue 2 + Vuex + Vuetify + Mapbox GL (hosted on Netlify)
- **Backend:** PyWPS (OGC WPS 1.0.0) on Flask (OpenEarth server, `/opt/pywps`)
- **Model:** LHM 4.x (Dutch National Hydrological Model), MODFLOW via iMODFLOW, 7 layers, steady-state
- **Data:** PostGIS (`vaarwegvakken`), GeoServer (WMS/WCS + SLD styles)

---

## 1. High-level journey

```mermaid
flowchart LR
    A[Choose tool<br/>/tools/:config] --> B[Step 1<br/>Select]
    B --> C[Step 2<br/>Configure]
    C --> D[Step 3<br/>Result]
    D --> E[Export / Save]

    B -.draw polygon<br/>or place marker.-> B
    C -.click Berekenen.-> C
```

The four tools (`abstraction`, `brl`, `dig`, `drainage`) all share the same
3-step wizard: **Select → Configure → Result**.

---

## 2. One-page architecture view

```mermaid
flowchart TB
    subgraph USER["USER (browser)"]
        direction TB
        U1["1 Pick a tool"]
        U2["2 Draw polygon / place marker"]
        U3["3 Enter parameters"]
        U4["4 Click BEREKENEN"]
        U5["5 Explore & click map"]
        U6["6 Export / Save"]
    end

    subgraph FE["FRONTEND — Vue + Mapbox (Netlify)"]
        direction TB
        F1["Load /data/{tool}.json"]
        F2["Capture geometry"]
        F3["Validate form"]
        F4["Send WPS Execute + show 'even duren...'"]
        F5["Render layer tree · WMS tiles"]
    end

    subgraph BE["BACKEND — PyWPS (OpenEarth server)"]
        direction TB
        B1["brl_watercourses / modelprofile"]
        B2["brl_wps_{abstraction|digit|drainage|watersystem}"]
        B3["Reference run + Scenario run<br/>diff -> GeoTIFFs"]
    end

    subgraph DATA["DATA & COMPUTE"]
        direction TB
        D1[("PostGIS<br/>vaarwegvakken")]
        D2["LHM 4.x<br/>iMODFLOW · 7 layers"]
        D3["GeoServer<br/>WMS / WCS + styles"]
    end

    U1 --> F1
    U2 --> F2 --> B1
    B1 --> D1
    B1 --> D2
    U3 --> F3
    U4 --> F4 --> B2 --> B3 --> D2
    B3 --> D3
    B3 --> F5 --> U5
    U5 --> D3
    U6 --> D3
```

---

## 3. Sequence — behind the clicks

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend (Vue)
    participant WPS as PyWPS /wps
    participant DB as PostGIS
    participant M as LHM / iMODFLOW
    participant GS as GeoServer

    Note over U,GS: Load tool
    U->>FE: open /tools/:config
    FE->>FE: fetch /data/{tool}.json (steps, map)

    Note over U,GS: Step 1 — Select
    alt polygon tools (brl / dig / drainage)
        U->>FE: draw polygon
        FE->>WPS: Execute brl_watercourses (geojson_area)
        WPS->>DB: ST_Intersects on vaarwegvakken
        DB-->>WPS: waterway lines + extent
        WPS-->>FE: watersCollection + watersIdentifier
        FE->>FE: draw lines on map
    else abstraction tool
        U->>FE: place marker / click point
        FE->>WPS: Execute brl_wps_modelprofile (geojson_point)
        WPS->>M: read layer-model IDFs at point
        M-->>WPS: layer tops/bottoms
        WPS-->>FE: profile -> subsurface chart
    end

    Note over U,GS: Step 2 — Configure + click "Berekenen"
    U->>FE: enter params, click Berekenen
    FE->>WPS: Execute brl_wps_{abstraction|digit|drainage|watersystem}
    WPS->>M: build scenario package + run REFERENCE model
    WPS->>M: run SCENARIO model
    M-->>WPS: head + bdgflf IDFs (7 layers, both runs)
    WPS->>WPS: diff = scenario - reference -> GeoTIFFs
    WPS->>GS: publish coverage stores + SLD styles
    GS-->>WPS: WMS layer names
    WPS-->>FE: JSON layer tree (referentie/scenario/verschil)
    FE->>FE: navigate to Step 3, render layers

    Note over U,GS: Step 3 — Result
    FE->>GS: WMS GetMap (raster tiles)
    U->>FE: click a point on a layer
    FE->>GS: WMS GetFeatureInfo
    GS-->>FE: pixel value -> popup
    U->>FE: click "Lagen exporteren"
    FE->>GS: WCS GetCoverage (GeoTIFF per layer)
    FE->>U: layers.zip download
```

---

## 4. Click → reaction table

| # | User action (click) | Frontend reaction | Backend / service | Result the user sees |
|---|---|---|---|---|
| 1 | Open a tool URL | Loads `/data/{tool}.json`, builds 3-step sidebar + map | — | Intro + map centered on NL |
| 2a | **Draw a polygon** (brl/dig/drainage) | `draw.create` → `getFeature` | `brl_watercourses` → PostGIS `vaarwegvakken` | Waterway lines highlighted in the polygon |
| 2b | **Place a marker / click map** (abstraction) | `getCoordinates` → `getProfileData` | `brl_wps_modelprofile` → reads LHM layer model | Subsurface layer profile chart |
| 3 | Fill in parameters | Local form validation (max cells, min extent) | — | "Berekenen" enables when valid |
| 4 | **Click "Berekenen"** | `calculateResult`, shows loading | Matching `brl_wps_*` runs reference + scenario LHM, diffs, uploads to GeoServer | Auto-advance to Step 3 with result layers |
| 5 | Toggle layer visibility / opacity | Local state only | — | Layers show/hide on map |
| 6 | **Click a point on a result layer** | `getDepth` | GeoServer WMS `GetFeatureInfo` | Popup with the value at that spot |
| 7 | **Click "Lagen exporteren"** | `exportLayerData` | GeoServer WCS `GetCoverage` per layer | `layers.zip` of GeoTIFFs downloaded |
| 8 | **Import** / **Save** | Load/serialize project JSON (re-runs `brl_watercourses` on import) | PostGIS on import | Restored selections / downloaded project file |

---

## 5. What one "Berekenen" click really triggers

```mermaid
flowchart TD
    Click["Click Berekenen"] --> Prep["Reproject geometry<br/>WGS84 -> RD (EPSG:28992)<br/>+ compute model extent"]
    Prep --> Ref["Run REFERENCE model<br/>(unchanged LHM)"]
    Prep --> Edit["Edit iMOD package for scenario<br/>wel / drn / riv / bedlevel<br/>inside the geometry"]
    Edit --> Scen["Run SCENARIO model"]
    Ref --> Diff
    Scen --> Diff["Per layer 1-7:<br/>head_scen - head_ref<br/>flux_scen - flux_ref"]
    Diff --> Tif["Write GeoTIFFs<br/>ref / scen / dif (+ contours)"]
    Tif --> Pub["Publish to GeoServer<br/>with SLD styles"]
    Pub --> Json["Return layer tree JSON<br/>grondwaterstand / verticale stroming"]
    Json --> UI["Step 3: interactive maps<br/>(+ waterstat total for drainage)"]
```

> **Key point:** a single "Berekenen" click launches **two full national-model
> groundwater simulations** on the server (the current situation and the
> "what-if"), subtracts them, and turns the difference into the coloured maps —
> which is why that one click can take a while.

---

## 6. Worked example — the Drainage tool

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant WPS as PyWPS
    participant DB as PostGIS
    participant M as LHM / iMODFLOW
    participant GS as GeoServer

    U->>FE: Draw polygon(s) where drainage is added
    FE->>WPS: brl_watercourses (polygon)
    WPS->>DB: intersect vaarwegvakken
    DB-->>FE: waterway lines shown

    U->>FE: Set drn_bodh (depth), drn_res (resistance),<br/>layer, resolution, buffer
    U->>FE: Click "Berekenen"
    FE->>WPS: brl_wps_drainage (FeatureCollection)

    WPS->>M: Run REFERENCE (current LHM)
    WPS->>M: Add drain package in polygons -> Run SCENARIO
    M-->>WPS: head + flux IDFs (7 layers x2 runs)
    WPS->>WPS: scenario - reference per layer
    WPS->>WPS: sum head diffs -> waterstat (m3 total)
    WPS->>GS: publish GeoTIFFs + styles
    WPS-->>FE: { layers[], waterstat }

    FE->>GS: WMS tiles (7 difference maps)
    U->>FE: Click map -> GetFeatureInfo -> value
    U->>FE: "Lagen exporteren" -> WCS -> layers.zip
    Note over U,FE: Also shows "Totaal drainage<br/>veranderingen: {waterstat}"
```

---

## 7. Endpoint reference (frontend identifier → backend process)

| WPS identifier | Backend file | Input | Runs model? | Output |
|---|---|---|---|---|
| `brl_watercourses` | `brl_watercourses.py` | `geojson_area` polygon | No (PostGIS) | Waterway lines + extent + `watersIdentifier` |
| `brl_wps_modelprofile` | `brl_modelprofile.py` | `geojson_point` | No (reads IDFs) | Sorted layer tops/bottoms (profile chart) |
| `brl_wps_abstraction` | `brl_abstraction.py` | point + layer, area, abstraction, outres | Yes | Head + flux difference maps (7 layers) |
| `brl_wps_digit` | `brl_digit.py` | polygon + area, layer, depth | Yes | Head + flux difference maps (7 layers) |
| `brl_wps_drainage` | `brl_drainage.py` | polygons + layer, drn_res, drn_bodh, outres, buffer | Yes | Difference maps + `waterstat` total |
| `brl_wps_watersystem` | `brl_watersystem.py` | polygons + per-system stage/resis/rbot diffs | Yes | Difference maps (7 layers) |

> Note: `brl_gwmodel` (legacy watersystem variant) and `ultimate_question`
> (demo) also exist in the backend but are not used by the current frontend.
