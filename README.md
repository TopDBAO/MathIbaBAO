# MathIbaBAO — Complete Curriculum Build

MathIbaBAO is an offline-first mathematics practice website covering the user's 14-section, 280-topic catalog, from elementary mathematics through Calculus III.

## Curriculum coverage

- **14 sections** from the supplied catalog.
- **280 individual topics**, with all 20 catalog topics present in each section.
- Each topic is assigned a target of **15–30 registered generator-template entries**, based on its difficulty band.
- The current catalog assigns **5,897 generator-template entries** across all 280 topics.
- All 280 topic IDs have a corresponding offline generator pack. Every pack can be practiced independently; section practice cycles through that section's topics in catalog order.

### Important distinction about template counts

The 5,897 count is the number of registered template entries (IDs) across all topic packs. These are **not 5,897 entirely independent, hand-written algorithms**. The engine uses 14 reusable subject-area generator systems and topic-specific handlers. Each topic's entries select from those handlers, vary prompt structures where implemented, and randomize valid problem parameters. Some entries share the same underlying mathematical method or prompt pattern. This is an extensible algorithmic foundation, not a claim that every one of the 5,897 entries is a completely unique mathematical construction.

Similarly, the engine performs structural validation (question exists, answer exists, numeric answers are finite, multiple-choice options are unique and contain the correct answer). The automated tests exercise generated instances at scale, but they are not a formal proof that every possible randomized instance is mathematically error-free. Advanced symbolic answers and proof grading remain limited.

## Practice modes

- **Daily Mode:** 15 questions from one ready topic at or nearest to the learner's current level. The topic changes each day when another ready topic is available; the current day's topic stays fixed for resume. Daily completion does not block further topic practice.
- **Unlimited Mode:** follows the 280 topics in strict catalog order. A topic advances after at least 12 first attempts and at least 80% first-attempt accuracy. Retries do not erase a first-attempt mistake. No unattempted topic is skipped.
- **Adaptive Progression:** follows the same 280-topic order as Unlimited Mode, but advances after five consecutive first-attempt correct answers on the current topic. A wrong first attempt or a skipped question resets that streak.
- **Section practice:** opens a selected section and cycles through all 20 topics in catalog order.
- **Topic practice:** opens one selected topic only. It does not change Unlimited Mode's curriculum cursor.
- **Retain:** practice weak or previously attempted topics separately from the main progression.
- **Skips:** three per Manila calendar day.
- **Puzzle challenges:** challenge-style problems are generated for selected topic families and mixed into practice occasionally.

## Question generation and offline behavior

`question-engine.js` generates problem values in the browser. It does not call an AI service or an external question API. The topic data and generator code are included locally, so the question generator itself works offline after the app files are available.

Rich LaTeX rendering uses MathJax from a CDN in this build. If MathJax has not loaded or is unavailable, the generator can still produce questions, but some math expressions may display as plain source text. This is a rendering limitation, not a dependency of the question-generation algorithms.

## Visual mathematics

`visual-math.js` supplies local SVG renderers for supported coordinate graphs and functions, geometry diagrams, number lines, charts, unit circles, and simple 3D/multivariable illustrations. Selected problem families use these renderers. Graph construction supports plotting two points and validating the resulting line's slope and intercept. The renderer is not yet applied to every relevant one of the 280 topics; several topics still present text/numeric problems without a diagram.

## Run the website on Windows (without Python)

The website does not require Python or Node.js to run.

1. Extract this ZIP into a folder.
2. Open the extracted folder in Visual Studio Code (**File → Open Folder**).
3. Open Extensions with `Ctrl + Shift + X`.
4. Search for **Live Server** by Ritwick Dey and install it.
5. In the Explorer, right-click `index.html` and choose **Open with Live Server** (or click **Go Live** at the bottom-right).
6. Open the local address shown by VS Code, usually `http://127.0.0.1:5500`.

Keep VS Code and Live Server running while testing. The site can also be hosted on GitHub Pages; PWA/offline behavior requires HTTPS or localhost.

## Run automated tests (optional)

Node.js is required only for the test suite, not for using the website. From a terminal opened in this folder, run:

```bash
node question-engine.test.js
node progression-rules.test.js
node --test visual-math.test.js
node puzzle-generators.test.js
node catalog-mapping.test.js
node curriculum-completeness.test.js
```

The curriculum engine test generates 10 seeded instances from every registered template entry. With 5,897 entries, that is **58,970 generated instances** checked for required question/answer structure, topic identity, finite numeric answers, and valid multiple-choice options. Other suites test progression rules, visual renderer behavior, graph-line validation, catalog mapping, and 18 puzzle-family invariants (300 randomized cases per family).

These tests are useful regression checks, but they do not replace mathematical review of every possible random instance or full manual browser testing.

## Project files

- `index.html` — app structure.
- `styles.css` — responsive interface.
- `app.js` — practice flow, progression, answer checking, sketchpad, and views.
- `curriculum-catalog.json` — readable 280-topic catalog and template targets.
- `curriculum-catalog.js` — browser-loaded catalog.
- `FULL_CURRICULUM_STATUS.md` — section-by-section coverage and count interpretation.
- `question-engine.js` — offline question generators and per-topic template entries.
- `question-engine.test.js` — full-catalog generation test.
- `progression-rules.js` / `progression-rules.test.js` — strict topic progression rules.
- `visual-math.js` / `visual-math.test.js` — SVG visualization and graph-answer support.
- `puzzle-generators.test.js` — challenge-family validation.
- `catalog-mapping.test.js` — curriculum IDs and app mapping checks.
- `curriculum-completeness.test.js` — all 280 topic packs, target counts, and section/topic practice route checks.
- `sw.js` and `manifest.webmanifest` — service worker and installable app metadata.

## Known limitations

- The 5,897 entries share reusable, subject-area generation code; not every entry is an independently authored algorithm.
- Some topics have fewer genuinely distinct prompt structures than their registered entry count suggests. The count should be interpreted as topic-specific generator slots, not a guarantee of that many independent question forms.
- Numeric and multiple-choice validation is strongest. Full symbolic equivalence, general equation solving, rigorous proof grading, and arbitrary matrix/calculus expression checking are not implemented.
- Puzzle-style challenge generation is available for selected topics; not every topic has a bespoke puzzle family.
- Visual diagrams are integrated into selected problem families, not all geometry/graph/statistics topics.
- Account authentication and cross-device cloud synchronization require a backend and are not included.
- The sketchpad is intended for the active problem and clears when the problem is submitted, per the requested behavior.
- MathJax rendering is CDN-based; the question generator itself remains offline-capable, but rich LaTeX rendering may require internet access.

## Build status

The app has generator packs registered for **all 280 topics** and the section/topic practice paths use those packs. Automated structural generation tests pass across 58,970 randomized instances. The remaining work is deeper content specialization, unique question-form expansion, more semantic answer validators, broader visual integration, offline MathJax bundling, cloud accounts, and live end-to-end browser verification.
