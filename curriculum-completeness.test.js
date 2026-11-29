const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('./curriculum-catalog.js');
const catalog = global.MATHIBABAO_CURRICULUM;
const engine = require('./question-engine.js');
const app = fs.readFileSync('./app.js', 'utf8');

assert.equal(catalog.sectionCount, 14);
assert.equal(catalog.sections.length, 14);
assert.equal(catalog.sections.reduce((n, section) => n + section.topics.length, 0), 280);
assert.ok(catalog.sections.every(section => section.topics.length === 20));

const all = catalog.sections.flatMap(section => section.topics.map(topic => ({ ...topic, sectionNumber: section.number })));
assert.equal(new Set(all.map(topic => topic.id)).size, 280, 'all topic IDs are unique');
const targets = all.map(topic => topic.templateTarget);
assert.ok(targets.every(target => Number.isInteger(target) && target >= 15 && target <= 30));
const targetTotal = targets.reduce((sum, target) => sum + target, 0);
assert.equal(targetTotal, 5897);

const coverage = engine.coverage();
assert.deepEqual(coverage, {
  topicCount: 280,
  implementedTopics: 280,
  implementedTemplates: 5897,
  plannedTemplates: 5897
});

for (const section of catalog.sections) {
  for (const topic of section.topics) {
    const templates = engine.templatesFor(topic.id);
    assert.equal(templates.length, topic.templateTarget, `${topic.name} has its full target`);
    assert.equal(new Set(templates.map(item => item.id)).size, topic.templateTarget, `${topic.name} template entry IDs are unique`);
    assert.ok(templates.every(item => item.id.startsWith(topic.id + '-template-')));
    assert.ok(templates.some(item => item.challenge), `${topic.name} has challenge entries`);
  }
}

assert.match(app, /function sectionPracticeTopics\(sectionNumber\)/);
assert.match(app, /function beginSectionPractice\(sectionNumber\)/);
assert.match(app, /function beginTopic\(topicId\)/);
assert.match(app, /advanceIfMastered\(state\.unlimited\.topicIndex, TOPICS\.length/);
assert.match(app, /engine\.generate\(topicId, \{ level \}\)/);

console.log(`Full catalog check: 14/14 sections, 280/280 topics, ${targetTotal.toLocaleString()} registered entries within 15–30 per topic; section and topic practice routes present.`);
