# MathIbaBAO

MathIbaBAO is an offline-first mathematics problem-practice website. This release begins a structured rebuild of the problem-generation system using the user's 14-section, 280-topic mathematics catalog.

## What's new in this development milestone

- **Full curriculum manifest:** all 14 sections and 280 topics from the supplied master catalog are registered in `curriculum-catalog.json` and `curriculum-catalog.js`.
- **Difficulty-based template targets:** every topic is assigned a planning target from 15 to 30 distinct question-generation templates. The current manifest plans 5,897 templates in total. These are targets, not claims that 5,897 templates are already implemented.
- **Reusable offline engine:** `question-engine.js` registers topic-specific generator packs, randomizes problem parameters, avoids repeating a template until the current topic's template deck has been used, and structurally validates generated problems.
- **Completed pilot pack:** Counting and Number Recognition has 15 distinct algorithmic template families, including object counting, numeral/word matching, predecessor/successor, skip counting, comparison, ordering, parity, equal groups, missing sequence values, halfway numbers, digit counting, and ordinal positions.
- **Pilot practice entry:** the Topics page has a dedicated button to practice this first completed curriculum topic.
- **Automated test:** `question-engine.test.js` generates 250 seeded instances from each of the 15 templates (3,750 generated cases) and checks output structure, choice correctness, finite numeric answers, catalog totals, and template-deck coverage.
- **Offline app shell:** a service worker now caches the app, local question engine, and local visual-mathematics renderer. The generator and diagrams do not use AI, external APIs, or network requests.
- **Visual mathematics update:** `visual-math.js` provides reusable SVG renderers for coordinate graphs (linear, quadratic, cubic, polynomial, trigonometric and other supported function families), geometry diagrams, number lines, bar charts, histograms, scatter plots, box plots, unit circles, simple 3D solids, and wireframe surfaces for multivariable functions. Existing geometry, coordinate, statistics, trigonometry, derivative, and integral problem families now use the shared renderer where applicable.
- **Graph construction questions:** a line-plot task asks the user to place two points on a coordinate grid. The checker calculates the slope and intercept of the plotted line through a shared, unit-tested validator and compares them with the target line. Coordinate-pair answer checking is also supported for visual transformation and vertex questions.
- **Graph/geometry visuals:** linear, quadratic, cubic, polynomial, trigonometric, exponential, logarithmic, square-root, reciprocal, and absolute-value function graphs; labeled geometry; number lines; bar charts; histograms; scatter plots; box plots; unit circles; static 3D solids; and wireframe multivariable surfaces are generated as SVG directly in the browser. The graph-construction answer area accepts taps/clicks to place coordinate points.

## Run locally

1. Extract the project ZIP.
2. Open the extracted folder in VS Code.
3. Choose **Terminal → New Terminal**.
4. Run:

```bash
python -m http.server 8000
```

5. Open `http://localhost:8000`.
6. Open **Topics** and select **Try pilot topic** under the curriculum pilot card.

## Test the generator pack

Node.js is required only to run the tests; the website itself does not need Node.js.

```bash
node question-engine.test.js
node --test visual-math.test.js
```

Expected summary includes 14 sections, 280 topics, 5,897 planned templates, 1 implemented topic pack, 15 implemented templates, and 3,750 generated test cases.

## Important coverage distinction

Only **1 of 280 topic packs** is completed in this milestone. Its 15 templates are implemented and tested. The other 279 topics are registered in the catalog and assigned target counts, but their generators have not yet been built. The pre-existing MathIbaBAO question generators remain available for the earlier broad topic tracks.

The visual test suite checks supported SVG families, graph coordinate mapping, graph-answer validation, invalid input handling, and SVG text escaping. It does not replace a live browser test or expert review of every generated mathematics problem. The 3D solids and multivariable surfaces are static SVG illustrations; the graph-answer task is the interactive visualization feature in this release.

The visual renderer is used by selected problem families in the existing broad topic tracks. It has not yet been applied to all 280 curriculum topics, and their topic-specific generator packs are still pending. Further topics will need their own answer validators and topic-specific tests, especially geometry, proofs, probability, symbolic algebra, and calculus.

## Project files

- `index.html` — app structure and curriculum pilot entry.
- `styles.css` — responsive interface.
- `app.js` — existing app workflow, progression, answer checking, and sketchpad.
- `curriculum-catalog.json` — readable master catalog with per-topic template targets.
- `curriculum-catalog.js` — browser-loaded catalog data.
- `question-engine.js` — offline generator engine and first completed topic pack.
- `question-engine.test.js` — automated generator tests.
- `visual-math.js` — offline SVG visualization library.
- `visual-math.test.js` — visualization rendering, coordinate mapping, and graph-answer validation tests.
- `sw.js` and `manifest.webmanifest` — PWA/offline app shell.
- `icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` — app icons.

## Existing limitations (not solved by this milestone)

- The answer field is still a lightweight Corca-inspired input and not a full symbolic mathematics editor.
- The general answer checker is still limited for symbolic equivalence, proof grading, matrices, and general calculus.
- The existing broad adaptive topic tracks have not yet been migrated to all 280 catalog topics.
- Accounts and cross-device cloud synchronization still require a backend.
- The sketchpad stores pages for the active problem and clears them when the problem ends, as specified.
- MathJax is loaded from a CDN for rich LaTeX rendering. The question-generation engine works without MathJax; offline mathematical rendering depends on whether MathJax has previously been cached by the browser.
