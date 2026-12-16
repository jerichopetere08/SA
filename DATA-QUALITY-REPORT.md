# Data Quality and Validation Report

## Dataset inventory

- Total features: **46**
- Potential evacuation facility candidates: **15**
- Proposed facilities: **2**
- Flood indicators: **15**
- Landslide indicators: **13**
- Screening points: **1**

## Technical checks applied

- Confirmed GeoJSON FeatureCollection structure.
- Confirmed every mapped geometry is a Point with finite longitude/latitude values inside valid geographic ranges.
- Confirmed GeoJSON coordinate order is **[longitude, latitude]** and CSV stores separate latitude and longitude columns.
- Rebuilt the CSV directly from the GeoJSON so both files contain the same feature records and attributes.
- Added an explicit coordinate-order attribute to each feature and dataset-level CRS/interpretation metadata.
- Added a browser-loadable local data script so the map can load its records without a separate fetch request; the GeoJSON remains included as the exchange/download source.
- Escaped popup text before rendering to prevent data strings from being interpreted as HTML.

## Coordinate extent

- Longitude: **125.212369 to 125.265026**
- Latitude: **10.315595 to 10.387532**
- CRS: **WGS 84 / EPSG:4326** (declared for GeoJSON coordinates).

## Important interpretation limitations

- Repeated coordinates across different feature classes were retained. Some records intentionally or historically share the same coordinate; they are separate records and must not be silently deleted or merged. This overlap should be checked against the original field/GIS source data.
- Flood and landslide entries are point indicators, not hazard polygons. They do not depict inundation boundaries, landslide susceptibility zones, depth, or affected area.
- Facility entries are candidates or proposals, not verified/officially designated evacuation centers. No capacity or structural-safety rating is inferred.
- The supplied coordinates and labels were preserved; technical validation does **not** establish their positional accuracy or official status.
- Verify all locations, classifications, accessibility, capacity, and safety with Hinundayan LGU/MDRRMO and authoritative agency datasets before operational use.
