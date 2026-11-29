# Section and Topic Practice Update

- All 14 sections and all 280 individual catalog topics now have registered offline generator packs.
- Every section lists its 20 topics. Every topic can be selected independently.
- The section practice action cycles through all 20 topics in that section in catalog order.
- Section/topic practice is separate from the Unlimited Mode cursor and does not grant Unlimited mastery.
- Unlimited Mode advances exactly one topic after at least 12 first attempts and 80% or higher first-attempt accuracy. It never jumps to the next available pack.
- Daily Mode remains 15 questions on one topic. Three skips are available per Manila day.
- Puzzle-style challenges are included in selected topic families and are labelled when generated.

## Coverage

All 280 topics have generator packs. The catalog assigns 15–30 registered template entries per topic, 5,897 in total. These entries reuse subject-area algorithms and topic-specific handlers; they are not 5,897 wholly independent, hand-authored algorithms. Some template entries share a mathematical method or prompt structure while varying parameters, challenge framing, or difficulty.

## Validation

`question-engine.test.js` generates 10 seeded instances from every registered entry (58,970 total) and checks question/answer structure, topic identity, finite numeric answers, and multiple-choice integrity. Additional test suites cover progression rules, catalog links, visual SVG output/graph validation, and 18 puzzle-family invariants (300 randomized examples per family). Structural and invariant tests do not replace exhaustive mathematical review of every random instance.
