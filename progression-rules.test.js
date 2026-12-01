const assert = require('node:assert/strict');
global.window = global;
require('./progression-rules.js');
const rules = global.MathIbaBAOProgression;

assert.equal(rules.hasMastery(11, 11), false, 'must require at least 12 first attempts');
assert.equal(rules.hasMastery(12, 9), false, '9/12 is below 80%');
assert.equal(rules.hasMastery(12, 10), true, '10/12 meets 80%');
assert.equal(rules.hasMastery(15, 12), true, '12/15 meets 80%');
assert.equal(rules.hasMastery(15, 11), false, '11/15 is below 80%');
assert.equal(rules.nextTopicIndex(0, 280), 1, 'advances by exactly one topic');
assert.equal(rules.nextTopicIndex(18, 280), 19, 'does not skip to the next section');
assert.equal(rules.nextTopicIndex(279, 280), 280, 'ends at the topic-count sentinel');
assert.equal(rules.advanceIfMastered(4, 280, 11, 11), 4, 'cannot advance before 12 attempts');
assert.equal(rules.advanceIfMastered(4, 280, 12, 9), 4, 'cannot advance below 80%');
assert.equal(rules.advanceIfMastered(4, 280, 12, 10), 5, 'mastery advances by exactly one topic');
assert.equal(rules.hasAdaptiveMastery(4), false, 'adaptive progression needs five consecutive correct first attempts');
assert.equal(rules.hasAdaptiveMastery(5), true, 'five consecutive correct first attempts advance adaptive progression');
assert.equal(rules.hasAdaptiveMastery(0), false, 'a wrong answer resets the adaptive streak');

const dailyTopics = [
  { id: 'low-a', range: [1, 3] },
  { id: 'low-b', range: [1, 3] },
  { id: 'grade-8', range: [8, 9] },
  { id: 'grade-9', range: [9, 10] },
  { id: 'high', range: [13, 15] }
];
assert.equal(rules.selectDailyTopic(dailyTopics, 8.5, null, 0), 'grade-8', 'daily topic matches the current level');
assert.equal(rules.selectDailyTopic(dailyTopics, 8.5, 'grade-8', 1), 'grade-9', 'daily topic changes from yesterday when the closest alternate is available');
assert.equal(rules.selectDailyTopic(dailyTopics, 8.5, 'grade-9', 2), 'grade-8', 'daily topics rotate without repeating consecutively');
assert.equal(rules.selectDailyTopic(dailyTopics, 11, null, 0), 'grade-9', 'when no range matches, choose the closest grade band');
assert.equal(rules.selectDailyTopic([{ id: 'only', range: [8, 8] }], 8, 'only', 1), 'only', 'repeats only when no different ready topic exists');
assert.equal(rules.selectDailyTopic([], 8, null, 0), null, 'returns null when no topic packs are ready');
const sameLevelTopics = [
  { id: 'same-a', range: [8, 9] },
  { id: 'same-b', range: [8, 9] },
  { id: 'same-c', range: [8, 9] }
];
assert.equal(rules.selectDailyTopic(sameLevelTopics, 8.5, 'same-b', 20), 'same-c', 'same-level daily topics advance to the next available topic');
assert.equal(rules.selectDailyTopic(sameLevelTopics, 8.5, 'same-c', 21), 'same-a', 'same-level daily topic rotation wraps after the final topic');

assert.equal(rules.nextSectionTopic(['a','b','c'], 0), 'a');
assert.equal(rules.nextSectionTopic(['a','b','c'], 1), 'b');
assert.equal(rules.nextSectionTopic(['a','b','c'], 3), 'a', 'section practice cycles only within selected section topics');
assert.equal(rules.nextSectionTopic([], 0), null);
console.log('Progression rules: 26 assertions passed.');
