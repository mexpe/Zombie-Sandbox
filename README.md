# Zombie Sandbox — V0.1
Monochrome orthographic urban survey. No gameplay or agents.

## Development
Node 24; run `npm ci`, then `npm run dev`. `npm run build` checks TypeScript and builds dist. `npm run preview` serves the production build. GitHub Pages workflow uses a relative asset base; select GitHub Actions as the Pages source in repository settings.

## Architecture
`src/geography.ts` is the asynchronous geographic data boundary. It returns a GeoJSON-shaped FeatureCollection, Polygon or MultiPolygon with height properties. Coordinates are local metres, not longitude/latitude; real geographic data needs projection before rendering. The renderer triangulates concave outlines and holes with Three.js Shape/ExtrudeGeometry. Caps and facades are merged separately into two static meshes; the ground is a third mesh. Shadow passes add rendering work. A separate empty agents group reserves the future dynamic layer; no entity simulation is implemented.

The local dataset is the user-supplied `amsterdam-jordaan.geojson` (OpenStreetMap). See the V0.1.2 data notes below.

## Controls
Left drag or WASD: pan. Right drag: rotation and tilt. Wheel or +/−: smooth zoom. Q/E: rotation. R/F: tilt (0–60 degrees from vertical). Home or Reset: initial view. Top Down: vertical orthographic view. Panel adjusts camera, directional lighting/shadow strength and building brightness. FPS reports animation throughput, not a GPU benchmark.

## Limits
No backend, persistence, agents or gameplay. Entire district is loaded at once; no streaming or LOD. Geometry merge reduces draw calls but initially allocates per-building extrusions. Future thousands of agents require instancing and a simulation worker. Shadow strength adjusts directional versus ambient lighting rather than independent shadow opacity. WebGL and a pointer device are required.

## V0.1.1 — Camera correction
Yaw rotates around world Y; tilt is independent. An analytical right/up/back basis sets the quaternion without lookAt, including exactly vertical top-down. Horizontal screen right stays perpendicular to world Y, preventing lateral roll. Pan projects screen displacement onto the ground, compensating for tilt. Orthographic zoom is unchanged.

Validation: `npm run build` passes TypeScript and production build. `node --experimental-strip-types tests/orbit.test.mjs` verifies every degree of a full orbit at four tilts, exact top-down, continuous orientation and pan projections at 0/90/180/270/360 degrees. Browser interaction tests were not executed. The existing bundle-size warning remains. Dataset, materials and city geometry are unchanged.

## V0.1.2 — Jordaan local geography
The original user-uploaded OSM GeoJSON is retained unchanged (3,541,347 bytes). `scripts/import-geography.py` reads only that file; no geographic service is contacted. Install Python Shapely with `python3 -m pip install -r scripts/requirements.txt`, then run `python3 scripts/import-geography.py`. The output is `public/data/jordaan.json`, loaded as a static same-origin asset, including on GitHub Pages.

Coordinates are converted from WGS84 to local equirectangular metres centred at 52.3725 N, 4.8815 E, with X east and map Y south (world Z). Shapes are clipped to [-400,400] metres on each axis using Shapely, preserving concavities, holes and multipolygons. This local projection is approximate and appropriate to the small extent. Invalid input geometry is repaired before clipping. Road and water centre lines are buffered: tagged widths when available, otherwise 3 m for paths, 6 m for other roads and 18 m for water. These widths are visualization estimates, not surveyed dimensions. Bridges use supplied OSM tags and a raised surface layer, not invented geometry.

Output: 2,335 buildings, 432 road features, 104 water features, 50 bridge-tagged features; 2,802,005 bytes. Building height: 2,124 explicit height tags, 7 level-based estimates (3 m per level), 204 deterministic ID-hash estimates (9–15 m). Building Height Scale starts at 50%; 0% flattens buildings and 100% uses full imported heights. Flat surface layers and buildings remain aggregated. Initial orthographic framing fits the district diagonal; orbit math in `src/orbit.ts` remains unchanged.

Source: © OpenStreetMap contributors, https://www.openstreetmap.org/copyright. Database licensed under ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/. The processed dataset is a derived OSM database under the same licence. Source extraction date/tool were not supplied and are unknown; individual source tags (including BAG/3DBAG height provenance) remain in the original file. The importer records the source SHA-256 for reproducibility. No new retrieval date is claimed.

Validation: TypeScript/production build and numerical camera regression pass. Offline data checks verify bounds, feature counts, non-empty valid polygons and deterministic re-import. Browser interaction tests were not executed. Existing Vite >500 kB bundle warning remains. Rendering uses flat bridge overlays; terrain elevation and bridge engineering details are not modelled. No simulation or gameplay.
