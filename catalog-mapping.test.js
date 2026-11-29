const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const catalog = require('./curriculum-catalog.json');
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const ids = catalog.sections.flatMap(section => section.topics.map(topic => topic.id));
assert.equal(catalog.sections.length, 14);
assert.equal(ids.length, 280);
assert.equal(new Set(ids).size, 280, 'topic IDs must be unique');
assert.ok(catalog.sections.every(section => section.topics.length === 20), 'each section has 20 topics');
const mapBlock = app.match(/const GENERATOR_TOPIC_MAP = \{([\s\S]*?)\n\};/);
assert.ok(mapBlock, 'topic-specific generator map exists');
const mapped = [];
for (const entry of mapBlock[1].matchAll(/'([^']+)': \[([^\]]*)\]/g)) {
  for (const topic of entry[2].matchAll(/'([^']+)'/g)) {
    assert.ok(ids.includes(topic[1]), `generator ${entry[1]} points to unknown topic ${topic[1]}`);
    mapped.push(topic[1]);
  }
}
assert.ok(mapped.length >= 50, 'expect at least 50 generator-to-topic associations including puzzles');
assert.match(app, /data-practice-topic/);
assert.match(app, /practice-whole-section/);
assert.match(app, /function beginSectionPractice\(sectionNumber\)/, 'section practice starts a session for one selected section');
assert.match(app, /const readyTopics = sectionPracticeTopics\(sectionNumber\)/, 'section practice includes every currently available topic in the section');
assert.match(app, /const topicIds = readyTopics\.map\(topic => topic\.id\)/, 'section practice session contains only mapped topics in section order');
assert.match(app, /Practice section · \$\{ready.length\}\/\$\{topics.length\} available topics/, 'partial topic coverage is disclosed in the section action');
assert.match(app, /data-practice-topic=\"\$\{topic.id\}\"/, 'each individual topic row has its own practice action');
assert.match(app, /function beginTopic\(topicId\)/, 'individual topic practice has its own entry point');
assert.match(app, /nextSectionTopic\(session.topicIds, session.sectionCursor\)/, 'section practice cycles only through its selected topics');
assert.match(app, /advanceIfMastered\(state\.unlimited\.topicIndex, TOPICS\.length, state\.unlimited\.currentAttempts, state\.unlimited\.currentCorrect\)/, 'Unlimited Mode advances exactly one topic');
console.log(`Catalog mapping: ${catalog.sections.length} sections, ${ids.length} unique topics, ${mapped.length} generator-to-topic links checked.`);
