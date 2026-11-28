'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const catalog = JSON.parse(fs.readFileSync(__dirname + '/curriculum-catalog.json', 'utf8'));
const context = { MATHIBABAO_CURRICULUM: catalog, console, Math, Date, Set, Map, Array, String, Number, Object, Error };
context.globalThis = context;
vm.runInNewContext(fs.readFileSync(__dirname + '/question-engine.js', 'utf8'), context);
const engine = context.MathIbaBAOQuestionEngine;
const topic = catalog.sections[0].topics[0];
const templates = engine.templatesFor(topic.id);
const wordMap = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];

assert.equal(catalog.sectionCount, 14);
assert.equal(catalog.topicCount, 280);
assert.equal(catalog.sections.every(section => section.topics.length === 20), true);
assert.equal(templates.length, topic.templateTarget);
assert.equal(templates.length, 15);
assert.equal(new Set(templates.map(item => item.id)).size, templates.length);

function independentlyVerify(p) {
  const q = p.question;
  switch (p.generator) {
    case 'count-a-set':
      assert.equal((p.visual.match(/<circle\b/g) || []).length, p.answer);
      break;
    case 'numeral-to-word': {
      const n = Number(q.match(/represents (\d+)\?/)[1]);
      assert.equal(p.answer, wordMap[n]);
      break;
    }
    case 'word-to-numeral': {
      const word = q.match(/represents ([a-z-]+)\?/)[1];
      assert.equal(wordMap.indexOf(word), Number(p.answer));
      break;
    }
    case 'predecessor': {
      const n = Number(q.match(/before (\d+)\?/)[1]);
      assert.equal(p.answer, n - 1);
      break;
    }
    case 'successor': {
      const n = Number(q.match(/after (\d+)\?/)[1]);
      assert.equal(p.answer, n + 1);
      break;
    }
    case 'skip-count-forward': {
      const m = q.match(/by (\d+): (\d+), (\d+), (\d+),/);
      assert.equal(Number(p.answer), Number(m[4]) + Number(m[1]));
      break;
    }
    case 'skip-count-backward': {
      const m = q.match(/by (\d+): (\d+), (\d+), (\d+),/);
      assert.equal(Number(p.answer), Number(m[4]) - Number(m[1]));
      break;
    }
    case 'compare-two-numbers': {
      const m = q.match(/greater: (\d+) or (\d+)\?/);
      assert.equal(String(p.answer), String(Math.max(Number(m[1]), Number(m[2]))));
      break;
    }
    case 'order-three-numbers': {
      const m = q.match(/lists (\d+, \d+, \d+) from least/);
      assert.equal(String(p.answer), m[1].split(', ').map(Number).sort((a,b)=>a-b).join(', '));
      break;
    }
    case 'even-or-odd': {
      const n = Number(q.match(/Is (\d+) even/)[1]);
      assert.equal(p.answer, n % 2 === 0 ? 'even' : 'odd');
      break;
    }
    case 'equal-groups-count': {
      const m = q.match(/There are (\d+) equal groups with (\d+) objects/);
      assert.equal(p.answer, Number(m[1]) * Number(m[2]));
      break;
    }
    case 'missing-counting-number': {
      const values = q.match(/Find the missing number: ([\d, _]+)\./)[1].split(', ').map(x => x === '___' ? null : Number(x));
      const pairs = [];
      for (let i=0;i<values.length;i++) for (let j=i+1;j<values.length;j++) if (values[i] !== null && values[j] !== null) pairs.push((values[j]-values[i])/(j-i));
      const step = pairs[0];
      const missingIndex = values.indexOf(null);
      assert.equal(p.answer, values.find((v,i)=>i<missingIndex && v!==null) + step * (missingIndex - values.findIndex((v,i)=>i<missingIndex && v!==null)));
      break;
    }
    case 'number-halfway-between': {
      const m = q.match(/between (\d+) and (\d+)\?/);
      assert.equal(p.answer, (Number(m[1]) + Number(m[2])) / 2);
      break;
    }
    case 'count-digits': {
      const n = Number(q.match(/numeral (\d+)\?/)[1]);
      assert.equal(Number(p.answer), String(n).length);
      break;
    }
    case 'ordinal-position': {
      const m = q.match(/starts at (\d+) and increases by (\d+).*?the ([a-z]+) number/);
      const ordinal = ['first','second','third','fourth','fifth','sixth','seventh','eighth'].indexOf(m[3]) + 1;
      assert.equal(p.answer, Number(m[1]) + (ordinal - 1) * Number(m[2]));
      break;
    }
    default: throw new Error(`Missing independent verifier for ${p.generator}`);
  }
  const validity = engine.validate(p);
  assert.equal(validity.valid, true, `${p.generator}: ${validity.reason}`);
  if (Array.isArray(p.options)) {
    assert.ok(p.options.includes(String(p.answer)), `${p.generator} correct answer missing from choices`);
    assert.equal(new Set(p.options.map(String)).size, p.options.length, `${p.generator} has duplicate choices`);
  }
}

for (const template of templates) {
  for (let seed = 1; seed <= 250; seed++) {
    const generated = engine.generateFromTemplate(topic.id, template.id, { seed, level: 1 });
    independentlyVerify(generated);
  }
}

const deckSeen = new Set();
for (let i = 0; i < templates.length; i++) deckSeen.add(engine.generate(topic.id).generator);
assert.equal(deckSeen.size, templates.length, 'A full question cycle should not repeat a template family.');

const coverage = engine.coverage();
assert.equal(coverage.implementedTopics, 1);
assert.equal(coverage.implementedTemplates, 15);
assert.equal(coverage.topicCount, 280);
assert.ok(coverage.plannedTemplates >= 4200 && coverage.plannedTemplates <= 8400);
console.log(JSON.stringify({
  ok: true,
  sections: catalog.sectionCount,
  topics: catalog.topicCount,
  plannedTemplates: coverage.plannedTemplates,
  implementedTopics: coverage.implementedTopics,
  implementedTemplates: coverage.implementedTemplates,
  independentlyVerifiedCases: templates.length * 250
}, null, 2));
