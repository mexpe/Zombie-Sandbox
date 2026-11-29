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

## V0.1.3 — Visual customization
Six editable neutral colors default to background #202020, ground #303030, water #181818, roads #505050, facades #555555 and roofs #757575. Building height starts at 20%; directional lighting is reduced for gentler shadows. Every slider displays its value. The scrollable settings panel can be collapsed; interface text uses higher neutral contrast.

Colors, shadow strength, building brightness and height scale persist in localStorage under `zombie-sandbox.visual.v1`. Camera position and navigation settings are not persisted. Reset Visual Settings restores graphic defaults without changing the camera. Invalid stored fields fall back to defaults; numeric fields are bounded. If browser storage is blocked or full, controls remain usable and a session-only notice appears on save.

Validation: `npm run build` (TypeScript and production), `node --experimental-strip-types tests/orbit.test.mjs`, and `node --experimental-strip-types tests/visual-settings.test.mjs` pass. Dataset, loader, importer and orbit module are unchanged from main. Browser visual/interaction checks were not executed; bundle-size warning remains. User-selected colors may reduce contrast.

## V0.2 — Static population
`src/population.ts` owns independent simulation-ready arrays: Uint32 IDs (stable slot IDs within a seeded generation), Float32 XYZ positions and Uint8 state codes. IDs are reused on regeneration; they do not identify persistent people between different seeds. State 0 is reserved for future extensions; no health, movement or contagion is implemented.

A 10 m uniform spatial grid indexes road, building and water polygons including holes/multipolygons. Deterministic seeded rejection sampling accepts positions on road polygons, rejects building interiors and permits water overlap only where a road has a bridge tag. Float32-rounded coordinates are validated before acceptance. Sampling is bounded at 500 attempts per requested agent; the UI reports actual versus requested counts if geography cannot satisfy the request. Positions are static and regeneration runs synchronously on demand, potentially briefly blocking the UI at large counts. No population allocations or position updates occur per frame.

`src/population-renderer.ts` owns one Points geometry/material, independent of static city meshes. Circular fragment masking, constant screen size (1–6 CSS pixels), ground/bridge elevation offsets and depth testing preserve building occlusion at any camera orientation. Large points near polygon edges can visually overlap adjacent surfaces although their centres are valid. Regeneration replaces the position buffer and recomputes bounds; Show Population hides only the agent layer.

The separate Population panel defaults to 5,000 agents, seed 1477, size 2 and color #A5E4BC. Count changes are applied by Regenerate Population; preset buttons directly regenerate 1,000 / 5,000 / 10,000 / 25,000 / 50,000 agents. Population preferences are session-only; existing graphic preferences retain their localStorage behavior. Existing FPS output remains.

Geographic limits: the processed road layer does not retain detailed highway/access restrictions, so “walkable” means available road surface, not verified pedestrian legality. Buffered widths are approximate. Bridges are validated by road bridge tags and water overlap, not engineering elevation or routing connectivity. There is no minimum spacing, density cap or collision simulation; points may overlap. Original/processed geographic data and offline importer are unchanged.

Validation: TypeScript and production build pass. `node --experimental-strip-types tests/population.test.mjs` checks all six counts (including zero), seed reproducibility, regeneration, IDs/states, every generated coordinate and synthetic building/water/bridge exclusions. Camera and visual-settings regression suites pass. No browser FPS/frame-time measurements or visual occlusion checks were executed; no performance numbers are claimed. For manual benchmarking, keep camera/window/DPR and visual settings fixed, use the five preset buttons, allow warm-up, and record FPS/frame times for each. Existing Vite bundle-size warning remains.

## V0.2.1 — Extended zoom
Orthographic zoom now ranges from 0.1 to 160 (previous maximum 4). At 1920×1080, zoom 80 shows approximately 14.4 m horizontally. The logarithmic slider covers the full range while displaying its numeric zoom value; reset retains district-wide framing. Wheel input supports pixel, line and page deltas and anchors the ground-plane point beneath the pointer throughout exponential zoom smoothing. Slider/keyboard zoom remains centred; explicit navigation, reset and viewport resize cancel cursor anchoring. Pan continues to use the current interpolated zoom, preserving close-up precision.

A dynamic horizontal ground scale uses 1/2/5 metric steps and the rendered zoom. It describes distances on the map plane rather than building rooftops; cursor anchoring likewise uses the ground plane, not rooftop picking. Orthographic near/far planes expand at wide zoom to avoid clipping tilted ground coverage. Orbit orientation and fixed agent pixel sizes are unchanged.

Validation: TypeScript/production build and zoom, orbit, population and visual-preference suites pass. `node --experimental-strip-types tests/zoom.test.mjs` verifies limits, logarithmic mapping, close-up framing, cursor stability over repeated interpolated frames at cardinal yaws and 0/38/60° tilt, projection/clipping, pan scale and metric scale. Browser interaction tests were not executed; existing bundle-size warning remains.
