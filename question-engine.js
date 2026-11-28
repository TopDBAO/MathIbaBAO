/* MathIbaBAO offline question engine — deterministic structure, randomized values. */
(function (root) {
  'use strict';

  const catalog = root.MATHIBABAO_CURRICULUM || { sections: [], topicCount: 0 };
  const topic = catalog.sections?.[0]?.topics?.[0];
  const packs = new Map();
  const lastUsed = new Map();
  const decks = new Map();

  function randInt(rng, min, max) { return Math.floor(rng() * (max - min + 1)) + min; }
  function pick(rng, list) { return list[randInt(rng, 0, list.length - 1)]; }
  function shuffle(rng, list) {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = randInt(rng, 0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function numberWord(value) {
    const ones = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    if (value < 20) return ones[value];
    return tens[Math.floor(value / 10)] + (value % 10 ? '-' + ones[value % 10] : '');
  }
  function distractors(rng, answer, candidates, count = 3) {
    const unique = [...new Set(candidates.map(String).filter(value => value !== String(answer)))];
    return shuffle(rng, unique).slice(0, count);
  }
  function makeOptions(rng, answer, candidates) {
    return shuffle(rng, [String(answer), ...distractors(rng, answer, candidates, 3)]);
  }
  function findCatalogTopic(topicId) {
    for (const section of catalog.sections || []) {
      const found = (section.topics || []).find(item => item.id === topicId);
      if (found) return found;
    }
    return null;
  }

  function problem(templateId, question, answer, extras = {}) {
    return {
      id: `${templateId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      generator: templateId,
      question,
      answer,
      category: 'Numbers & Operations · Counting and Number Recognition',
      topicId: 'numbers',
      curriculumTopicId: topic?.id || 's01-01-counting-and-number-recognition',
      context: '',
      ...extras
    };
  }

  // Each entry is a distinct problem-construction family, not a value variation.
  const templates = [
    {
      id: 'count-a-set', name: 'Count a set of objects', make(rng) {
        const n = randInt(rng, 1, 20);
        const dots = Array.from({ length: n }, (_, i) => `<circle cx="${18 + (i % 10) * 25}" cy="${20 + Math.floor(i / 10) * 32}" r="7" />`).join('');
        const visual = `<svg viewBox="0 0 270 76" role="img" aria-label="A set of ${n} circles"><g fill="currentColor">${dots}</g></svg>`;
        return problem(this.id, `How many circles are shown?`, n, { visual });
      }
    },
    {
      id: 'numeral-to-word', name: 'Match a numeral to its word', make(rng) {
        const n = randInt(rng, 0, 20), answer = numberWord(n);
        const pool = Array.from({ length: 21 }, (_, i) => numberWord(i));
        return problem(this.id, `Which number word represents ${n}?`, answer, { options: makeOptions(rng, answer, pool) });
      }
    },
    {
      id: 'word-to-numeral', name: 'Match a number word to its numeral', make(rng) {
        const n = randInt(rng, 0, 20), answer = String(n);
        const pool = Array.from({ length: 21 }, (_, i) => String(i));
        return problem(this.id, `Which numeral represents ${numberWord(n)}?`, answer, { options: makeOptions(rng, answer, pool) });
      }
    },
    {
      id: 'predecessor', name: 'Find the number before', make(rng) {
        const n = randInt(rng, 2, 999);
        return problem(this.id, `What whole number comes immediately before ${n}?`, n - 1);
      }
    },
    {
      id: 'successor', name: 'Find the number after', make(rng) {
        const n = randInt(rng, 1, 998);
        return problem(this.id, `What whole number comes immediately after ${n}?`, n + 1);
      }
    },
    {
      id: 'skip-count-forward', name: 'Continue a forward counting pattern', make(rng) {
        const step = pick(rng, [2, 5, 10]), start = randInt(rng, 1, 20) * step;
        return problem(this.id, `Count forward by ${step}: ${start}, ${start + step}, ${start + step * 2}, ___. What comes next?`, start + step * 3);
      }
    },
    {
      id: 'skip-count-backward', name: 'Continue a backward counting pattern', make(rng) {
        const step = pick(rng, [2, 5, 10]), start = randInt(rng, 5, 30) * step;
        return problem(this.id, `Count backward by ${step}: ${start}, ${start - step}, ${start - step * 2}, ___. What comes next?`, start - step * 3);
      }
    },
    {
      id: 'compare-two-numbers', name: 'Compare two numerals', make(rng) {
        const a = randInt(rng, 10, 99), b = randInt(rng, 10, 99);
        if (a === b) return this.make(rng);
        const answer = String(Math.max(a, b));
        const wrong = [String(Math.min(a, b))];
        while (wrong.length < 3) { const candidate = String(randInt(rng, 10, 999)); if (candidate !== answer && !wrong.includes(candidate)) wrong.push(candidate); }
        return problem(this.id, `Which number is greater: ${a} or ${b}?`, answer, { options: shuffle(rng, [answer, ...wrong]) });
      }
    },
    {
      id: 'order-three-numbers', name: 'Order three numbers from least to greatest', make(rng) {
        const values = new Set(); while (values.size < 3) values.add(randInt(rng, 10, 99));
        const nums = [...values], answer = nums.slice().sort((a, b) => a - b).join(', ');
        const permutations = [[nums[0],nums[1],nums[2]],[nums[0],nums[2],nums[1]],[nums[1],nums[0],nums[2]],[nums[1],nums[2],nums[0]],[nums[2],nums[0],nums[1]],[nums[2],nums[1],nums[0]]].map(row => row.join(', '));
        const wrong = shuffle(rng, permutations.filter(row => row !== answer)).slice(0, 3);
        return problem(this.id, `Which choice lists ${nums.join(', ')} from least to greatest?`, answer, { options: shuffle(rng, [answer, ...wrong]) });
      }
    },
    {
      id: 'even-or-odd', name: 'Identify even or odd numbers', make(rng) {
        const n = randInt(rng, 0, 999), answer = n % 2 === 0 ? 'even' : 'odd';
        return problem(this.id, `Is ${n} even or odd?`, answer, { options: ['even', 'odd'] });
      }
    },
    {
      id: 'equal-groups-count', name: 'Count equal groups', make(rng) {
        const groups = randInt(rng, 2, 9), perGroup = randInt(rng, 2, 9);
        return problem(this.id, `There are ${groups} equal groups with ${perGroup} objects in each group. How many objects are there altogether?`, groups * perGroup);
      }
    },
    {
      id: 'missing-counting-number', name: 'Find a missing number in a sequence', make(rng) {
        const step = pick(rng, [1, 2, 3, 5]), start = randInt(rng, 1, 20), missingIndex = randInt(rng, 1, 3);
        const seq = Array.from({ length: 5 }, (_, i) => start + step * i);
        const answer = seq[missingIndex]; seq[missingIndex] = '___';
        return problem(this.id, `Find the missing number: ${seq.join(', ')}.`, answer);
      }
    },
    {
      id: 'number-halfway-between', name: 'Find the whole number halfway between two numbers', make(rng) {
        const mid = randInt(rng, 5, 995), gap = pick(rng, [2, 4, 6, 8, 10]);
        return problem(this.id, `What whole number is exactly halfway between ${mid - gap / 2} and ${mid + gap / 2}?`, mid);
      }
    },
    {
      id: 'count-digits', name: 'Count the digits in a numeral', make(rng) {
        const n = randInt(rng, 1, 999);
        return problem(this.id, `How many digits are in the numeral ${n}?`, String(n).length, { options: ['1', '2', '3'] });
      }
    },
    {
      id: 'ordinal-position', name: 'Find a position in a counting sequence', make(rng) {
        const start = randInt(rng, 1, 30), step = pick(rng, [1, 2, 5]), position = randInt(rng, 3, 8);
        const values = Array.from({ length: position }, (_, i) => start + i * step);
        const ord = ['first','second','third','fourth','fifth','sixth','seventh','eighth'][position - 1];
        return problem(this.id, `A sequence starts at ${start} and increases by ${step} each time. What is the ${ord} number?`, values[position - 1]);
      }
    }
  ];

  packs.set(topic?.id || 's01-01-counting-and-number-recognition', templates);

  function createRng(seed) {
    if (typeof seed !== 'number') return Math.random;
    let value = seed >>> 0;
    return function () {
      value += 0x6D2B79F5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function validate(problemData) {
    if (!problemData || typeof problemData.question !== 'string' || !problemData.question.trim()) return { valid: false, reason: 'Missing question text.' };
    if (problemData.answer === undefined || problemData.answer === null || problemData.answer === '') return { valid: false, reason: 'Missing answer.' };
    if (Array.isArray(problemData.options)) {
      const options = problemData.options.map(String);
      if (new Set(options).size !== options.length) return { valid: false, reason: 'Duplicate multiple-choice options.' };
      if (!options.includes(String(problemData.answer))) return { valid: false, reason: 'Correct answer is not in the choices.' };
    }
    if (typeof problemData.answer === 'number' && !Number.isFinite(problemData.answer)) return { valid: false, reason: 'Non-finite numeric answer.' };
    return { valid: true, reason: '' };
  }

  function generateFromTemplate(topicId, templateId, options = {}) {
    const list = packs.get(topicId) || [];
    const template = list.find(item => item.id === templateId);
    if (!template) throw new Error(`No template '${templateId}' registered for topic '${topicId}'.`);
    const generated = template.make(createRng(options.seed));
    const check = validate(generated);
    if (!check.valid) throw new Error(`${templateId}: ${check.reason}`);
    const catalogTopic = findCatalogTopic(topicId);
    generated.curriculumTopicId = topicId;
    generated.templateName = template.name;
    generated.templateTarget = catalogTopic?.templateTarget || 15;
    generated.level = options.level || 1;
    generated.topicName = catalogTopic?.name || 'Unknown topic';
    return generated;
  }

  function generate(topicId, options = {}) {
    const list = packs.get(topicId) || [];
    if (!list.length) throw new Error(`No completed generator pack for topic '${topicId}'.`);
    let deck = decks.get(topicId) || [];
    if (!deck.length) deck = shuffle(Math.random, list.map(item => item.id));
    let templateId = deck.pop();
    decks.set(topicId, deck);
    const result = generateFromTemplate(topicId, templateId, options);
    result.templateName = list.find(item => item.id === templateId).name;
    result.templateCycleRemaining = deck.length;
    return result;
  }

  function coverage() {
    let implementedTopics = 0, implementedTemplates = 0, plannedTemplates = 0;
    for (const section of catalog.sections || []) {
      for (const item of section.topics || []) {
        plannedTemplates += item.templateTarget || 0;
        const count = (packs.get(item.id) || []).length;
        if (count) implementedTopics++;
        implementedTemplates += count;
      }
    }
    return { topicCount: catalog.topicCount || 280, implementedTopics, implementedTemplates, plannedTemplates };
  }

  const api = {
    catalog,
    generate,
    generateFromTemplate,
    validate,
    templatesFor: id => (packs.get(id) || []).map(({ id: templateId, name }) => ({ id: templateId, name })),
    coverage,
    registerPack(id, list) {
      const catalogTopic = findCatalogTopic(id);
      if (!catalogTopic) throw new Error(`Cannot register a generator pack for unknown topic '${id}'.`);
      if (!Array.isArray(list) || list.length < 15 || list.length > 30) throw new Error('A topic pack must contain 15–30 distinct templates.');
      if (list.length !== catalogTopic.templateTarget) throw new Error(`This topic's assigned target is ${catalogTopic.templateTarget} templates; the pack must match that count when marked complete.`);
      if (new Set(list.map(item => item.id)).size !== list.length) throw new Error('Template IDs must be unique within a topic pack.');
      packs.set(id, list.slice());
    }
  };
  root.MathIbaBAOQuestionEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
