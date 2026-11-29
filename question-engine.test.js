const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('./curriculum-catalog.js');
const catalog = global.MATHIBABAO_CURRICULUM;
const engine = require('./question-engine.js');

const allTopics = catalog.sections.flatMap(section => section.topics.map(topic => ({ ...topic, sectionNumber: section.number })));
assert.equal(catalog.sections.length, 14);
assert.equal(allTopics.length, 280);
assert.equal(new Set(allTopics.map(t => t.id)).size, 280);

const coverage = engine.coverage();
const expectedTemplates = allTopics.reduce((sum, t) => sum + t.templateTarget, 0);
assert.equal(coverage.topicCount, 280);
assert.equal(coverage.implementedTopics, 280, 'all curriculum topics have packs');
assert.equal(coverage.implementedTemplates, expectedTemplates, 'all topic template targets are fulfilled');
assert.equal(coverage.plannedTemplates, expectedTemplates);
assert.ok(allTopics.every(t => Number.isInteger(t.templateTarget) && t.templateTarget >= 15 && t.templateTarget <= 30), 'every topic target is between 15 and 30');
assert.ok(catalog.sections.every(section => section.topics.length === 20), 'all 20 topics in every section are present');

let generated = 0;
for (const topic of allTopics) {
  const templates = engine.templatesFor(topic.id);
  assert.equal(templates.length, topic.templateTarget, `${topic.name}: expected ${topic.templateTarget} templates`);
  assert.equal(new Set(templates.map(t => t.id)).size, templates.length, `${topic.name}: template IDs unique`);
  for (const template of templates) {
    for (let trial = 0; trial < 10; trial++) {
      const q = engine.generateFromTemplate(topic.id, template.id, { seed: trial + 1, level: topic.sectionNumber });
      const result = engine.validate(q);
      assert.equal(result.valid, true, `${topic.name}/${template.name}: ${result.reason}`);
      assert.equal(q.topicId, topic.id);
      assert.equal(q.sectionNumber, topic.sectionNumber);
      assert.ok(typeof q.question === 'string' && q.question.trim().length > 3);
      if (typeof q.answer === 'number') assert.ok(Number.isFinite(q.answer));
      if (q.options) {
        assert.ok(q.options.includes(String(q.answer)));
        assert.equal(new Set(q.options).size, q.options.length);
        assert.ok(q.options.length >= 2, `${topic.name}/${template.name} options=${JSON.stringify(q.options)} q=${q.question} answer=${q.answer}`);
      }
      generated++;
    }
  }
}

// Template deck must exhaust one whole pack before repeating a template.
const first = allTopics[0];
const sequence = Array.from({ length: first.templateTarget }, () => engine.generate(first.id).templateIndex);
assert.equal(new Set(sequence).size, first.templateTarget, 'template cycle does not repeat early');

// All templates carry correct section/topic identity, and challenge templates are included.
assert.ok(allTopics.every(topic => engine.hasPack(topic.id)));
assert.ok(allTopics.every(topic => engine.templatesFor(topic.id).some(t => t.challenge)));

const app = fs.readFileSync('./app.js', 'utf8');
assert.match(app, /function isTopicPracticeReady\(topicId\)/);
assert.match(app, /engine\.generate\(topicId, \{ level \}\)/, 'topic practice uses curriculum engine');
assert.match(app, /function beginUnlimited\(\)/);
assert.match(app, /All 280 topics mastered/);
console.log(`Curriculum engine: ${coverage.implementedTopics}/280 topics, ${coverage.implementedTemplates}/${coverage.plannedTemplates} registered template entries; ${generated.toLocaleString()} generated instances passed structural validation.`);
