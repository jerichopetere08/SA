# GeoJSON 404 fix

The current project no longer depends on fetching the GeoJSON file for its initial map display. `index.html` loads `data/hinundayan_data.js` first; that file contains the complete dataset as `window.HINUNDAYAN_GEOJSON`. `script.js` uses this local object and only attempts a GeoJSON fetch if the bundled data script is missing.

## GitHub Pages

Upload the entire project folder, preserving `index.html`, `script.js`, `style.css`, and `data/`. Ensure `data/hinundayan_data.js` is present. The bundled data should load even if the separate `.geojson` request is unavailable.

## CodePen

Paste the full contents of `data/hinundayan_data.js` into the JS panel before `script.js`. This avoids the need for a public Raw URL or CORS/fetch configuration.

## Local testing

Run `python -m http.server 8000` from the project directory and open `http://localhost:8000`.
