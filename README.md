# Hinundayan Interactive Hazard & Evacuation WebGIS

A responsive Leaflet.js web map for the supplied point-based flood indicators, landslide indicators, potential evacuation-facility locations, proposed facilities, and one screening point in Hinundayan, Southern Leyte.

## Project files

```text
hinundayan_interactive_hazard_webgis/
├── index.html
├── style.css
├── script.js
├── README.md
└── data/
    ├── hinundayan_spatial_data.csv
    ├── hinundayan_hazards.geojson
    └── hinundayan_data.js
```

## Important interpretation and data-quality note

- The supplied flood and landslide records are **point indicators**. They are not hazard-zone polygons and do not establish the actual geographic extent of a flood or landslide hazard.
- The supplied risk classifications are reproduced from the submitted dataset. The landslide label `Low/Moderate` is normalized to `Moderate` for styling, while the original label is retained in the notes.
- School and multipurpose-building coordinates are treated as **potential facility candidates** or **proposed facilities**. They are not asserted to be officially designated, inspected, accessible, or safe evacuation centers. Lungsodaan Elementary School is flagged as previously assessed and requiring verification.
- The reference marker uses Hinundayan Central School coordinates because a verified Municipal Hall/CDRRMO coordinate was not supplied. It is explicitly not labelled as the command center.
- Verify all coordinates, hazard classes, facility status, capacity, accessibility, and safety with the MDRRMO/LGU and authoritative agency datasets before real-world use.

## Data loading (404-resistant)

The page loads `data/hinundayan_data.js` first. This script contains the complete GeoJSON dataset in a local JavaScript object, so the map does not need to fetch a separate GeoJSON file to display its points. The `.geojson` and `.csv` files are still included as portable data exports and the app retains a GeoJSON fetch fallback. Keep the `data/` folder alongside `index.html`.

See `DATA-QUALITY-REPORT.md` for feature counts, coordinate checks, and data limitations.

## Run locally

Do not open `index.html` directly with `file://`, because browsers commonly block `fetch()` for local files.

### Option A — Python local server

1. Install Python if it is not already installed.
2. Open a terminal in this project folder.
3. Run:

   ```bash
   python -m http.server 8000
   ```

4. Open `http://localhost:8000` in your browser.

### Option B — VS Code Live Server

Open the folder in VS Code, install the Live Server extension, right-click `index.html`, and select **Open with Live Server**.

## Deploy to GitHub Pages

1. Create a **public** GitHub repository, for example `hinundayan-hazard-webgis`.
2. Upload/push all project files and folders, preserving the `data/` folder structure.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish. Open the Pages URL shown in Settings → Pages.
7. Confirm that the map loads and the browser Network tab shows a successful request for `data/hinundayan_hazards.geojson`.

All project references use relative paths, so the same files work on GitHub Pages when the folder structure is preserved.

## Use in CodePen

CodePen does not automatically host this project's local `data/` folder. To avoid a 404, copy the contents of `data/hinundayan_data.js` into the CodePen JavaScript panel **before** the contents of `script.js`. Add Leaflet 1.9.4 CSS and JS in Pen Settings (or include the CDN links in the HTML). Paste `style.css` into the CSS panel and the body markup from `index.html` into the HTML panel. Do not add the `data/hinundayan_data.js` or `script.js` external script tags if you pasted their contents into the JS panel.

For GitHub Pages, upload the complete project with the `data/` folder intact. The embedded dataset is loaded from the local script and does not require a raw GitHub URL.

## Data format

The CSV and GeoJSON contain the same combined records. The GeoJSON is a FeatureCollection with Point geometries and coordinates in `[longitude, latitude]` order. `hinundayan_data.js` is the browser-loadable copy used by the page.

## Implemented course requirements

1. Semantic HTML5 structure (`header`, `main`, `aside`, `footer`) and CDN/style/script links.
2. CSS typography and disaster-response color hierarchy.
3. Responsive CSS Grid/Flexbox layout and explicit map dimensions/box sizing.
4. Leaflet map initialization and study-area view.
5. OpenStreetMap and Esri World Imagery raster basemaps with layer switcher.
6. JavaScript latitude/longitude variables and a plotted reference marker.
7. GeoJSON FeatureCollection, Point geometries, and structured properties.
8. Raw CSV and converted GeoJSON included.
9. External GeoJSON loaded dynamically with `fetch()` and rendered using `L.geoJSON()`.
10. Popups display name, barangay, feature type, risk, coordinates, status, and notes with fallbacks for missing values.
11. Conditional risk styling and distinct facility symbols.
12. Matching in-page legend, layer toggles, responsive interface, and data summary.
13. GitHub Pages deployment instructions and relative asset paths.
14. Bundled local data object to avoid the common GeoJSON 404/fetch issue.
15. Input validation, safe popup rendering, and synchronized CSV/GeoJSON exports.

## Troubleshooting

- **Map appears but points do not:** check that `data/hinundayan_hazards.geojson` exists at that exact path and that you are using a local web server or GitHub Pages.
- **404 for GeoJSON:** confirm that `data/` is at the repository root and filenames match exactly (GitHub Pages paths are case-sensitive).
- **Blank basemap:** check internet access and browser console/network errors; raster tiles require an internet connection.
- **CodePen CORS/fetch issue:** use the public raw GitHub GeoJSON URL and confirm the repository is public.
