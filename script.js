/* Hinundayan DRRM WebGIS
 * Uses the bundled local GeoJSON object first (no data fetch/404 required).
 * Falls back to the GeoJSON file for deployments where the data script is omitted.
 */
const MAP_CENTER = [10.35, 125.245];
const INITIAL_ZOOM = 13;
const referenceLatitude = 10.349708;
const referenceLongitude = 125.250793;
const GEOJSON_URL_CANDIDATES = [
  new URL("./data/hinundayan_hazards.geojson", document.baseURI).href,
  new URL("../data/hinundayan_hazards.geojson", document.baseURI).href
];

const map = L.map("map", { zoomControl: true }).setView(MAP_CENTER, INITIAL_ZOOM);
const streetBasemap = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});
const imageryBasemap = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 19, attribution: "Tiles &copy; Esri and its partners" }
);
streetBasemap.addTo(map);

const floodLayer = L.layerGroup();
const landslideLayer = L.layerGroup();
const facilityLayer = L.layerGroup();
const proposedLayer = L.layerGroup();
const screeningLayer = L.layerGroup();
const referenceLayer = L.layerGroup();

L.marker([referenceLatitude, referenceLongitude], { title: "Map reference point" })
  .bindPopup("<h3 class='popup-title'>Map reference point</h3><div class='popup-row'>Hinundayan Central School coordinates</div><div class='popup-row'>Reference marker only; not a verified Municipal Hall or command-center location.</div>")
  .addTo(referenceLayer);

L.control.layers(
  { "OpenStreetMap — Streets": streetBasemap, "Esri — World Imagery": imageryBasemap },
  {
    "Flood indicators": floodLayer,
    "Landslide indicators": landslideLayer,
    "Potential evacuation facilities": facilityLayer,
    "Proposed facilities": proposedLayer,
    "Screening point": screeningLayer,
    "Map reference point": referenceLayer
  },
  { collapsed: false }
).addTo(map);
referenceLayer.addTo(map);

function safeText(value, fallback = "Not provided") {
  return value === undefined || value === null || String(value).trim() === "" ? fallback : String(value);
}
function escapeHtml(value) {
  return safeText(value).replace(/[&<>"']/g, ch => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[ch]));
}
function riskColor(properties) {
  const type = safeText(properties.feature_type, "");
  const risk = safeText(properties.risk_level, "").toLowerCase();
  if (type === "Potential Evacuation Facility") return "#1677B8";
  if (type === "Proposed Facility") return "#7952A3";
  if (type === "Screening Point") return "#929DA5";
  if (risk === "high") return type === "Landslide" ? "#9b2226" : "#D62828";
  if (risk === "moderate" || risk === "low/moderate") return "#F4A261";
  if (risk === "low") return "#2A9D62";
  return "#929DA5";
}
function popupHtml(properties, latlng) {
  const p = properties || {};
  const name = escapeHtml(p.name);
  const type = escapeHtml(p.feature_type);
  const risk = escapeHtml(p.risk_level);
  const barangay = escapeHtml(p.barangay);
  const notes = escapeHtml(p.capacity_or_notes || p.remarks);
  const status = escapeHtml(p.status);
  const color = riskColor(p);
  return `<h3 class="popup-title">${name}</h3>
    <div class="popup-row"><span class="popup-label">Barangay:</span> ${barangay}</div>
    <div class="popup-row"><span class="popup-label">Feature type:</span> ${type}</div>
    <div class="popup-row"><span class="popup-label">Risk / verification:</span><span class="risk-pill" style="background:${color}">${risk}</span></div>
    <div class="popup-row"><span class="popup-label">Coordinates:</span> ${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)} (lat, lon)</div>
    <div class="popup-row"><span class="popup-label">Status:</span> ${status}</div>
    <div class="popup-row"><span class="popup-label">Remarks / capacity:</span> ${notes}</div>`;
}
function markerForFeature(feature, latlng) {
  const p = feature.properties || {};
  const type = safeText(p.feature_type, "");
  const color = riskColor(p);
  if (type === "Potential Evacuation Facility" || type === "Proposed Facility") {
    return L.marker(latlng, {
      title: safeText(p.name),
      icon: L.divIcon({
        className: "custom-facility-marker",
        html: `<span style="display:block;width:14px;height:14px;background:${color};border:2px solid white;border-radius:3px;box-shadow:0 0 0 1px #34495e"></span>`,
        iconSize: [16, 16], iconAnchor: [8, 8]
      })
    });
  }
  return L.circleMarker(latlng, {
    radius: type === "Screening Point" ? 7 : 6,
    color: "#ffffff", weight: 1.5, fillColor: color, fillOpacity: 0.9
  });
}
function validateFeatureCollection(data) {
  if (!data || data.type !== "FeatureCollection" || !Array.isArray(data.features)) {
    throw new Error("The data is not a valid GeoJSON FeatureCollection.");
  }
  data.features.forEach((f, i) => {
    const c = f && f.geometry && f.geometry.coordinates;
    if (!f || f.type !== "Feature" || !f.properties || !f.geometry || f.geometry.type !== "Point" ||
        !Array.isArray(c) || c.length < 2 || !Number.isFinite(c[0]) || !Number.isFinite(c[1]) ||
        Math.abs(c[0]) > 180 || Math.abs(c[1]) > 90) {
      throw new Error(`Feature ${i + 1} has invalid Point geometry or coordinates. GeoJSON order must be [longitude, latitude].`);
    }
  });
  return data;
}
async function loadGeoJSON() {
  if (window.HINUNDAYAN_GEOJSON) {
    console.info("Loaded bundled Hinundayan dataset (no external data request needed).");
    return validateFeatureCollection(window.HINUNDAYAN_GEOJSON);
  }
  const errors = [];
  for (const url of GEOJSON_URL_CANDIDATES) {
    try {
      const response = await fetch(url);
      if (!response.ok) { errors.push(`${url} → HTTP ${response.status}`); continue; }
      const data = validateFeatureCollection(await response.json());
      console.info("GeoJSON successfully loaded from:", url);
      return data;
    } catch (error) { errors.push(`${url} → ${error.message}`); }
  }
  throw new Error("Bundled data script is missing and GeoJSON fallback failed. Checked: " + errors.join(" | "));
}
function updateSummary(features) {
  const countType = type => features.filter(f => f.properties.feature_type === type).length;
  document.getElementById("total-count").textContent = features.length;
  document.getElementById("flood-count").textContent = countType("Flood");
  document.getElementById("landslide-count").textContent = countType("Landslide");
  document.getElementById("facility-count").textContent = countType("Potential Evacuation Facility") + countType("Proposed Facility");
}
function layerForType(type) {
  if (type === "Flood") return floodLayer;
  if (type === "Landslide") return landslideLayer;
  if (type === "Potential Evacuation Facility") return facilityLayer;
  if (type === "Proposed Facility") return proposedLayer;
  return screeningLayer;
}
loadGeoJSON().then(data => {
  const allFeatures = L.geoJSON(data, {
    pointToLayer: markerForFeature,
    onEachFeature: (feature, layer) => layer.bindPopup(popupHtml(feature.properties, layer.getLatLng()))
  });
  data.features.forEach(feature => {
    const type = safeText(feature.properties.feature_type, "");
    const oneFeature = L.geoJSON(feature, {
      pointToLayer: markerForFeature,
      onEachFeature: (f, layer) => layer.bindPopup(popupHtml(f.properties, layer.getLatLng()))
    });
    layerForType(type).addLayer(oneFeature);
  });
  updateSummary(data.features);
  const bounds = allFeatures.getBounds();
  if (bounds.isValid()) map.fitBounds(bounds.pad(0.08));
  document.getElementById("load-status").textContent = `Loaded ${data.features.length} spatial features from the bundled dataset.`;
  document.getElementById("load-status").classList.add("success");
}).catch(error => {
  console.error("WebGIS data-loading error:", error);
  const status = document.getElementById("load-status");
  status.textContent = `Data could not be loaded: ${error.message}`;
  status.classList.add("error");
});
