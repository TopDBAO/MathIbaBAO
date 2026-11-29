# MathIbaBAO Generator Status and Roadmap

## Completed in the current build

- 14 sections and all 280 catalog topics are registered.
- Each topic is assigned 15–30 generator-template entries by the catalog's difficulty allocation.
- Total catalog allocation: 5,897 registered template entries.
- The offline engine exposes a complete pack for every topic, with unique topic/template IDs and no external AI/API dependency.
- The template deck rotates through entries before repeating within that topic.
- 58,970 seeded generated instances (10 per entry) pass structural validation in `question-engine.test.js`.
- The app supports individual-topic practice, full-section practice, strict catalog-order Unlimited progression, Daily Mode, and Retain.

## What the current numbers mean

A registered template entry is a topic-linked generation slot. Entries call reusable subject-area algorithms and topic-specific handlers; they are not all separate hand-authored algorithms. Some entries use distinct question constructions, while others reuse the same underlying skill with alternate parameters, challenge framing, or difficulty. The count of 5,897 should not be described as 5,897 fully independent mathematical algorithms.

Structural tests ensure a problem and answer exist, numeric answers are finite, and multiple-choice answers are included among distinct options. They do not constitute formal symbolic verification or guarantee every possible generated instance is error-free.

## Next quality milestones

1. Expand genuinely distinct construction methods per topic, not merely the number of registered entries.
2. Add independent formula-based validators for every numeric template family.
3. Add algebraic equivalence, equation solving, matrix, and calculus validators where needed.
4. Expand puzzle-style families to more relevant topics.
5. Integrate graph/geometry/statistics SVGs into more generated topics.
6. Bundle MathJax locally to improve offline rendering.
7. Add cloud accounts and cross-device synchronization through a backend.
8. Run full browser end-to-end tests on desktop and mobile.

## Completion rule

A topic should be labelled as fully content-specialized only after its assigned 15–30 entries provide adequately distinct question constructions, domain-appropriate visuals where relevant, and topic-specific answer checks. The current build makes all 280 topics practiceable, but the above quality milestones remain open.
