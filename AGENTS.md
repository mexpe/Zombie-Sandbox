# Permanent instructions
Use TypeScript, Three.js and Vite. Keep this a static GitHub Pages compatible app.
V0.2 supports static population points only: no movement, zombies, infection or gameplay.
Keep geography loading separate from rendering. Support Polygon holes and MultiPolygon.
Preserve deterministic procedural data and document provenance. Merge static city geometry; future agents must use a separate rendering layer.
Validate with npm run build. Test camera interactions in a browser when available and report unexecuted checks.
Use the existing isolated checkout; do not create worktrees unless requested.

## Geographic data workflow
Never print or read entire geographic datasets into model context. Process them with reusable scripts and inspect only small samples and aggregate statistics.
Do not rewrite unrelated components. Keep static geometry aggregated and preserve the V0.1.1 camera.
Use genuine OpenStreetMap data for the Jordaan prototype; document source, extraction bounds, retrieval date and ODbL attribution. Never substitute fabricated data when access is blocked. No geographic network requests during gameplay.
