# US Interventions Atlas (1798–2004)

An interactive geospatial web application that visualizes over two centuries of US military and covert interventions abroad. Originally built as a basic JavaScript randomizer exercise, this project was refactored into a data-driven historical atlas featuring interactive map navigation, multi-criteria filtering, and shareable deep links.

![US Interventions Atlas Preview]<img width="2541" height="1244" alt="image" src="https://github.com/user-attachments/assets/f4ba5a98-1f10-48c5-be6d-dbf57565c1a7" />


## Key Features

- **Interactive World Map:** Powered by Leaflet.js and Esri Dark Gray Canvas basemaps; dynamically flies to each intervention's coordinates and highlights active locations on the map.
- **Multi-Criteria Filtering:** Filter 179 historical records in real time by **Historical Era**, **Geographic Region**, **Intervention Type**, or **Keyword Search**.
- **Smart Navigation & Shortcuts:** Browse sequentially (`Prev` / `Next`), explore with a non-repeating randomizer, or navigate using keyboard shortcuts (`Space`, `←`, `→`).
- **Shareable Deep Links:** Syncs the currently selected event with URL query parameters (`?event=1954-guatemala`) so specific historical entries can be bookmarked or shared directly.
- **Decoupled Data Architecture:** Normalized historical records stored in a structured `data/interventions.json` dataset, cleanly separated from UI rendering and application state.

## Tech Stack

- **Frontend:** Semantic HTML5, CSS3 (Grid, Flexbox, Custom Properties), Vanilla JavaScript (ES6+)
- **Mapping & Tiles:** [Leaflet.js](https://leafletjs.com/) + Esri World Dark Gray Base
- **Data Layer:** Structured JSON (`data/interventions.json`)

## Running Locally

Because the application loads `data/interventions.json` via `fetch()`, serve the root directory with any local HTTP server:

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve .
