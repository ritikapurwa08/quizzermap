# Rajasthan Atlas — Detailed Product, UX, Data, Performance and SEO Audit

**Decision baseline:** Rajasthan only · 41-district model · dark theme · district names and map locations only.  
**Source inspected:** `quizzermap-main.zip` uploaded in this conversation.  
**Status:** static source/data inspection; no claim of a successful runtime test or production build.

## 1. Executive summary

The product should be a lightweight Rajasthan district-location learning tool, not a general Rajasthan GK encyclopedia. The core loop is: **search or see a district → identify its location → optionally hide labels and recall it → receive simple correct/wrong feedback → repeat missed districts**. Every unrelated content collection, map layer, quiz bank, and UI control should be removed from the default experience unless it directly supports this loop.

The archive is approximately 63 MB compressed. The extracted `public/data` tree was previously estimated at roughly 274 MB; a large part of it consists of granular panchayat/block files and repeated administrative geometries. These assets are not required to display 41 district boundaries. The most impactful optimization is therefore data-scope reduction and request reduction, not cosmetic CSS changes alone.

The source already uses Next.js App Router, React, TypeScript, Zustand and MapLibre GL. Keep the useful foundation if the runtime audit confirms it works; do not rewrite the entire stack without evidence. First remove excess features and duplicated data, then make the core map reliable and responsive.

## 2. Product scope — strict boundaries

### In scope
- One authoritative 41-district Rajasthan boundary dataset.
- District names, a stable ID/slug, and geometry/location only.
- Search by district name (English and Hindi only if both are already verified and needed).
- Select a district on the map; highlight it; show its name and a simple location context.
- Toggle labels on/off.
- Reset view and zoom controls.
- Optional location-recall quiz: find a named district, correct/wrong feedback, next question, missed-district retry.
- Dark theme, responsive desktop/tablet/mobile layouts, accessible keyboard/touch interactions.
- Essential SEO and performance metadata for a small set of useful pages.

### Out of scope for this phase
- India map and world map.
- District essays, history, economy, culture, temples, forts, saints, rivers, dams, peaks, livestock, census, and unrelated GK material.
- Panchayat, block, village, or other high-granularity administrative boundaries.
- Large question banks unrelated to locating districts.
- Video studio, audio systems, confetti effects, and heavyweight game mechanics unless they are proven necessary for location recall.
- Complex user accounts, analytics dashboards, or cloud sync unless separately requested.

**Product rule:** if a dataset or component does not help a learner answer “Which district is this, and where is it?”, it should not ship in the first Rajasthan-only version.

## 3. Archive and repository findings

### 3.1 Archive/data size
- Uploaded archive size observed: approximately **63 MB**.
- Extracted `public/data/rajasthan` was estimated in the earlier inspection at approximately **274 MB**; verify with a fresh `du -sh` during implementation because exact totals depend on included files.
- District boundary files observed in `public/data/rajasthan/administrative/`:
  - `districts-41.geojson` — 5,504,013 bytes.
  - `districts-high.geojson` — 5,504,013 bytes.
  - `districts.geojson` — 5,504,013 bytes.
- These three files have the same byte size; the earlier audit identified them as duplicate copies. Confirm hashes before deleting and choose one canonical source.
- `divisions.geojson` and `administrative/divisions.geojson` were both 9,104,137 bytes in the archive inventory and were identified as duplicate copies in the earlier inspection.
- `blocks.geojson` is 16,056,468 bytes.
- The `panchayats/` folder contains many district-level files, several megabytes each. These are outside the product scope and should be removed from the production public bundle if no retained feature requires them.

### 3.2 Important validation caveat
A filename is not proof of a dataset's administrative model. The earlier audit found a 41-feature count in a file presented by the UI as the 33-district model. Before any data is deleted or relabeled, validate:
1. Feature count.
2. Unique district IDs and names.
3. Geometry validity and non-empty geometry.
4. Whether the data represents the intended 41-district reference date.
5. Name consistency between map feature properties and search records.
6. Whether a duplicate is byte-identical (`sha256sum`) or only visually similar.

The current requirement is **41 districts only**, so the 33-district selector and its dataset path should be removed from the product unless the user later asks for historical practice.

## 4. Source-code findings

### 4.1 Current application composition
`src/app/page.tsx` is a client component and renders a full-viewport map with several overlay systems: `LayerManager`, `MapSearch`, `MapControls`, `QuizEngine`, `SaintsQuizModal`, `LivestockMapExplorer`, `MapLegend`, and `FeaturePanel`. This is more functionality than the current product needs.

Recommended target composition:
- `AtlasShell` — page structure and responsive breakpoints.
- `DistrictMap` — map canvas, 41 district polygons, labels, selection and viewport controls.
- `DistrictSearch` — search input and suggestion list.
- `MapToolbar` — labels toggle, zoom in/out, reset.
- `DistrictSheet` — compact selected district details.
- `RecallQuiz` — optional single-task location quiz.
- `MobileNavigation` — Explore and Quiz only, if the mobile design needs persistent navigation.

Remove the unrelated content modules from the active route and then delete dead code/data only after reference checks.

### 4.2 Existing map component
`src/components/DistrictMap.tsx` contains its own data fetch, pan/zoom, touch gestures, hover handling, selection styling and landmark logic. This is a large interaction surface to maintain. The source fetches `/data/rajasthan_41_map.json`; confirm this file exists in the archive and that it is the actual source of truth. The extracted file listing showed GeoJSON assets under `public/data/rajasthan/...`, so there may be multiple parallel data formats or paths.

Recommendations:
- Use MapLibre's built-in pan/zoom and camera APIs instead of reimplementing map gestures where possible.
- Do not update React state on every mouse move unless needed; throttle hover/mouse position updates or use map feature-state.
- Do not expose hover-only behavior as the only interaction; touch devices have no hover.
- Make the district polygon itself keyboard-accessible through an accompanying searchable list and focusable controls.
- Provide clear loading, empty and error/retry states when district data fails.
- Make selected state independent from hover state and avoid conflicting visual signals.
- Avoid showing landmarks by default; location-only scope does not need landmark markers.

### 4.3 State store
`src/stores/mapStore.ts` contains state for a broad set of modes and features: layer arrays, district model/resolution selectors, divisions, saints quiz, livestock explorer, filters, active topic, quiz state and multiple panels. For the reduced product, this store should become smaller and predictable.

Suggested state model:
- `selectedDistrictId: string | null`
- `searchQuery: string`
- `labelsVisible: boolean`
- `mapView: { center, zoom }` only if it must be shared outside the map component
- `activeMode: 'explore' | 'quiz'`
- `quiz: { status, targetDistrictId, answerState, missedDistrictIds, questionIndex }`
- `mobileSheetOpen: boolean`

Do not persist ephemeral hover state or full GeoJSON objects in global state. Store a stable ID and derive the feature from the canonical dataset.

### 4.4 Existing UI styling
`src/app/globals.css` already defines dark-oriented CSS variables and uses a near-black background, slate surfaces and amber primary color. The problem is not the absence of any dark colors; it is the lack of one coherent, simplified layout and consistent component behavior. Keep and formalize the useful palette, then define tokens for surfaces, borders, text hierarchy, focus rings, selected districts, correct/wrong feedback, spacing and radii.

The `body` and page use `overflow: hidden` and full-viewport positioning. That can be valid for a desktop map app but becomes fragile when panels, mobile sheets, keyboard focus, browser chrome and smaller viewport heights interact. Use explicit layout containers and allow internal panel scrolling; ensure the page itself does not clip essential controls at 360px width or short-height landscape viewports.

### 4.5 Metadata and SEO
`src/app/layout.tsx` defines a title and description and sets `lang="hi"`. That is a useful start, but a single title/description is not a full SEO implementation. Also confirm the app's actual language strategy: if the UI is bilingual, set page language appropriately and do not use Hindi-only metadata for pages whose primary content is English.

Implement only useful indexable pages, such as:
- `/` — Rajasthan district map and location learning.
- `/practice` — district-location quiz, if it has distinct useful content.
- Optional static district pages only if they contain genuinely useful, unique location information; do not generate 41 thin pages that merely repeat a name.

Technical SEO tasks:
- Next.js Metadata API: `metadataBase`, title template, per-route title/description, canonical URL and Open Graph/Twitter metadata where appropriate.
- `app/robots.ts` and `app/sitemap.ts` only after the final routes are known.
- Semantic headings and landmarks; map controls with accessible names; descriptive link text.
- Ensure the main map is not the only way to access district names: provide a text-based searchable/list alternative.
- Avoid indexing modal states, query-string permutations or empty quiz states.
- Add structured data only when a relevant schema genuinely describes visible page content; do not add generic schema for SEO decoration.
- Do not claim search ranking improvements without Search Console data and a deployed crawl.

## 5. Target information architecture

### Main navigation
1. **Explore** — map, district search, labels toggle, reset.
2. **Practice** — find-the-district quiz, immediate feedback, next question, missed-district review.

No other primary navigation items in phase one.

### Explore screen
- Header: compact wordmark/title, search, theme indicator (dark default), optional help icon.
- Left desktop rail: Explore / Practice, district list/search, label toggle. Keep width around 240–280 px and collapsible.
- Main map: most of the screen, dark background, readable district boundaries, restrained neutral fills, one clear selected accent.
- Selected district card: district name, “selected on map” status, and one action “Practice this district”. Do not show historical, economic, cultural or unrelated fact sections.
- Map toolbar: zoom in, zoom out, reset view, labels on/off. Buttons have tooltip and accessible label.

### Practice screen
- Prompt: “Find [district name] on the map”.
- Progress: question count and simple progress bar; no large dashboard.
- Map: target is not pre-highlighted; click/tap a district.
- Feedback: correct/wrong, brief, color plus icon/text (not color alone).
- Actions: Next; optionally Skip. At the end, show correct count and “Retry missed districts”.
- No timers by default. Time pressure is unnecessary for memorizing geography unless specifically requested.

### District search interaction
- Typeahead list with a maximum of a few visible suggestions and scrollable remainder.
- Arrow keys navigate, Enter selects, Escape closes, clear button empties query.
- Selecting a suggestion flies/zooms to that district, highlights it and opens the detail card.
- No-results state: “No district found” plus a clear action.
- Normalize case, whitespace and common diacritics; do not silently merge distinct district names.

## 6. Responsive design specification

### Desktop: 1280 px and wider
- Three-zone layout: collapsible left navigation, central map, optional right detail card.
- Map remains the primary visual area; avoid large overlapping floating cards.
- Sidebar can collapse but must not lose access to search or labels toggle.
- Detail card has a fixed maximum width and internal scrolling if necessary.

### Tablet: 768–1279 px
- Default to a collapsible left rail or top toolbar.
- Selected district detail card docks on the right only when enough map width remains; otherwise use a sheet.
- Avoid stacking three floating controls over the map at once.
- Support landscape and portrait; verify touch target sizes.

### Mobile: 320–767 px
- Top header plus search field.
- Map occupies the primary viewport with a compact floating map toolbar.
- Selected district information appears in a bottom sheet, not a permanent right drawer.
- Bottom navigation limited to Explore and Practice if it helps discoverability.
- Map taps select districts; one-finger map panning and pinch zoom must not accidentally submit a quiz answer.
- Ensure sheet can close, reopen and scroll; respect safe areas and mobile browser viewport height.
- Never require hover to discover a district name; use tap and accessible search.

### Required viewport tests
- 320×640, 360×800, 390×844, 430×932.
- 768×1024, 1024×768.
- 1280×800, 1440×900, 1920×1080.
- 844×390 and 915×412 landscape mobile/short-height scenarios.

## 7. Design system

Suggested starting tokens (validate visually during implementation):
- Canvas: `#080D16`
- Main surface: `#101A29`
- Raised surface: `#172235`
- Border: `#34445A`
- Primary accent: `#F59E0B`
- Primary text: `#F8FAFC`
- Secondary text: `#A9B8CB`
- Success: `#22C55E`
- Error: `#EF4444`
- Focus ring: high-contrast amber/white combination

Rules:
- Use amber for primary actions and selected district, not every border.
- District boundaries need enough contrast at default zoom without overpowering labels.
- Correct/wrong feedback must include text/icon, not only green/red fill.
- Keep typography to a small scale: page title, section heading, body, caption.
- Standardize spacing and radii; avoid arbitrary values in every component.
- Honor `prefers-reduced-motion`; no pulsing glow that continues indefinitely.
- Verify contrast for normal text, small labels, outlines and focus rings.

## 8. Data architecture and expected size reduction

### Canonical district data
Create one canonical file, for example `public/data/rajasthan/districts-41.min.geojson`, after validating source provenance and geometry. Keep only required properties such as:
- `id` or stable slug
- `name_en` (if English search is required)
- `name_hi` (if verified Hindi names are required)
- `geometry`

Avoid storing the same geometry under multiple aliases. Avoid including large properties that are not used by the UI.

### Geometry optimization
- Compare simplification tolerance at the intended map zooms; preserve district borders and topology.
- Use a GeoJSON simplification tool with topology preservation where possible.
- Consider TopoJSON if it meaningfully reduces shared-boundary duplication and the renderer supports it cleanly.
- Minify JSON; compress transfer with Brotli/gzip at the hosting layer.
- Test visual fidelity at state-wide view and district-level zoom; do not optimize solely for byte size.
- Keep a source checksum and a documented source/date for the canonical dataset.

### Loading strategy
- Initial route downloads only the 41-district geometry and minimal UI JavaScript.
- Do not fetch panchayat/block/village data.
- Remove the 33-district selector and unused data paths.
- Lazy-load the quiz module only when Practice is opened, if it has a meaningful bundle cost.
- Cache immutable public geometry with a long cache lifetime and versioned filenames when deployed.
- Add a loading skeleton and retry action; do not silently leave a blank map after fetch failure.

### How to measure success
Measure before and after:
- Total archive size and production output size.
- Number of first-load network requests.
- Compressed and uncompressed size of district geometry.
- Time to interactive map and first district selection on a mid-range mobile device.
- JS bundle size for initial route and quiz route.
- Memory and interaction smoothness while panning/zooming.

Do not promise a specific percentage reduction until the optimized geometry and production build are measured.

## 9. Accessibility and interaction inventory

Every visible control must have the following where relevant:
- Keyboard focus state and logical tab order.
- Accessible name and role.
- Enter/Space activation for buttons and selectable list items.
- Escape behavior for dropdowns, dialogs and sheets.
- Visible focus indicator.
- Disabled/loading state.
- Screen-reader announcement for quiz feedback and result count.
- Non-color cue for correct/wrong/selected states.

### Required states
1. Initial loading.
2. Map loaded, no district selected.
3. District hovered (desktop only enhancement).
4. District selected.
5. Search focused.
6. Search suggestions open.
7. Search no-results.
8. Labels visible / hidden.
9. Dropdown closed / open / option selected.
10. Quiz ready / answering / correct / wrong / next / completed.
11. Missed-district review.
12. Data error / retry.
13. Mobile detail sheet closed / peek / expanded.
14. Empty or malformed data safeguard.
15. Reduced-motion mode.

## 10. Performance audit checklist

### Immediate candidates
- Remove unrelated feature imports from `src/app/page.tsx` and verify tree-shaking; explicitly delete unused modules after confirming no imports remain.
- Delete duplicate GeoJSON files only after hash comparison and reference search.
- Remove blocks, panchayats and non-location thematic layers from production if no in-scope route uses them.
- Reduce state subscriptions and avoid re-rendering the full page on pointer movement.
- Use MapLibre feature-state or layer paint updates for hover/selection when appropriate.
- Avoid duplicate map engines: dependencies include both MapLibre GL and Leaflet/react-leaflet. Determine whether Leaflet is still used; remove unused mapping dependencies only after code search and build validation.
- Remove unnecessary animation/confetti dependencies if the reduced quiz no longer uses them.
- Avoid downloading font subsets or external assets not required by the interface.

### Must not do blindly
- Do not delete a file just because it is large; first find all references.
- Do not simplify the district boundaries so aggressively that small district shapes disappear.
- Do not split data into dozens of requests when one compressed 41-feature file is faster.
- Do not introduce a server or database for static district geometry unless the app needs dynamic updates.

## 11. SEO, sharing and content strategy

The app's SEO should describe the actual product: a map-based way to learn Rajasthan district names and locations. Do not add pages for unrelated topics merely to increase keyword count.

Minimum tasks:
- Clear title and description for the main map page.
- Canonical URL and `metadataBase` once the production domain is known.
- Open Graph preview image for sharing.
- `robots.txt` and sitemap only for final public routes.
- One meaningful H1; descriptive section headings.
- Searchable text district list so the map is not the only source of names.
- Semantic buttons, labels, and links; map controls must be accessible.
- Avoid duplicate pages, thin programmatic pages and crawlable state permutations.
- Add analytics only if explicitly wanted; if added, measure map selection and quiz completion with privacy-conscious events.

A client-rendered interactive map alone is not a complete search landing page. Add a small, crawlable explanation of the tool and a text list of district names, without turning it into an essay or GK content dump.

## 12. Testing and release gates

### Static checks
- `bun install --frozen-lockfile` or the project's supported locked install command.
- `bun run lint` after verifying the script matches the installed Next.js version; current `next lint` may need updating for the Next 16 toolchain.
- `bunx tsc --noEmit` or the repository's equivalent TypeScript command.
- `bun run build`.

### Functional checks
- 41 unique district IDs/names render.
- Search finds every district and no nonexistent one.
- Selecting a search result and selecting a polygon produce the same selected state.
- Labels toggle on/off correctly.
- Zoom/reset works and remains inside reasonable bounds.
- Quiz target is never pre-highlighted; correct/wrong answer feedback is accurate.
- Retry missed districts includes only missed items and terminates correctly.
- Data fetch error displays a retry state.
- Mobile touch gestures do not accidentally select while panning.
- No panel covers the only way to close itself.

### Visual checks
- Test all required viewport dimensions.
- Check 200% zoom, keyboard-only navigation, contrast and reduced motion.
- Check short landscape screens and virtual keyboard opening while search is focused.

### Release gate
Do not call the app “optimized” until build, functional checks, data counts and before/after bundle/network measurements have been recorded.

## 13. Implementation sequence

### Phase A — inventory and safety
1. Create a clean branch or backup.
2. Inventory imports and data references.
3. Hash duplicate data candidates.
4. Validate the authoritative 41-district file and names.
5. Capture baseline build and bundle/network measurements.

### Phase B — scope reduction
1. Remove India/world map paths and the 33-district model selector.
2. Remove unrelated content overlays from the active page.
3. Delete unused datasets only after reference checks.
4. Keep one canonical district data path.

### Phase C — core UX
1. Build the responsive dark shell.
2. Implement map selection, search, labels toggle and reset.
3. Add minimal district card.
4. Add a separate, optional recall quiz.
5. Implement mobile sheet and touch behavior.

### Phase D — quality
1. Add loading/error/empty states.
2. Add keyboard/accessibility behaviors.
3. Add metadata, canonical, robots and sitemap as appropriate.
4. Run tests and measure performance.
5. Inspect the production build at desktop/tablet/mobile sizes.

## 14. Deliverables created with this audit

- `rajasthan-atlas-full-responsive-storyboard.svg` — a long-form SVG wireframe containing the desktop explore state, selected-district card, dropdown state, quiz state, tablet layout, mobile explore/quiz/detail-sheet states, interaction-state inventory, design tokens and acceptance criteria. The map silhouette is schematic and must not be used as geographic data.
- `quizzermap-audit-report-detailed.md` — this detailed audit.
- `rajasthan-atlas-design-package.zip` — the SVG and report together.

## 15. Known limitations of this audit

- Source code and archive contents were inspected statically; no production build, live browser session, Lighthouse report, screen-reader test or real device test has been completed in this audit.
- The exact production hosting domain is not known, so canonical URLs and deployment caching headers cannot be finalized.
- The map silhouette in the storyboard is only a UI placeholder, not a true Rajasthan boundary map.
- Dataset provenance and the intended administrative reference date still need verification before shipping a canonical 41-district file.
- Any size reduction must be measured after removing unused files and building the production app; this report does not fabricate a final bundle-size claim.

## Final product rule

**Keep Rajasthan's 41 district names and their locations at the center. Everything else is optional and should be removed from phase one unless it directly improves district-location recall.**
