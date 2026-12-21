# Checklist: what Grondwater Toolbox must do

**Status:**  

Use this list on the **old app** to record how it behaves today, and again on the **new app** to confirm it does the same. Tick a box only when it works. Write down anything that differs.

- Texts in "quotes" are the exact Dutch texts the app shows today.
- `(?)` marks things I could not confirm from the code and that someone must check in the running app.
- Estimated time to follow: about 15 minutes without the calculations; each calculation can take a while.

---

## A. Every tool

### Home page (`/`)
- [ ] The page opens and shows the title "Direct Online Grondwatereffect Tool (DOG Tool) - 3D grondwater effectberekening van ingrepen"
- [ ] Four tool tiles are shown at the top: Abstraction, Drainage, BRL, Dig. Each one opens the introduction of that tool
- [ ] The list "Beschikbare tools" shows the same four tools with a "Bekijken" button that opens the tool
- [ ] The Deltares and Rijkswaterstaat logos are visible at the bottom, plus the footer with the current year
- [ ] The link to the Deltares helpdesk opens an email

### First visit to a tool
- [ ] A terms dialog "Grondwater Toolbox" appears with the logos and the legal text
- [ ] "Accepteren" is disabled until the checkbox "Ik ga akkoord met de voorwaarden zoals hierboven beschreven" is ticked
- [ ] After accepting, the dialog is gone, and it does **not** come back after reloading the page
- [ ] Opening a tool address that does not exist (`/tools/xyz`) goes to the first tool; any other unknown address goes to the home page

### Page layout of a tool
- [ ] Left: a side panel with the progress bar (three steps) and the current step. Right: the map
- [ ] Top bar shows the title (clicking it goes to the home page)
- [ ] Three-dots menu: "Bijsluiter" (legal text) and "Over" (about page with the logos) both open and can be left again
- [ ] The tool introduction ("Introductie") shows the tool text and a "Volgende" button
- [ ] Steps cannot be skipped: "Volgende" is disabled until the current step is complete
- [ ] "Vorige" goes back one step; going back to the introduction clears the earlier work

### Map (all tools)
- [ ] Map opens on the Netherlands: centre longitude 5.2913, latitude 52.1326, zoom 6.5, background "Mapbox Streets" (`streets-v11`)
- [ ] Search box (top right) finds a place and moves the map there
- [ ] Zoom buttons work (bottom right)
- [ ] The waterways reference layer is visible and stays above the result layers and below the drawn shapes
- [ ] After a calculation, a legend (bottom left) and a slider "Transparantie: …%" are shown; the slider changes the transparency of the result layers
- [ ] Clicking a result on the map shows the value at that point in a popup. If there is nothing to show, the message "No layers available for feature info." appears
- [ ] Error messages show briefly at the bottom of the screen

### Reset
- [ ] The refresh icon ("Resetten") asks "Weet u zeker dat u opnieuw wilt beginnen?"
- [ ] Confirming clears the selection and results, moves the map back to the same start view (5.2913, 52.1326, zoom 6.5) and returns to the introduction. Cancelling changes nothing

---

## B. Results step (step 3, all tools)

- [ ] The page "Resultaat" shows a folder tree with the result layers (seven layers showing the groundwater level difference before and after the measure)
- [ ] The eye icon next to a layer shows or hides that layer on the map
- [ ] "Lagen exporteren" downloads `layers.zip` containing one `.tiff` per layer
- [ ] "Vorige" goes back to the settings. Opening step 3 without results goes back to the introduction
- [ ] **Drainage only:** below the tree the line "Totaal drainage veranderingen: … (m3/dag)" shows the total

---

## C. Abstraction (Effect van een onttrekking op de grondwaterstand)

**Step 1 – Selecteren**
- [ ] A blue notice "Selecteer een punt op de kaart waar u uw berekeningen op wilt uitvoeren." is shown
- [ ] The map has only the pin tool ("Plaats een speld op de kaart"), no drawing tool
- [ ] Clicking the map places the pin; the panel shows "Geplaatste speld" with longitude/latitude (5 decimals) and a delete icon
- [ ] A chart with the soil layers ("Profiel ondergrond") appears for that location
- [ ] Deleting the pin removes the chart and the notice comes back
- [ ] "Volgende" is only possible when a pin is placed `(?)`

**Step 2 – Configureren**
- [ ] The pin and the soil chart are still shown. The pin can no longer be moved
- [ ] Field "Hoeveelheid onttrekking (m³/dag)", starts at 500
- [ ] Field "Grootte modelgebied (in m rondom locatie)", starts at 0. Messages: "Benodigd.", "Waarde mag niet 0 zijn.", "Een grootte van minimaal 500 meter is vereist."
- [ ] Choice "Horizontale rekenresolutie": 25m, 50m, 125m, 250m (starts at 250m)
- [ ] Choice "Onttrekking toepassen in laag": Laag 1 to Laag 7 (nothing chosen at the start, required)
- [ ] The estimate notice shows "Geschat aantal horizontale cellen: …" (maximum 25,000). It turns red when above the maximum and then asks to make the area smaller or the resolution larger
- [ ] "Berekenen" is disabled while a field is invalid, the estimate is missing or too high
- [ ] While calculating: spinner and "Let op! Dit kan even duren."
- [ ] After calculating: the map zooms to the pin and the app opens step 3 by itself
- [ ] Icons at the top: "Resetten" and "Selectie opslaan" (disabled without a pin). Saving downloads `project-export_<date>.json`

---

## D. Drainage (Effect van toevoegen drainage)

**Step 1 – Selecteren**
- [ ] A notice asks to draw a polygon until one exists `(?)`
- [ ] The polygon tool ("Teken een polygoon") draws one or more polygons
- [ ] Each polygon appears in a list as "Selectie #1", "Selectie #2", … with a spinner while loading
- [ ] The pencil renames a selection (confirm with the check mark or Enter). The bin deletes it
- [ ] The profile is shown for the position of the marker `(?)`

**Step 2 – Configuratie** (one card per polygon; the card highlights the polygon when hovering)
- [ ] "Grootte modelgebied (in m rondom de getekende polygoon)", starts at 1000, minimum 500
- [ ] "Geef drainage weerstand aan (in dagen)", starts at 10, minimum 1 ("Een minimum van 1 dag is vereist.")
- [ ] "Geef drainage bodemhoogte aan (in m-NAP)", starts at 2.5
- [ ] "Horizontale rekenresolutie (meter)": 25, 50, 125, 250 (starts at 250)
- [ ] "Drainage toepassen in laag": Laag 1 to Laag 7 (required)
- [ ] Estimate notice and "Berekenen" behave as in Abstraction
- [ ] After calculating, step 3 opens and shows the drainage total (see B)
- [ ] After the results, a notice "Klik op een punt op de kaart om de waarde te zien." is shown

No save, load or reset icons at the top for this tool.

---

## E. BRL (Effecten op grondwater van maatregelen in het watersysteem)

**Step 1 – Selecteren**
- [ ] Notice: "Maak een polygoon over een of meerdere waterwegen op de kaart waar u uw berekeningen op wilt uitvoeren."
- [ ] Polygons over waterways can be drawn and named, renamed and deleted as in Drainage
- [ ] The box "Watersystemen" on the map (Hoofd, Primair, Secundair, Tertiair): the eye of each shows or hides that water system layer on the map
- [ ] Top bar: "Selectie importeren" (open a saved `.json` file), "Resetten" and "Selectie opslaan" (disabled without a selection)
- [ ] Importing a saved file restores the polygons, zooms to them and returns to the introduction

**Step 2 – Configureren**
- [ ] "Grootte modelgebied (in m rondom de getekende polygoon)", starts at 1000, minimum 500
- [ ] For each polygon a table with the four water systems (Hoofd, Primair, Secundair, Tertiair). Per row: a checkbox for placement, the "Maatregel", the "Verschil" and the "Laag"
- [ ] "Maatregel" can be: "Rivierbodem (unit m)", "Weerstand (unit d)", "Waterpeil (unit m)". A tooltip explains each one
- [ ] "Laag" can be 1 or 2
- [ ] Only "Hoofd" is ticked at the start. The difference starts at 1
- [ ] The difference must stay within the allowed range, otherwise "Waarde moet tussen … en … meter vallen." The ranges are:

| Water system | Waterpeil / Rivierbodem (m) | Weerstand (d) |
|---|---|---|
| Hoofd | -5 to 5 | -100 to 100 |
| Primair | -1 to 1 | -10 to 10 |
| Secundair | -1 to 1 | -1 to 1 |
| Tertiair | -0.5 to 0.5 | -1 to 1 |

- [ ] Rows that are not ticked appear greyed out
- [ ] Estimate notice and "Berekenen" behave as in Abstraction. After calculating, step 3 opens
- [ ] Notice after the results: "Klik op een punt op de kaart om de waarde te zien."

---

## F. Dig (Effecten van waterbodem ontgraving op de grondwaterstand)

**Step 1 – Selecteren**
- [ ] Polygons can be drawn, named, renamed and deleted as in Drainage

**Step 2 – Configuratie**
- [ ] "Grootte modelgebied (in m rondom de getekende polygoon)", starts at 1000, minimum 500
- [ ] "Geef een weg te graven diepte aan (m)", starts at 10, minimum 0
- [ ] Only the **first** polygon is used for the calculation (noted in the code as "for now only one")
- [ ] Estimate notice and "Berekenen" behave as in Abstraction. After calculating, step 3 opens
- [ ] Notice after the results: "Klik op een punt op de kaart om de waarde te zien."

No save, load or reset icons at the top for this tool.

---

## G. Fixed examples to save from the old app

One example per tool. Use the same inputs on the old and new app, then compare. Save a screenshot of step 3 and write down the values (the total and the value at one clicked point).

| Tool | Area (place) | Inputs | Saved result |
|---|---|---|---|
| Abstraction | [5.807905723316793,52.23024888290581] | amount 500, area 5000 m, resolution 250m, layer 1 (about 400 cells) | `results/abstraction/step-3.png` + -0.07 |
| Drainage | [[[4.833772422052164,52.0239802795879],[4.837152267042683,52.01847733413362],[4.839933597815275,52.01906232505971],[4.83641292595081,52.02465185256031],[4.833772422052164,52.0239802795879]]] | one polygon, area 1000 m, resistance 10 d, depth 2.5 m-NAP, 250m, layer 1 | `results/drainage/step-3.png` + total m3/dag_ |
| BRL | [[[5.3412300897439025,51.82509246207019],[5.374566839977803,51.78199024278376],[5.423662781233617,51.80898080364665],[5.393962767388729,51.84793865352995],[5.3412300897439025,51.82509246207019]]] | one polygon over a waterway, Hoofd ticked, stage +1 m, layer 1 | `results/brl/step-3.png` + 0.60 |
| Dig | [[[5.683034560125861,52.60889017988245],[5.677126622368775,52.6019137151801],[5.703274717254629,52.59852474563468],[5.705134623585764,52.60902305413933],[5.683034560125861,52.60889017988245]]] | one polygon, area 1000 m, depth 10 m | `results/dig/step-3.png` + -1.65 |

---

## H. Questions for the project owner

1. Is anything missing that users do (for example sharing a link, printing or other tools in the top bar)?
2. Which area and inputs should we used for the fixed examples? A small area keeps the calculation fast.
3. Are the allowed ranges for BRL and the limit of 25,000 cells final, or are they expected to change?
4. Should "Dig" keep using only the first polygon?
5. The home page, the legal text and the "Over" page: must the text stay exactly as it is? **Answer (2026-12-17): yes, exactly as it is.**
6. Which of the `(?)` items above work as described? (to be checked in the running app)
