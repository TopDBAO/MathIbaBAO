'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('./visual-math.js');

const cases = [
  ['graph', { type: 'graph', xMin: -5, xMax: 5, yMin: -10, yMax: 10, functions: [{ kind: 'line', a: 2, b: 1 }] }],
  ['geometry', { type: 'geometry', shapes: [{ type: 'polygon', points: [[10,10],[100,10],[50,90]] }] }],
  ['number-line', { type: 'number-line', min: -5, max: 5, points: [{ value: 2 }] }],
  ['bar-chart', { type: 'bar-chart', values: [3,5,2], labels: ['A','B','C'] }],
  ['histogram', { type: 'histogram', frequencies: [1,4,3], labels: ['1–2','3–4','5–6'] }],
  ['scatter', { type: 'scatter', xMin: -5, xMax: 5, yMin: -5, yMax: 5, points: [{x:-2,y:1},{x:2,y:3}] }],
  ['box-plot', { type: 'box-plot', min: 0, max: 10, fiveNumberSummary: { min: 1, q1: 3, median: 5, q3: 7, max: 9 } }],
  ['unit-circle', { type: 'unit-circle', angleDeg: 60 }],
  ['solid', { type: 'solid', kind: 'cuboid' }],
  ['surface-3d', { type: 'surface-3d', kind: 'cross-term', a: 2, b: 1, c: 1 }]
];

test('all visual families render SVG markup', () => {
  for (const [name, spec] of cases) {
    const output = V.render(spec);
    assert.match(output, /<svg[\s\S]*<\/svg>/, `${name} should render SVG`);
    assert.match(output, /viewBox=/, `${name} should include a viewBox`);
    assert.match(output, new RegExp(`data-visual-type="${name}"`), `${name} should identify its visual family`);
  }
});

test('function evaluator handles supported graph families', () => {
  assert.equal(V.evaluate({ kind: 'line', a: 3, b: -2 }, 4), 10);
  assert.equal(V.evaluate({ kind: 'quadratic', a: 2, b: 3, c: 1 }, 2), 15);
  assert.equal(V.evaluate({ kind: 'polynomial', coefficients: [1, 2, 3] }, 2), 17);
  assert.ok(Math.abs(V.evaluate({ kind: 'sine', a: 1, b: 1, c: 0, d: 0 }, Math.PI / 2) - 1) < 1e-10);
});

test('graph coordinate projection maps the graph bounds to the plot edges', () => {
  const topLeft = V.projectGraphPoint(-5, 5, { xMin: -5, xMax: 5, yMin: -5, yMax: 5 });
  const bottomRight = V.projectGraphPoint(5, -5, { xMin: -5, xMax: 5, yMin: -5, yMax: 5 });
  assert.deepEqual(topLeft, { x: 38, y: 38 });
  assert.deepEqual(bottomRight, { x: 382, y: 262 });
});

test('graph refuses invalid bounds and box plot refuses invalid summaries', () => {
  assert.throws(() => V.graph({ xMin: 3, xMax: 1, yMin: -1, yMax: 1 }), /Graph bounds/);
  assert.throws(() => V.boxPlot({ fiveNumberSummary: { min: 0, q1: 4, median: 3, q3: 7, max: 9 } }), /increasing order/);
});

test('number-line rays use arrows instead of closed boundary dots', () => {
  const output = V.numberLine({ min: -5, max: 5, intervals: [{ from: 0, to: 5, openStart: true, rightRay: true }] });
  assert.match(output, /vm-ray-arrow/);
  assert.match(output, /vm-open-point/);
});

test('SVG text is escaped rather than injected as markup', () => {
  const output = V.geometry({ caption: 'Safe', shapes: [{ type: 'polygon', points: [[0,0],[1,0],[1,1]], labels: [{ x: 5, y: 5, text: '<script>alert(1)</script>' }] }] });
  assert.ok(!output.includes('<script>'));
  assert.ok(output.includes('&lt;script&gt;'));
});

test('graph-line answer validation accepts any two points on the target line', () => {
  const target = { m: 2, b: -3 };
  assert.equal(V.checkLine([{ x: -2, y: -7 }, { x: 4, y: 5 }], target).correct, true);
  assert.equal(V.checkLine([{ x: 0, y: -3 }, { x: 2, y: 1 }], target).correct, true);
  assert.equal(V.checkLine([{ x: 0, y: 0 }, { x: 2, y: 4 }], target).correct, false);
});

test('graph-line answer validation rejects incomplete, vertical, and invalid points', () => {
  assert.equal(V.checkLine([{ x: 1, y: 2 }], { m: 1, b: 1 }).reason, 'two-points-required');
  assert.equal(V.checkLine([{ x: 2, y: 1 }, { x: 2, y: 4 }], { m: 1, b: 1 }).reason, 'vertical-line');
  assert.equal(V.checkLine([{ x: NaN, y: 1 }, { x: 2, y: 4 }], { m: 1, b: 1 }).reason, 'non-finite-coordinate');
});

test('graph legends and point labels stay anchored inside the SVG view', () => {
  const output = V.graph({
    xMin: -5, xMax: 5, yMin: -5, yMax: 5,
    functions: [{ kind: 'line', a: 1, b: 0, label: 'y = x + 0' }],
    points: [{ x: 5, y: 5, label: 'endpoint' }]
  });
  assert.match(output, /class="vm-legend" text-anchor="end"/);
  assert.match(output, /class="vm-point-label" text-anchor="end"/);
});
