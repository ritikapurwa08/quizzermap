# Rajasthan Atlas — Static Audit Report

## Scope and decision baseline
- Scope: Rajasthan only.
- Primary district model: 41 districts.
- Visual direction: dark theme.
- No source code was modified during this audit; this is a review and design prototype only.

## Verified findings

### 1. Asset and data footprint
- Uploaded ZIP: approximately 63 MB.
- Extracted `public/data/rajasthan`: 286,737,004 bytes (about 273.5 MiB).
- Large files include `blocks.geojson` (~16.1 MB), two identical `divisions.geojson` copies (~9.1 MB each), multiple district boundary copies (~5.5 MB each), and many per-district village/panchayat GeoJSON files.
- Exact duplicates verified by SHA-256:
  - District boundaries: four identical 5,504,013-byte files (`districts.geojson`, `administrative/districts.geojson`, `administrative/districts-41.geojson`, `administrative/districts-high.geojson`).
  - Divisions: two identical 9,104,137-byte files.
  - Rivers, dams, forts and peaks each have duplicate copies in root and categorized folders.
- Recommendation: keep one canonical 41-district geometry source; generate any simplified version from it instead of storing byte-identical files. Remove obsolete datasets only after checking all code references.

### 2. District-model correctness
- The file `administrative/districts-41.geojson` contains 41 features.
- `administrative/districts-high.geojson` is byte-for-byte identical to the 41-district file, despite the UI offering it as the 33-district option.
- Therefore the 33-district selector currently points to the wrong dataset and cannot represent a true 33-district model.
- `administrative/divisions.geojson` contains 9 features, while some UI copy says 10 divisions. Align the copy with the verified dataset or verify the intended administrative source before changing it.
- Keep the 41-district model as the default, as requested; remove or disable the broken 33-district control unless a verified historical 33-district dataset is added later.

### 3. Initial loading and performance
- `src/app/page.tsx` renders a full-viewport map-first application, with the map mounted immediately.
- `src/features/map/MapContainer.tsx` fetches the district geometry, divisions, rivers, dams, peaks, forts, saints and livestock-centre datasets sequentially during map initialization, even though several layers are not necessary for the first view.
- `src/features/map/MapSearch.tsx` independently fetches district, river, dam, peak, fort, search-index and livestock data on mount, duplicating some downloads and JSON parsing.
- The initial layer state enables several non-district layers by default. Start with district boundaries only and load a layer when the user enables it.
- Recommended improvements: request deduplication/cache, one compact search index, simplified overview geometry, gzip/Brotli at hosting, and lazy loading of villages/panchayats/blocks only at suitable zoom levels or when explicitly enabled.

### 4. UI/UX and responsive behavior
- `src/app/page.tsx` is a full-screen map composition with floating layer manager, search, map controls, quiz, legend and feature panel.
- `src/app/globals.css` globally applies `overflow: hidden` and `user-select: none`; this can prevent expected page scrolling and text selection, and can hurt accessibility on non-map surfaces.
- The existing composition is map-centric rather than a structured learning experience. The new design direction separates Map, Learn, Quiz and Review while preserving the map as the central interaction.
- Desktop: persistent left navigation/layers, map canvas, contextual district detail panel.
- Mobile: full map canvas, compact search and map controls, bottom navigation, bottom-sheet details/quiz controls. Avoid narrow desktop-style sidebars on mobile.
- UI states represented in the SVG storyboard: overview, selected district, quiz question, mobile map, mobile selected-district sheet, color tokens and performance rules.

### 5. SEO and metadata
- `src/app/layout.tsx` defines only global title and description metadata.
- There are no dedicated study-topic routes in the current route tree beyond `/` and `/data-health`.
- The app's primary interface is client-side and map-focused; important study content should also exist as crawlable page content, not only map labels or transient client state.
- Recommended SEO work: meaningful route-per-topic pages (districts, divisions, rivers, forts, etc.), unique title/description/canonical per route, Open Graph metadata, sitemap, robots rules, accessible text equivalents for map content, and JSON-LD only where semantically appropriate. Do not add structured data merely for decoration.

### 6. Maintainability and build checks
- `package.json` uses Next.js 16 and defines `"lint": "next lint"`; verify this script against the installed Next version and switch to the supported ESLint CLI if necessary.
- `src/components/VideoStudio.tsx` is about 1,704 lines and appears separate from the current main route; `DistrictMap.tsx`, `Navbar.tsx`, `TopicModal.tsx`, `QuizHUD.tsx` and `DistrictDrawer.tsx` also appear to be legacy/alternate UI components. Confirm references and either reuse intentionally or remove dead code after tests.
- The app relies on remote Esri raster tiles and a remote glyph endpoint, so the map is not fully offline and requires network availability for the basemap/labels.
- No production build, browser interaction test, or mobile-device test was run in this static audit because the ZIP does not include `node_modules` and dependencies have not been installed in this environment.

## Proposed implementation order
1. Confirm the design storyboard and navigation hierarchy.
2. Correct the 41-district canonical dataset and disable the invalid 33-district switch.
3. Remove exact duplicate assets after reference audit; preserve source provenance.
4. Refactor map initialization to load only districts; load other layers on demand.
5. Consolidate search data and avoid duplicate fetch/parse work.
6. Implement the dark responsive UI system, keyboard/touch/accessibility states and mobile bottom sheets.
7. Add topic-specific SEO routes and metadata.
8. Run lint, typecheck, production build, automated interaction tests, and responsive checks at 320px, 375px, 430px, tablet, 1366px and wide desktop.
9. Compare network payload, time-to-interactive and map interaction performance before/after.

## Important constraint
The SVG is a static design storyboard based on the current 41-district geometry, not a running application and not a proof that the current UI states already work. Implementation should start after the visual direction is approved.
