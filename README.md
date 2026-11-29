# Zombie Sandbox — V0.1
Monochrome orthographic urban survey. No gameplay or agents.

## Development
Node 24; run `npm ci`, then `npm run dev`. `npm run build` checks TypeScript and builds dist. `npm run preview` serves the production build. GitHub Pages workflow uses a relative asset base; select GitHub Actions as the Pages source in repository settings.

## Architecture
`src/geography.ts` is the asynchronous geographic data boundary. It returns a GeoJSON-shaped FeatureCollection, Polygon or MultiPolygon with height properties. Coordinates are local metres, not longitude/latitude; real geographic data needs projection before rendering. The renderer triangulates concave outlines and holes with Three.js Shape/ExtrudeGeometry. Caps and facades are merged separately into two static meshes; the ground is a third mesh. Shadow passes add rendering work. A separate empty agents group reserves the future dynamic layer; no entity simulation is implemented.

The local dataset is original procedural geometry generated with seed 1477 (no external geographic source or third-party geographic licence). It contains 2304 notched footprints, offset blocks and dark road gaps. It is explicitly synthetic, not a surveyed European city. Block topology remains repetitive despite irregular offsets; a future real GIS dataset should improve street diversity. No photographic textures or architectural decoration.

## Controls
Left drag or WASD: pan. Right drag: rotation and tilt. Wheel or +/−: smooth zoom. Q/E: rotation. R/F: tilt (0–60 degrees from vertical). Home or Reset: initial view. Top Down: vertical orthographic view. Panel adjusts camera, directional lighting/shadow strength and building brightness. FPS reports animation throughput, not a GPU benchmark.

## Limits
No backend, persistence, agents or gameplay. Entire district is loaded at once; no streaming or LOD. Geometry merge reduces draw calls but initially allocates per-building extrusions. Future thousands of agents require instancing and a simulation worker. Shadow strength adjusts directional versus ambient lighting rather than independent shadow opacity. WebGL and a pointer device are required.

## V0.1.1 — Camera correction
Yaw rotates around world Y; tilt is independent. An analytical right/up/back basis sets the quaternion without lookAt, including exactly vertical top-down. Horizontal screen right stays perpendicular to world Y, preventing lateral roll. Pan projects screen displacement onto the ground, compensating for tilt. Orthographic zoom is unchanged.

Validation: `npm run build` passes TypeScript and production build. `node --experimental-strip-types tests/orbit.test.mjs` verifies every degree of a full orbit at four tilts, exact top-down, continuous orientation and pan projections at 0/90/180/270/360 degrees. Browser interaction tests were not executed. The existing bundle-size warning remains. Dataset, materials and city geometry are unchanged.

## V0.1.2 work status — blocked import
Base: main at 093d907 (includes V0.1.1 camera correction). Target: an approximately 800 × 800 m Jordaan extract centred at latitude 52.3725, longitude 4.8815.

The Overpass request to https://overpass-api.de/api/interpreter was blocked by the environment proxy with CONNECT HTTP 403, before reaching the data service. The enforced restricted policy does not include overpass-api.de. No OSM data was downloaded, no replacement geography was invented, and the running application remains V0.1.1. Building count and dataset size for the real extract are unavailable.

Enable overpass-api.de in the cloud environment Internet access settings, then resume the import and implementation. A network configuration draft proposes this domain; saving the draft alone does not apply it. The intended source is OpenStreetMap contributors, licensed under ODbL 1.0 (https://www.openstreetmap.org/copyright). This is documentation of intended provenance, not a claim that an extract is present.
