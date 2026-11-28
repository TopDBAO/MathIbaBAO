'use strict';

const STORAGE_KEY = 'mathibabao-state-v2';
const MAX_HISTORY = 30;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const TOPICS = [
  { id: 'numbers', name: 'Numbers & operations', grade: 'Grades 1–6', range: [1, 6], group: 'school', icon: '＋', description: 'Whole numbers, arithmetic, order of operations and number sense.' },
  { id: 'fractions', name: 'Fractions & decimals', grade: 'Grades 3–8', range: [3, 8], group: 'school', icon: '½', description: 'Fractions, decimals, percentages and equivalent values.' },
  { id: 'geometry', name: 'Geometry', grade: 'Grades 3–10', range: [3, 10], group: 'school', icon: '△', description: 'Perimeter, area, angles, triangles and geometric relationships.' },
  { id: 'ratios', name: 'Ratios & proportions', grade: 'Grades 5–9', range: [5, 9], group: 'school', icon: '∶', description: 'Rates, ratios, proportions, scale and percent relationships.' },
  { id: 'prealgebra', name: 'Pre-algebra', grade: 'Grades 6–8', range: [6, 8], group: 'school', icon: '□', description: 'Integers, variables, exponents and expressions.' },
  { id: 'algebra', name: 'Algebra', grade: 'Grades 7–12', range: [7, 12], group: 'school', icon: 'x²', description: 'Equations, functions, expressions and quadratic relationships.' },
  { id: 'statistics', name: 'Statistics', grade: 'Grades 6–12', range: [6, 12], group: 'school', icon: '▥', description: 'Mean, median, spread and data interpretation.' },
  { id: 'probability', name: 'Probability', grade: 'Grades 7–12', range: [7, 12], group: 'school', icon: '◌', description: 'Chance, outcomes, counting and probability.' },
  { id: 'coordinate', name: 'Coordinate geometry', grade: 'Grades 8–12', range: [8, 12], group: 'school', icon: '⌖', description: 'The coordinate plane, distance, midpoint and slope.' },
  { id: 'trigonometry', name: 'Trigonometry', grade: 'Grades 9–12', range: [9, 12], group: 'school', icon: 'θ', description: 'Sine, cosine, tangent, angles and identities.' },
  { id: 'precalculus', name: 'Precalculus', grade: 'Grades 11–12', range: [11, 12], group: 'school', icon: 'f(x)', description: 'Functions, sequences, transformations and limits foundations.' },
  { id: 'limits', name: 'Limits', grade: 'Calculus I', range: [13, 13], group: 'advanced', icon: 'lim', description: 'Limits, continuity and evaluating functions near a point.' },
  { id: 'derivatives', name: 'Derivatives', grade: 'Calculus I', range: [13, 13], group: 'advanced', icon: 'd/dx', description: 'Differentiation, rates of change and tangent slopes.' },
  { id: 'integrals', name: 'Integrals', grade: 'Calculus I–II', range: [13, 14], group: 'advanced', icon: '∫', description: 'Antiderivatives and definite integrals.' },
  { id: 'series', name: 'Sequences & series', grade: 'Calculus II', range: [14, 14], group: 'advanced', icon: 'Σ', description: 'Sequences, arithmetic series and summation.' },
  { id: 'vectors', name: 'Vectors & 3D', grade: 'Calculus III', range: [15, 15], group: 'advanced', icon: '→', description: 'Vectors, components, dot products and 3D geometry.' },
  { id: 'multivariable', name: 'Partial derivatives', grade: 'Calculus III', range: [15, 15], group: 'advanced', icon: '∂', description: 'Multivariable functions and partial derivatives.' },
  { id: 'multiple-integrals', name: 'Multiple integrals', grade: 'Calculus III', range: [15, 15], group: 'advanced', icon: '∬', description: 'Double integrals over simple rectangular regions.' },
  { id: 'vector-calculus', name: 'Vector calculus', grade: 'Calculus III', range: [15, 15], group: 'advanced', icon: '∇', description: 'Vector fields, divergence and related operations.' }
];

const GENERATORS = [
  { id: 'prime-choice', min: 3, max: 7, topics: ['numbers'], make: () => {
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
    const correct = choice(primes);
    const pool = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28, 30];
    const options = [correct];
    while (options.length < 4) { const n = choice(pool); if (!options.includes(n)) options.push(n); }
    options.sort((a, b) => a - b);
    return { ...p('Which of the following numbers is prime?', correct, 'Numbers & operations', 'prime-choice'), options };
  }},
  { id: 'proof-even', min: 9, max: 12, topics: ['algebra'], make: () => {
    const m = ri(2, 9), n = ri(2, 9);
    return { ...p(`In a proof that the sum of two even integers is even, let a = 2m and b = 2n. Which line correctly expresses their sum?`, `a + b = 2(m + n)`, 'Algebraic proof', 'proof-even'), options: [`a + b = 2(m + n)`, `a + b = 2m + n`, `a + b = m + n + 1`, `a + b = 2mn`] };
  }},
  { id: 'addition', min: 1, max: 3, topics: ['numbers'], make: level => {
    const max = level <= 1.5 ? 10 : level < 2.5 ? 30 : 150;
    const a = ri(1, max), b = ri(1, max);
    return p(`What is ${a} + ${b}?`, a + b, 'Numbers & operations', 'addition', `Add the two numbers.`);
  }},
  { id: 'subtraction', min: 1, max: 4, topics: ['numbers'], make: level => {
    const max = level < 2 ? 15 : level < 3 ? 60 : 250;
    const a = ri(2, max), b = ri(1, a);
    return p(`What is ${a} − ${b}?`, a - b, 'Numbers & operations', 'subtraction', 'Subtract the second number from the first.');
  }},
  { id: 'multiplication', min: 2, max: 5, topics: ['numbers'], make: level => {
    const limit = level < 3 ? 10 : level < 4 ? 15 : 30;
    const a = ri(2, limit), b = ri(2, limit);
    return p(`Calculate: ${a} × ${b}`, a * b, 'Numbers & operations', 'multiplication');
  }},
  { id: 'division', min: 3, max: 6, topics: ['numbers'], make: level => {
    const divisor = ri(2, level < 4 ? 9 : 15), quotient = ri(2, level < 4 ? 12 : 30);
    return p(`Calculate: ${divisor * quotient} ÷ ${divisor}`, quotient, 'Numbers & operations', 'division');
  }},
  { id: 'order', min: 4, max: 8, topics: ['numbers', 'prealgebra'], make: () => {
    const a = ri(2, 12), b = ri(2, 10), c = ri(2, 8);
    return p(`Evaluate using the correct order of operations: ${a} + ${b} × ${c}`, a + b * c, 'Order of operations', 'order');
  }},
  { id: 'fraction-add', min: 3, max: 8, topics: ['fractions'], make: () => {
    const a = ri(1, 6), b = ri(2, 9), c = ri(1, 6), d = ri(2, 9);
    return p(`Compute: ${a}/${b} + ${c}/${d}`, a / b + c / d, 'Fractions', 'fraction-add', 'Enter a fraction or decimal.');
  }},
  { id: 'fraction-multiply', min: 4, max: 8, topics: ['fractions'], make: () => {
    const a = ri(1, 7), b = ri(2, 9), c = ri(1, 7), d = ri(2, 9);
    return p(`Compute: ${a}/${b} × ${c}/${d}`, (a / b) * (c / d), 'Fractions', 'fraction-multiply', 'Enter a fraction or decimal.');
  }},
  { id: 'decimal', min: 4, max: 7, topics: ['fractions'], make: () => {
    const a = ri(10, 999) / 100, b = ri(10, 999) / 100;
    return p(`Calculate: ${a.toFixed(2)} + ${b.toFixed(2)}`, Number((a + b).toFixed(2)), 'Decimals', 'decimal');
  }},
  { id: 'percentage', min: 5, max: 9, topics: ['fractions', 'ratios'], make: () => {
    const pct = choice([5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75]);
    const base = ri(2, 20) * 10;
    return p(`Find ${pct}% of ${base}.`, base * pct / 100, 'Percentages', 'percentage');
  }},
  { id: 'ratio', min: 5, max: 9, topics: ['ratios'], make: () => {
    const a = ri(2, 8), b = ri(2, 9), scale = ri(2, 7);
    return p(`The ratio of red to blue tiles is ${a}:${b}. If there are ${a * scale} red tiles, how many blue tiles are there?`, b * scale, 'Ratios & proportions', 'ratio');
  }},
  { id: 'linear', min: 7, max: 12, topics: ['algebra', 'prealgebra'], make: () => {
    const a = ri(1, 3), x = ri(-3, 3), b = ri(-4, 4), c = a * x + b;
    const sx = 29, sy = 5.2, ox = 170, oy = 105;
    const path = Array.from({ length: 41 }, (_, i) => { const vx = -5 + i * .25, vy = a * vx + b; return `${i ? 'L' : 'M'}${ox + vx*sx},${oy - vy*sy}`; }).join(' ');
    const ix = ox + x*sx, iy = oy - c*sy;
    const visual = `<div class="diagram-caption">The intersection of the two lines gives the solution.</div><svg viewBox="0 0 340 210" role="img" aria-label="Graph of y equals ax plus b and the horizontal line y equals c"><g>${Array.from({length:11},(_,i)=>`<line x1="${25+i*29}" y1="12" x2="${25+i*29}" y2="198" class="graph-gridline"/><line x1="25" y1="${12+i*18.6}" x2="315" y2="${12+i*18.6}" class="graph-gridline"/>`).join('')}</g><line x1="25" y1="${oy}" x2="315" y2="${oy}" class="graph-axis"/><line x1="${ox}" y1="12" x2="${ox}" y2="198" class="graph-axis"/><path d="${path}" class="graph-function-line"/><line x1="25" y1="${iy}" x2="315" y2="${iy}" class="diagram-guide"/><circle cx="${ix}" cy="${iy}" r="5" class="graph-user-point"/></svg>`;
    return { ...p(`Solve for x: ${a}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b} = ${c}`, x, 'Linear equations', 'linear', 'Enter the value of x.'), visual };
  }},
  { id: 'exponent', min: 6, max: 11, topics: ['prealgebra', 'algebra'], make: () => {
    const base = ri(2, 5), exp = ri(2, 4);
    return p(`Evaluate: ${base}^${exp}`, Math.pow(base, exp), 'Exponents', 'exponent');
  }},
  { id: 'root', min: 7, max: 11, topics: ['prealgebra', 'algebra'], make: () => {
    const n = ri(2, 16);
    return p(`Evaluate: √${n * n}`, n, 'Radicals', 'root');
  }},
  { id: 'rectangle', min: 3, max: 9, topics: ['geometry'], make: () => {
    const a = ri(3, 18), b = ri(2, 15);
    const visualSpec = { type: 'geometry', caption: 'Rectangle · dimensions are labeled', shapes: [{ type: 'rect', x: 88, y: 55, width: 244, height: 150, labels: [{ x: 210, y: 43, text: `${a} units` }, { x: 345, y: 135, text: `${b} units`, anchor: 'start' }] }] };
    return { ...p(`A rectangle has a length of ${a} units and a width of ${b} units. What is its area?`, a * b, 'Geometry', 'rectangle', 'Give your answer in square units.'), visualSpec };
  }},
  { id: 'triangle-area', min: 4, max: 10, topics: ['geometry'], make: () => {
    const base = ri(4, 16), height = ri(3, 12);
    const visualSpec = { type: 'geometry', caption: 'Triangle · perpendicular height shown with a dashed altitude', shapes: [{ type: 'polygon', points: [[70,215],[350,215],[210,65]] }, { type: 'line', x1: 210, y1: 65, x2: 210, y2: 215, labels: [{ x: 225, y: 145, text: `h = ${height}`, anchor: 'start' }] }, { type: 'line', x1: 70, y1: 226, x2: 350, y2: 226, labels: [{ x: 210, y: 246, text: `base = ${base}` }] }] };
    return { ...p(`Find the area of a triangle with base ${base} units and perpendicular height ${height} units.`, base * height / 2, 'Triangle geometry', 'triangle-area', 'Give your answer in square units.'), visualSpec };
  }},
  { id: 'circle-area', min: 6, max: 10, topics: ['geometry'], make: () => {
    const r = ri(2, 9);
    const visualSpec = { type: 'geometry', caption: 'Circle · radius from the center to the circumference', shapes: [{ type: 'circle', cx: 210, cy: 145, r: 92, radiusLine: { x1: 210, y1: 145, x2: 302, y2: 145, label: `r = ${r}`, labelX: 258, labelY: 132 } }] };
    return { ...p(`A circle has radius ${r} units. Find its exact area in terms of π.`, r * r * Math.PI, 'Circle geometry', 'circle-area', 'Enter your answer using π.'), visualSpec, answerMode: 'pi-coefficient', answerCoefficient: r * r };
  }},
  { id: 'triangle-angle', min: 5, max: 10, topics: ['geometry'], make: () => {
    const a = ri(25, 85), b = ri(25, 90 - a), c = 180 - a - b;
    const visualSpec = { type: 'geometry', caption: 'Triangle · the three interior angles add to 180°', shapes: [{ type: 'polygon', points: [[74,218],[346,218],[165,55]], labels: [{ x: 96, y: 198, text: `${a}°`, anchor: 'start' }, { x: 322, y: 198, text: `${b}°`, anchor: 'end' }, { x: 168, y: 88, text: '?' }] }] };
    return { ...p(`The two labeled interior angles of a triangle are ${a}° and ${b}°. Find the third interior angle.`, c, 'Angles', 'triangle-angle'), visualSpec };
  }},
  { id: 'plot-point', min: 8, max: 12, topics: ['coordinate'], make: () => {
    const x = ri(-8, 8), y = ri(-8, 8);
    return { ...p(`Plot the point P(${x}, ${y}) on the coordinate plane below.`, `${x},${y}`, 'Coordinate geometry', 'plot-point'), plotTask: { x, y } };
  }},
  { id: 'line-graph-value', min: 8, max: 12, topics: ['coordinate', 'algebra'], make: () => {
    const m = choice([-3, -2, -1, 1, 2, 3]), b = ri(-5, 5), x = ri(-4, 4), y = m * x + b;
    const visualSpec = { type: 'graph', caption: 'Linear function · read the value from the graph', xMin: -5, xMax: 5, yMin: -10, yMax: 10, xStep: 1, yStep: 2, functions: [{ kind: 'line', a: m, b, label: `y = ${m}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}` }] };
    return { ...p(`The graph represents a line with equation y = ${m}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}. Find y when x = ${x}.`, y, 'Linear functions', 'line-graph-value'), visualSpec };
  }},
  { id: 'statistics-chart', min: 6, max: 12, topics: ['statistics'], make: () => {
    const values = Array.from({length:5},()=>ri(2,14));
    const avg = values.reduce((a,b)=>a+b,0)/values.length;
    const visualSpec = { type: 'bar-chart', caption: 'Bar chart · compare the five values', values, labels: ['1','2','3','4','5'] };
    return { ...p(`Find the mean of the five values shown in the bar chart.`, avg, 'Statistics', 'statistics-chart', `Read values 1 through 5 from the bar chart: ${values.join(', ')}.`), visualSpec };
  }},
  { id: 'distance', min: 8, max: 12, topics: ['coordinate', 'geometry'], make: () => {
    const x1 = ri(-5, 5), y1 = ri(-5, 5), dx = ri(1, 6), dy = ri(1, 6);
    const x2 = x1 + choice([-1, 1]) * dx, y2 = y1 + choice([-1, 1]) * dy;
    const visualSpec = { type: 'graph', caption: 'Coordinate plane · segment AB', xMin: -10, xMax: 10, yMin: -10, yMax: 10, functions: [], points: [{ x: x1, y: y1, label: 'A' }, { x: x2, y: y2, label: 'B' }], segments: [{ points: [[x1,y1],[x2,y2]] }] };
    return { ...p(`Find the distance between A(${x1}, ${y1}) and B(${x2}, ${y2}).`, Math.sqrt(dx * dx + dy * dy), 'Coordinate geometry', 'distance', 'Enter an exact radical or a decimal.'), visualSpec };
  }},
  { id: 'graph-read', min: 8, max: 12, topics: ['coordinate'], make: () => {
    const x = ri(-5, 5) || 3, y = ri(-5, 5) || -2;
    const visualSpec = { type: 'graph', caption: 'Read the coordinates of the plotted point P', xMin: -6, xMax: 6, yMin: -6, yMax: 6, xStep: 1, yStep: 1, points: [{ x, y, label: 'P' }] };
    return { ...p('On the coordinate plane, what is the y-coordinate of point P?', y, 'Graph interpretation', 'graph-read', 'Read the vertical coordinate of the marked point.'), visualSpec };
  }},
  { id: 'slope', min: 8, max: 12, topics: ['coordinate', 'algebra'], make: () => {
    const x1 = ri(-6, 5), y1 = ri(-6, 5), dx = ri(1, 7), dy = ri(-7, 7) || 2;
    const visualSpec = { type: 'graph', caption: 'The line passes through the two marked points', xMin: -10, xMax: 10, yMin: -10, yMax: 10, points: [{ x: x1, y: y1, label: 'A' }, { x: x1 + dx, y: y1 + dy, label: 'B' }], segments: [{ points: [[x1,y1],[x1+dx,y1+dy]] }] };
    return { ...p(`Find the slope of the line through (${x1}, ${y1}) and (${x1 + dx}, ${y1 + dy}).`, dy / dx, 'Coordinate geometry', 'slope', 'Enter the slope as a fraction or decimal.'), visualSpec };
  }},
  { id: 'mean', min: 6, max: 12, topics: ['statistics'], make: () => {
    const values = Array.from({ length: 4 }, () => ri(2, 20));
    return p(`Find the mean of: ${values.join(', ')}.`, values.reduce((s, n) => s + n, 0) / values.length, 'Statistics', 'mean');
  }},
  { id: 'probability', min: 7, max: 12, topics: ['probability'], make: () => {
    const red = ri(2, 8), blue = ri(2, 8), total = red + blue;
    return p(`A bag contains ${red} red counters and ${blue} blue counters. One counter is selected at random. What is the probability of selecting red?`, red / total, 'Probability', 'probability', 'Enter a fraction or decimal.');
  }},
  { id: 'trig', min: 9, max: 12, topics: ['trigonometry'], make: () => {
    const angle = choice([30, 45, 60]);
    const values = { 30: 0.5, 45: Math.SQRT1_2, 60: Math.sqrt(3) / 2 };
    const visualSpec = { type: 'unit-circle', angleDeg: angle, caption: `Unit circle · ${angle}°` };
    return { ...p(`Evaluate the sine of ${angle}°.`, values[angle], 'Trigonometry', 'trig', 'Enter an exact value or decimal.'), visualSpec };
  }},
  { id: 'rectangle-perimeter', min: 3, max: 8, topics: ['geometry'], make: () => {
    const length = ri(4, 18), width = ri(2, 12);
    const visualSpec = { type: 'geometry', caption: 'A rectangle · perimeter is the total distance around the boundary', shapes: [{ type: 'rect', x: 88, y: 58, width: 244, height: 150, labels: [{ x: 210, y: 45, text: `${length} cm` }, { x: 345, y: 137, text: `${width} cm`, anchor: 'start' }] }] };
    return { ...p(`A rectangle is ${length} cm long and ${width} cm wide. Find its perimeter.`, 2 * (length + width), 'Geometry · perimeter', 'rectangle-perimeter', 'Give your answer in centimeters.'), visualSpec };
  }},
  { id: 'circle-circumference', min: 6, max: 10, topics: ['geometry'], make: () => {
    const r = ri(2, 12);
    const visualSpec = { type: 'geometry', caption: 'Circle · the marked segment is the radius', shapes: [{ type: 'circle', cx: 210, cy: 145, r: 92, radiusLine: { x1: 210, y1: 145, x2: 302, y2: 145, label: `r = ${r} cm`, labelX: 255, labelY: 132 } }] };
    return { ...p(`Find the exact circumference of a circle with radius ${r} cm.`, 2 * r * Math.PI, 'Geometry · circles', 'circle-circumference', 'Enter an expression in terms of π or a decimal approximation.'), visualSpec, answerMode: 'pi-coefficient', answerCoefficient: 2 * r };
  }},
  { id: 'polygon-interior-angle', min: 8, max: 12, topics: ['geometry'], make: () => {
    const sides = choice([5,6,7,8,9,10,12]), angle = (sides - 2) * 180 / sides;
    const points = Array.from({length:sides},(_,i)=>[210+112*Math.cos(-Math.PI/2+i*2*Math.PI/sides),140+112*Math.sin(-Math.PI/2+i*2*Math.PI/sides)]);
    const visualSpec = { type: 'geometry', caption: `Regular ${sides}-sided polygon · all sides and interior angles are equal`, shapes: [{ type: 'polygon', points, labels: [{ x: 210, y: 146, text: `${sides} sides` }] }] };
    return { ...p(`Find the measure of each interior angle of a regular ${sides}-sided polygon.`, angle, 'Geometry · polygons', 'polygon-interior-angle', 'Give your answer in degrees.'), visualSpec };
  }},
  { id: 'right-triangle-hypotenuse', min: 7, max: 10, topics: ['geometry'], make: () => {
    const a = choice([3,4,5,6,8,9,12]), b = choice([4,5,8,9,12]), hyp = Math.sqrt(a*a+b*b);
    const scale = 220 / Math.max(a,b), basePx = a * scale, heightPx = b * scale, left = 92, bottom = 218, right = left + basePx, top = bottom - heightPx;
    const visualSpec = { type: 'geometry', caption: 'Right triangle · the small square marks the 90° angle', shapes: [{ type: 'polygon', points: [[left,bottom],[right,bottom],[right,top]], labels: [{ x: (left+right)/2, y: bottom+22, text: `${a} units` }, { x: right+12, y: (top+bottom)/2, text: `${b} units`, anchor: 'start' }, { x: (left+right)/2-8, y: (top+bottom)/2-8, text: 'c = ?' }] }, { type: 'polyline', points: [[right-16,bottom],[right-16,bottom-16],[right,bottom-16]] }] };
    return { ...p(`A right triangle has legs ${a} and ${b} units. Find the hypotenuse.`, hyp, 'Geometry · Pythagorean theorem', 'right-triangle-hypotenuse', 'Enter an exact radical or a decimal.'), visualSpec };
  }},
  { id: 'graph-line-plot', min: 8, max: 12, topics: ['coordinate'], make: () => {
    const m = choice([-2,-1,1,2]), b = ri(-2,2);
    return { ...p(`Plot two points that lie on the line y = ${m}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}, then submit the graph.`, `${m},${b}`, 'Coordinate geometry · graph construction', 'graph-line-plot', 'Choose two distinct integer-coordinate points on the line.'), graphTask: { kind: 'line', m, b, xMin: -5, xMax: 5, yMin: -10, yMax: 10, requiredPoints: 2 } };
  }},
  { id: 'quadratic-vertex-read', min: 10, max: 12, topics: ['coordinate','algebra','precalculus'], make: () => {
    const a = choice([-2,-1,1,2]), h = ri(-3,3), k = ri(-4,4);
    const visualSpec = { type: 'graph', caption: 'Quadratic function · identify the vertex', xMin: -5, xMax: 5, yMin: -10, yMax: 10, xStep: 1, yStep: 2, functions: [{ kind: 'quadratic', a, b: -2*a*h, c: a*h*h+k, label: 'parabola' }], points: [{ x: h, y: k, label: 'Vertex' }] };
    return { ...p(`What is the vertex of y = ${a}(x ${h < 0 ? '+ ' + Math.abs(h) : '− ' + h})² ${k < 0 ? '− ' + Math.abs(k) : '+ ' + k}?`, `${h},${k}`, 'Graph interpretation · quadratics', 'quadratic-vertex-read', 'Enter the coordinates as x,y.'), visualSpec, answerMode: 'coordinate-pair' };
  }},
  { id: 'unit-circle-coordinate', min: 9, max: 12, topics: ['trigonometry'], make: () => {
    const angle = choice([0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330]);
    const rad = angle*Math.PI/180, exactX = Math.cos(rad), exactY = Math.sin(rad);
    const visualSpec = { type: 'unit-circle', angleDeg: angle, caption: 'Unit circle · read the horizontal and vertical coordinates' };
    return { ...p(`On the unit circle, what is the y-coordinate of the point at ${angle}°?`, exactY, 'Trigonometry · unit circle', 'unit-circle-coordinate', 'Enter an exact value or decimal.'), visualSpec };
  }},
  { id: 'histogram-total-frequency', min: 7, max: 12, topics: ['statistics'], make: () => {
    const values = Array.from({length:7},()=>ri(1,12));
    const counts = Array.from({length:6},(_,i)=>values.filter(v=>v>=i*2+1&&v<=i*2+2).length);
    const visualSpec = { type: 'histogram', caption: 'Histogram · each bar represents one two-value interval', frequencies: counts, labels: ['1–2','3–4','5–6','7–8','9–10','11–12'] };
    return { ...p('How many data values are represented altogether in the histogram?', values.length, 'Statistics · frequency distributions', 'histogram-total-frequency', 'Add the frequencies of all the intervals.'), visualSpec };
  }},
  { id: 'supplementary-angle-diagram', min: 5, max: 9, topics: ['geometry'], make: () => {
    const a = ri(25,155), b = 180-a;
    const visualSpec = { type: 'geometry', caption: 'Adjacent angles on a straight line are supplementary', shapes: [{ type: 'line', x1: 48, y1: 165, x2: 372, y2: 165 }, { type: 'line', x1: 210, y1: 165, x2: 110, y2: 48, labels: [{ x: 123, y: 132, text: `${a}°` }] }, { type: 'line', x1: 210, y1: 165, x2: 304, y2: 48, labels: [{ x: 288, y: 132, text: '?' }] }], angles: [{ cx: 210, cy: 165, r: 35, startDeg: 180, endDeg: 130 }, { cx: 210, cy: 165, r: 35, startDeg: 50, endDeg: 0 }] };
    return { ...p(`Two adjacent angles form a straight line. One angle is ${a}°. Find the other angle.`, b, 'Geometry · angle relationships', 'supplementary-angle-diagram'), visualSpec };
  }},
  { id: 'reflection-coordinate-grid', min: 8, max: 10, topics: ['geometry','coordinate'], make: () => {
    const x = ri(1,4), y = ri(1,4), x2 = x, y2 = -y;
    const visualSpec = { type: 'graph', caption: 'A point and its reflection across the x-axis', xMin: -5, xMax: 5, yMin: -5, yMax: 5, xStep: 1, yStep: 1, points: [{x,y,label:'A'},{x:x2,y:y2,label:"A′"}], segments: [{points:[[x,y],[x2,y2]]}] };
    return { ...p(`Point A(${x}, ${y}) is reflected across the x-axis. What are the coordinates of A′?`, `${x2},${y2}`, 'Geometry · transformations', 'reflection-coordinate-grid', 'A reflection across the x-axis changes the sign of the y-coordinate.'), visualSpec, answerMode: 'coordinate-pair' };
  }},
  { id: 'number-line-inequality', min: 6, max: 10, topics: ['prealgebra','algebra'], make: () => {
    const boundary = ri(-5,5), greater = Math.random() < .5, answer = greater ? `x > ${boundary}` : `x < ${boundary}`;
    const visualSpec = { type: 'number-line', caption: 'Number line · an open circle excludes the boundary; the arrow continues indefinitely', min: -8, max: 8, step: 1, intervals: [{ from: greater ? boundary : -8, to: greater ? 8 : boundary, openStart: greater, openEnd: !greater, leftRay: !greater, rightRay: greater }] };
    return { ...p('Which inequality is represented by the number line?', answer, 'Algebra · inequalities', 'number-line-inequality'), visualSpec, options: [answer, greater ? `x ≥ ${boundary}` : `x ≤ ${boundary}`, greater ? `x < ${boundary}` : `x > ${boundary}`, `x = ${boundary}`] };
  }},
  { id: 'box-plot-iqr', min: 8, max: 12, topics: ['statistics'], make: () => {
    const min=ri(0,4), q1=min+ri(1,4), median=q1+ri(1,4), q3=median+ri(1,4), max=q3+ri(1,5), iqr=q3-q1;
    const visualSpec = { type: 'box-plot', caption: 'Box-and-whisker plot · use the first and third quartiles', min, max, fiveNumberSummary: { min, q1, median, q3, max } };
    return { ...p('Find the interquartile range (IQR) represented by the box plot.', iqr, 'Statistics · quartiles', 'box-plot-iqr', 'IQR = Q3 − Q1.'), visualSpec };
  }},
  { id: 'scatter-correlation', min: 8, max: 12, topics: ['statistics'], make: () => {
    const positive = Math.random() < .5, trend = choice([1,1.5,2]), points = Array.from({length:8},(_,i)=>({x:i-3.5,y:(positive?trend:-trend)*(i-3.5)+ri(-1,1)}));
    const answer = positive ? 'positive' : 'negative';
    const visualSpec = { type: 'scatter', caption: 'Scatter plot · describe the overall direction of association', xMin: -5, xMax: 5, yMin: -8, yMax: 8, xStep: 1, yStep: 2, points };
    return { ...p('What is the direction of the overall association in the scatter plot?', answer, 'Statistics · scatter plots', 'scatter-correlation'), visualSpec, options: ['positive','negative','no clear association'] };
  }},
  { id: 'solid-prism-volume', min: 8, max: 12, topics: ['geometry'], make: () => {
    const l=ri(3,12), w=ri(2,9), h=ri(2,8);
    const visualSpec = { type: 'solid', kind: 'cuboid', caption: 'Rectangular prism · dimensions are shown beside the solid', labels: [{ x: 210, y: 265, text: `length = ${l}` }, { x: 324, y: 175, text: `width = ${w}`, anchor: 'start' }, { x: 84, y: 150, text: `height = ${h}`, anchor: 'end' }] };
    return { ...p(`Find the volume of a rectangular prism with length ${l}, width ${w}, and height ${h}.`, l*w*h, 'Geometry · 3D solids', 'solid-prism-volume', 'Give your answer in cubic units.'), visualSpec };
  }},
  { id: 'quadratic-discriminant', min: 10, max: 12, topics: ['algebra'], make: () => {
    const a = choice([1, 1, 2, 3]), b = ri(-7, 7), c = ri(-6, 6);
    const visualSpec = { type: 'graph', caption: 'Quadratic graph · the x-axis intersections correspond to real roots', xMin: -5, xMax: 5, yMin: -12, yMax: 18, xStep: 1, yStep: 5, functions: [{ kind: 'quadratic', a, b, c, label: 'y = ax² + bx + c' }] };
    return { ...p(`For ${a}x² ${b < 0 ? '− ' + Math.abs(b) + 'x' : '+ ' + b + 'x'} ${c < 0 ? '− ' + Math.abs(c) : '+ ' + c} = 0, find the discriminant.`, b * b - 4 * a * c, 'Quadratic equations', 'quadratic-discriminant'), visualSpec };
  }},
  { id: 'function', min: 11, max: 13, topics: ['precalculus', 'algebra'], make: () => {
    const a = ri(-5, 6) || 2, b = ri(-8, 8), x = ri(-4, 5);
    const visualSpec = { type: 'graph', caption: 'Linear function · the marked input maps to its function value', xMin: -5, xMax: 5, yMin: -12, yMax: 12, xStep: 1, yStep: 2, functions: [{ kind: 'line', a, b, label: 'f(x)' }], points: [{ x, y: a*x+b, label: `(${x}, f(${x}))` }] };
    return { ...p(`If f(x) = ${a}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}, find f(${x}).`, a * x + b, 'Functions', 'function'), visualSpec };
  }},
  { id: 'limit', min: 13, max: 13, topics: ['limits'], make: () => {
    const a = ri(-3, 4) || 2, b = ri(-8, 9), x = ri(-4, 5);
    return p(`Evaluate: limₓ→${x} (${a}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}).`, a * x + b, 'Limits · Calculus I', 'limit');
  }},
  { id: 'derivative', min: 13, max: 13, topics: ['derivatives'], make: () => {
    const a = ri(1, 3), n = ri(2, 4), x = ri(-2, 2);
    const f = t => a * Math.pow(t, n), slope = a * n * Math.pow(x, n - 1), y0 = f(x);
    const curveMax = Math.max(8, a * Math.pow(3, n)), curveMin = n % 2 ? -curveMax : 0;
    const tangentIntercept = y0 - slope * x;
    const visualSpec = { type: 'graph', caption: `Function and tangent line at x = ${x}`, xMin: -3, xMax: 3, yMin: curveMin, yMax: curveMax, xStep: 1, yStep: Math.max(1, Math.ceil((curveMax-curveMin)/6)), functions: [{ kind: 'polynomial', coefficients: Array.from({length:n+1},(_,i)=>i===n?a:0), label: 'f(x)' }, { kind: 'line', a: slope, b: tangentIntercept, label: 'tangent' }], points: [{ x, y: y0, label: 'P' }] };
    return { ...p(`Let f(x) = ${a}x^${n}. Find f′(${x}).`, a * n * Math.pow(x, n - 1), 'Derivatives · Calculus I', 'derivative'), visualSpec };
  }},
  { id: 'integral', min: 13, max: 14, topics: ['integrals'], make: () => {
    const a = ri(1, 3), n = ri(1, 3), low = ri(0, 2), high = low + ri(1, 3);
    const value = a * (Math.pow(high, n + 1) - Math.pow(low, n + 1)) / (n + 1);
    const ymax = Math.max(2, a * Math.pow(high, n) * 1.25);
    const coefficients = Array.from({length:n+1},(_,i)=>i===n?a:0);
    const visualSpec = { type: 'graph', caption: `Shaded area under the curve from x = ${low} to x = ${high}`, xMin: 0, xMax: high + 1, yMin: 0, yMax: ymax, xStep: 1, yStep: Math.max(1, Math.ceil(ymax/5)), functions: [{ kind: 'polynomial', coefficients, label: 'f(x)' }], shadedAreas: [{ function: { kind: 'polynomial', coefficients }, from: low, to: high, baseline: 0 }] };
    return { ...p(`Evaluate the definite integral: ∫ from ${low} to ${high} of ${a}x^${n} dx.`, value, 'Definite integrals · Calculus II', 'integral', 'Enter an exact fraction or decimal.'), visualSpec };
  }},
  { id: 'series', min: 14, max: 14, topics: ['series'], make: () => {
    const first = ri(1, 10), diff = ri(2, 6), terms = ri(4, 10);
    return p(`Find the sum of the first ${terms} terms of the arithmetic sequence ${first}, ${first + diff}, ${first + 2 * diff}, …`, terms * (2 * first + (terms - 1) * diff) / 2, 'Sequences & series · Calculus II', 'series');
  }},
  { id: 'dot-product', min: 15, max: 15, topics: ['vectors'], make: () => {
    const a = [ri(-5, 5), ri(-5, 5), ri(-5, 5)], b = [ri(-5, 5), ri(-5, 5), ri(-5, 5)];
    return p(`Find the dot product of u = ⟨${a.join(', ')}⟩ and v = ⟨${b.join(', ')}⟩.`, a.reduce((sum, n, i) => sum + n * b[i], 0), 'Vectors · Calculus III', 'dot-product');
  }},
  { id: 'partial', min: 15, max: 15, topics: ['multivariable'], make: () => {
    const a = ri(1, 4), b = ri(-4, 4), c = ri(1, 3), x = ri(-3, 4), y = ri(-3, 4);
    const visualSpec = { type: 'surface-3d', kind: 'cross-term', a, b, c, caption: 'Surface of the multivariable quadratic function f(x,y)' };
    return { ...p(`For f(x,y) = ${a}x² ${b < 0 ? '− ' + Math.abs(b) + 'xy' : '+ ' + b + 'xy'} + ${c}y², find ∂f/∂x at (${x}, ${y}).`, 2 * a * x + b * y, 'Partial derivatives · Calculus III', 'partial'), visualSpec };
  }},
  { id: 'double-integral', min: 15, max: 15, topics: ['multiple-integrals'], make: () => {
    const k = ri(1, 7), x1 = ri(0, 2), x2 = x1 + ri(1, 4), y1 = ri(0, 2), y2 = y1 + ri(1, 4);
    return p(`Evaluate ∬R ${k} dA over the rectangle ${x1} ≤ x ≤ ${x2}, ${y1} ≤ y ≤ ${y2}.`, k * (x2 - x1) * (y2 - y1), 'Multiple integrals · Calculus III', 'double-integral');
  }},
  { id: 'divergence', min: 15, max: 15, topics: ['vector-calculus'], make: () => {
    const a = ri(-4, 5), b = ri(-4, 5), c = ri(-4, 5);
    return p(`For F(x,y,z) = ⟨${a}x, ${b}y, ${c}z⟩, find div F.`, a + b + c, 'Vector calculus · Calculus III', 'divergence');
  }},
  { id: 'word-distance', min: 4, max: 9, topics: ['numbers', 'ratios'], make: () => {
    const speed = ri(20, 85), hours = ri(2, 5);
    return p(`A bus travels at a constant speed of ${speed} km/h for ${hours} hours. How far does it travel?`, speed * hours, 'Word problems', 'word-distance', 'Give your answer in kilometers.');
  }}
];

function p(question, answer, category, generator, context = '') {
  return { question, answer, category, generator, context, topicId: generatorTopic(generator) };
}
function generatorTopic(id) {
  const found = GENERATORS.find(g => g.id === id);
  return found ? found.topics[0] : 'numbers';
}
function ri(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function choice(items) { return items[Math.floor(Math.random() * items.length)]; }
function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
function levelLabel(level) {
  if (level >= 15) return 'Calculus III';
  if (level >= 14) return 'Calculus II';
  if (level >= 13) return 'Calculus I';
  const grade = Math.max(1, Math.min(12, Math.floor(level)));
  const part = Math.round((level - grade) * 10);
  return part > 0 ? `Grade ${grade}.${part}` : `Grade ${grade}`;
}
function getTopic(id) { return TOPICS.find(t => t.id === id) || TOPICS[0]; }
function makeProblem(level, topicId = null) {
  let candidates = GENERATORS.filter(g => level >= g.min && level <= g.max);
  if (topicId) {
    candidates = candidates.filter(g => g.topics.includes(topicId));
  } else {
    const weak = TOPICS.filter(t => {
      const record = state.topicStats[t.id];
      return record && record.attempts >= 2 && record.mastery < 55 && level >= t.range[0] && level <= t.range[1];
    });
    if (weak.length && Math.random() < .32) {
      const weakId = choice(weak).id;
      const weakCandidates = candidates.filter(g => g.topics.includes(weakId));
      if (weakCandidates.length) candidates = weakCandidates;
    }
  }
  if (!candidates.length && topicId) candidates = GENERATORS.filter(g => g.topics.includes(topicId));
  if (!candidates.length) candidates = GENERATORS.filter(g => level >= g.min && level <= g.max);
  if (!candidates.length) candidates = GENERATORS.filter(g => g.max <= 12 && g.min <= Math.ceil(level));
  const generator = choice(candidates);
  const result = generator.make(level);
  result.level = level;
  result.topicId = topicId || result.topicId;
  result.topicName = getTopic(result.topicId).name;
  result.id = `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
  return result;
}

function freshState() {
  return {
    profileName: 'Guest', placed: false, level: 1,
    stats: { solved: 0, attempted: 0, correctFirst: 0, wrongTotal: 0, currentStreak: 0, bestStreak: 0, lastSolvedDate: null, correctRun: 0 },
    topicStats: {}, history: [],
    daily: { date: localDateKey(), completed: 0, correct: 0, topicId: null, complete: false },
    unlimited: { topicIndex: 0, currentAttempts: 0, currentCorrect: 0, mastered: [], started: false },
    skips: { date: localDateKey(), used: 0 }, sound: false
  };
}
function localDateKey() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = type => parts.find(part => part.type === type)?.value || '00';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!parsed || typeof parsed !== 'object') return freshState();
    const base = freshState();
    return {
      ...base, ...parsed,
      stats: { ...base.stats, ...(parsed.stats || {}) },
      topicStats: parsed.topicStats || {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, MAX_HISTORY) : [],
      daily: { ...base.daily, ...(parsed.daily || {}) },
      unlimited: { ...base.unlimited, ...(parsed.unlimited || {}) },
      skips: { ...base.skips, ...(parsed.skips || {}) }
    };
  } catch { return freshState(); }
}
let state = loadState();
let currentProblem = null;
let session = null;
let solvedCurrent = false;
let currentHadWrong = false;
let currentRetryUsed = false;
let currentAttemptRecorded = false;
let selectedPlotPoint = null;
let selectedGraphPoints = [];
let mathField = null;
let answerPreviewTimer = null;
let selectedChoice = null;
let placementCorrectCount = 0;
let toastTimer = null;
let modalAction = null;
let soundContext = null;
let sketch = { pages: [{ strokes: [], undo: [], redo: [] }], pageIndex: 0, tool: 'pen', color: '#f5f7fa', size: 4, opacity: 22, paper: 'grid', activeStroke: null, pointer: null, lastPoint: null };

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { showToast('Storage is full. Export your progress to keep a backup.'); }
}
function ensureSkipDate() {
  if (state.skips.date !== localDateKey()) state.skips = { date: localDateKey(), used: 0 };
  if (!state.daily || state.daily.date !== localDateKey()) state.daily = { date: localDateKey(), completed: 0, correct: 0, topicId: null, complete: false };
}
function skipsLeft() { ensureSkipDate(); return Math.max(0, 3 - state.skips.used); }
function accuracy() {
  const count = state.stats.correctFirst + state.stats.wrongTotal;
  return count ? Math.round(state.stats.correctFirst / count * 100) : null;
}
function updateCurriculumPilotUI() {
  const engine = window.MathIbaBAOQuestionEngine;
  if (!engine) return;
  const coverage = engine.coverage();
  const label = $('#curriculum-coverage-label');
  const target = $('#curriculum-target-label');
  const fill = $('#curriculum-coverage-fill');
  if (label) label.textContent = `${coverage.implementedTemplates} templates implemented · ${coverage.implementedTopics} of ${coverage.topicCount} topic packs`;
  if (target) target.textContent = `${coverage.plannedTemplates.toLocaleString()} total templates planned across the catalog. Only completed, tested packs are counted as implemented.`;
  if (fill) fill.style.width = `${coverage.topicCount ? coverage.implementedTopics / coverage.topicCount * 100 : 0}%`;
}

function updateUI() {
  ensureSkipDate();
  const level = state.placed ? levelLabel(state.level) : 'Placement needed';
  $('#header-level').textContent = level;
  $('#home-level').textContent = state.placed ? levelLabel(state.level) : '—';
  $('#home-level-caption').textContent = state.placed ? 'Adaptive level · keeps adjusting' : 'Complete placement to begin';
  $('#level-track-fill').style.width = `${state.placed ? ((state.level % 1) * 100) : 0}%`;
  $('#home-solved').textContent = state.stats.solved;
  $('#home-accuracy').textContent = accuracy() === null ? '—' : `${accuracy()}%`;
  $('#home-streak').textContent = state.stats.currentStreak;
  $('#skip-count').textContent = `${skipsLeft()} left`;
  $('#skip-pips').innerHTML = Array.from({ length: 3 }, (_, i) => `<span class="${i < state.skips.used ? 'used' : ''}"></span>`).join('');
  $('#today-date').textContent = new Date().toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric' });
  $('#placement-card').hidden = state.placed;
  $('#adaptive-start').textContent = state.placed ? 'Start adaptive session →' : 'Start placement run →';
  $('#progress-level-value').textContent = state.placed ? levelLabel(state.level) : 'Not placed';
  $('#progress-level-sub').textContent = state.placed ? 'Your adaptive level rises as your accuracy and consistency improve.' : 'Complete a placement run to establish your starting level.';
  $('#progress-level-fill').style.width = state.placed ? `${Math.min(100, state.level / 15 * 100)}%` : '0%';
  $('#metric-solved').textContent = state.stats.solved;
  $('#metric-accuracy').textContent = accuracy() === null ? '—' : `${accuracy()}%`;
  $('#metric-streak').textContent = state.stats.currentStreak;
  $('#profile-name').value = state.profileName || 'Guest';
  $('#profile-button').textContent = (state.profileName || 'G').trim().charAt(0).toUpperCase() || 'G';
  $('#sound-setting').checked = !!state.sound;
  $('#sound-toggle').classList.toggle('is-on', !!state.sound);
  $('#history-count').textContent = `${state.history.length} of ${MAX_HISTORY} records`;
  const dailyPct = Math.min(100, state.daily.completed / 15 * 100);
  $('#daily-progress-fill').style.width = `${dailyPct}%`;
  $('#daily-progress-label').textContent = `${state.daily.completed} / 15 completed`;
  const suggestedTopic = state.daily.topicId ? getTopic(state.daily.topicId) : getDailyTopic();
  $('#daily-topic-label').textContent = suggestedTopic ? suggestedTopic.name : 'Daily topic';
  $('#daily-complete-note').hidden = !state.daily.complete;
  $('#start-daily').disabled = state.daily.complete;
  $('#start-daily').textContent = state.daily.complete ? 'Daily session complete ✓' : (state.daily.completed ? 'Resume daily session →' : 'Start daily session →');
  $('#daily-review').hidden = !state.daily.complete;
  $('#daily-review').textContent = state.daily.complete ? `Practice ${suggestedTopic.name} again →` : 'Continue practicing today’s topic →';
  const currentUnlimitedTopic = TOPICS[Math.min(state.unlimited.topicIndex, TOPICS.length - 1)];
  $('#unlimited-current').textContent = state.unlimited.topicIndex >= TOPICS.length ? 'All current topic tracks mastered' : `Next topic · ${currentUnlimitedTopic.name} · ${state.unlimited.currentAttempts}/12 attempts`;
  renderMastery();
  renderHistory();
  renderAchievements();
  renderTopics();
  renderRetain();
  updateCurriculumPilotUI();
}

function renderTopicPreviews() {
  const list = ['numbers', 'fractions', 'algebra', 'trigonometry'].map(getTopic);
  $('#topic-preview-grid').innerHTML = list.map(t => `
    <button class="topic-card" data-topic="${t.id}"><span class="topic-arrow">↗</span><span class="topic-symbol">${t.icon}</span><strong>${t.name}</strong><small>${t.grade}</small></button>
  `).join('');
}
function renderTopics(filter = 'all') {
  const topics = TOPICS.filter(t => filter === 'all' || t.group === filter);
  $('#topics-grid').innerHTML = topics.map(t => {
    const stat = state.topicStats[t.id];
    const mastery = stat ? Math.round(stat.mastery) : 0;
    return `<button class="topic-track-card" data-topic="${t.id}">
      <div class="topic-track-top"><span class="topic-track-icon">${t.icon}</span><span class="topic-grade">${t.grade}</span></div>
      <strong>${t.name}</strong><p>${t.description}</p>
      <div class="topic-track-bottom"><span>${stat ? `${stat.attempts} attempts` : 'Ready to practice'}</span><b>${stat ? `${mastery}% mastery` : 'Start →'}</b></div>
    </button>`;
  }).join('');
}
function renderRetain() {
  const needsWork = TOPICS.filter(topic => {
    const record = state.topicStats[topic.id];
    return record && record.attempts > 0 && (record.mastery < 70 || record.wrong > 0);
  }).sort((a, b) => (state.topicStats[a.id].mastery || 0) - (state.topicStats[b.id].mastery || 0)).slice(0, 9);
  $('#retain-summary-title').textContent = needsWork.length ? `${needsWork.length} topic${needsWork.length === 1 ? '' : 's'} in your review queue.` : 'Nothing to review yet.';
  $('#retain-summary-copy').textContent = needsWork.length ? 'Start with the topics where your current mastery is lowest. Retain practice never changes your Unlimited Mode topic position.' : 'As you solve problems, topics and mistakes will appear here.';
  $('#retain-topics-grid').innerHTML = needsWork.length ? needsWork.map(topic => {
    const stat = state.topicStats[topic.id];
    return `<button class="topic-track-card" data-topic="${topic.id}"><div class="topic-track-top"><span class="topic-track-icon">${topic.icon}</span><span class="topic-grade">${topic.grade}</span></div><strong>${topic.name}</strong><p>${topic.description}</p><div class="topic-track-bottom"><span>${stat.wrong} missed · ${stat.attempts} attempts</span><b>${Math.round(stat.mastery)}% mastery · Review →</b></div></button>`;
  }).join('') : '<div class="empty-state">Your Retain topics will appear here after you have tried some problems.</div>';
  const mistakes = state.history.filter(item => ['incorrect', 'unknown'].includes(item.result)).slice(0, 8);
  $('#retain-mistakes').innerHTML = mistakes.length ? mistakes.map(item => `<div class="history-item"><span class="history-status wrong">×</span><div class="history-main"><strong>${escapeHTML(item.question)}</strong><small>${escapeHTML(item.category)} · ${escapeHTML(item.level)}</small></div><div class="history-answer">${item.result === 'unknown' ? 'I don’t know' : `Entry: ${escapeHTML(item.answer || '—')}`}<button class="text-button retain-practice" data-topic="${escapeHTML(item.topicId || 'numbers')}">Practice topic →</button></div></div>`).join('') : '<div class="empty-state">No missed questions recorded yet.</div>';
}

function renderMastery() {
  const entries = Object.entries(state.topicStats).filter(([, s]) => s.attempts > 0).sort((a, b) => b[1].mastery - a[1].mastery).slice(0, 8);
  if (!entries.length) { $('#mastery-list').innerHTML = '<p class="muted">Solve problems to build your topic profile.</p>'; return; }
  $('#mastery-list').innerHTML = entries.map(([id, record]) => `<div class="mastery-row"><span class="mastery-name">${getTopic(id).name}</span><div class="mastery-track"><span style="width:${Math.round(record.mastery)}%"></span></div><span class="mastery-score">${Math.round(record.mastery)}%</span></div>`).join('');
}
function renderHistory() {
  if (!state.history.length) { $('#history-list').innerHTML = '<div class="empty-state">No problems yet. Your solved and attempted questions will appear here.</div>'; return; }
  $('#history-list').innerHTML = state.history.map(item => {
    const skipped = item.result === 'skipped';
    const wrong = item.result === 'incorrect';
    const status = skipped ? '↷' : wrong ? '×' : '✓';
    const answerLabel = skipped ? 'Skipped' : wrong ? `Your entry: ${escapeHTML(item.answer || '—')}` : `Answer: ${escapeHTML(item.answer || '—')}`;
    return `<div class="history-item">
      <span class="history-status ${wrong ? 'wrong' : skipped ? 'skipped' : ''}">${status}</span>
      <div class="history-main"><strong>${escapeHTML(item.question)}</strong><small>${escapeHTML(item.category)} · ${escapeHTML(item.level)} · ${new Date(item.time).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small></div>
      <div class="history-answer">${answerLabel}</div>
    </div>`;
  }).join('');
}
function renderAchievements() {
  const items = [
    { icon: '✦', title: 'First solution', detail: 'Solve your first problem', test: state.stats.solved >= 1 },
    { icon: '◎', title: 'Ten completed', detail: 'Solve 10 problems', test: state.stats.solved >= 10 },
    { icon: '↗', title: 'Twenty-five solved', detail: 'Solve 25 problems', test: state.stats.solved >= 25 },
    { icon: '⌁', title: 'Five in a row', detail: 'Get 5 correct consecutively', test: state.stats.bestStreak >= 5 },
    { icon: '⌖', title: 'Topic explorer', detail: 'Try 5 different topics', test: Object.values(state.topicStats).filter(x => x.attempts > 0).length >= 5 },
    { icon: '∫', title: 'Calculus entry', detail: 'Complete a Calculus problem', test: state.history.some(x => x.result === 'correct' && x.level.startsWith('Calculus')) }
  ];
  $('#achievements-grid').innerHTML = items.map(item => `<div class="achievement-card ${item.test ? 'unlocked' : ''}"><div class="achievement-icon">${item.icon}</div><strong>${item.title}</strong><small>${item.detail}</small></div>`).join('');
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function showView(name) {
  if ($('#problem-screen').hidden === false) return;
  $$('.view').forEach(view => view.classList.toggle('active', view.id === `${name}-view`));
  $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.nav === name));
  window.location.hash = name === 'home' ? 'home' : name;
}
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300);
}
function showModal(title, copy, confirmText, action, danger = false) {
  $('#modal-title').textContent = title;
  $('#modal-copy').textContent = copy;
  $('#modal-confirm').textContent = confirmText;
  $('#modal-confirm').className = `button ${danger ? 'button-danger' : 'button-primary'}`;
  $('#modal-backdrop').hidden = false;
  modalAction = action;
}
function closeModal() { $('#modal-backdrop').hidden = true; modalAction = null; }

function beginPlacement() {
  placementCorrectCount = 0;
  session = { mode: 'placement', index: 0, levels: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12] };
  launchProblem(makeProblem(session.levels[0]), false);
  $('#problem-track-label').textContent = 'Placement run · 1 of 10';
}
function beginAdaptive() {
  if (!state.placed) { beginPlacement(); return; }
  session = { mode: 'adaptive', topicId: null, index: 0 };
  launchProblem(makeProblem(state.level));
}
function topicLevel(topic) {
  return clamp(state.level || topic.range[0], topic.range[0], topic.range[1]);
}
function getDailyTopic() {
  const level = state.placed ? state.level : 1;
  const options = TOPICS.filter(topic => topic.range[0] <= level && topic.range[1] >= level && GENERATORS.some(gen => gen.topics.includes(topic.id) && gen.min <= level && gen.max >= level));
  if (!options.length) return TOPICS[0];
  const dayNumber = Math.floor(Date.parse(`${localDateKey()}T00:00:00+08:00`) / 86400000);
  return options[((dayNumber % options.length) + options.length) % options.length];
}
function beginDaily() {
  if (!state.placed) { beginPlacement(); showToast('Complete placement first. Daily Mode will use your assessed level.'); return; }
  ensureSkipDate();
  if (state.daily.complete || state.daily.completed >= 15) { showToast('Today’s Daily Mode is complete. Use Continue practicing or Unlimited Mode.'); return; }
  if (!state.daily.topicId) state.daily.topicId = getDailyTopic().id;
  saveState();
  session = { mode: 'daily', topicId: state.daily.topicId, index: state.daily.completed, startLevel: topicLevel(getTopic(state.daily.topicId)) };
  launchProblem(makeProblem(session.startLevel, session.topicId));
}
function beginDailyReview() {
  if (!state.daily.topicId) return;
  const topic = getTopic(state.daily.topicId);
  session = { mode: 'daily-review', topicId: topic.id, index: 0, startLevel: topicLevel(topic), topicLevel: topicLevel(topic) };
  launchProblem(makeProblem(session.startLevel, topic.id));
}
function beginUnlimited() {
  if (!state.placed) { beginPlacement(); showToast('Complete placement first. Unlimited Mode will start from your assessed level.'); return; }
  if (state.unlimited.topicIndex >= TOPICS.length) {
    state.unlimited = { topicIndex: 0, currentAttempts: 0, currentCorrect: 0, mastered: [], started: false };
  }
  if (!state.unlimited.started && state.unlimited.topicIndex === 0) {
    const startingIndex = TOPICS.findIndex(topic => topic.range[0] <= state.level && topic.range[1] >= state.level);
    state.unlimited.topicIndex = Math.max(0, startingIndex);
    state.unlimited.started = true;
  }
  saveState();
  const idx = Math.min(state.unlimited.topicIndex, TOPICS.length - 1);
  const topic = TOPICS[idx];
  const level = Math.max(topic.range[0], Math.min(topic.range[1], state.level));
  session = { mode: 'unlimited', topicId: topic.id, index: state.unlimited.currentAttempts, startLevel: level };
  launchProblem(makeProblem(level, topic.id));
}
function beginTopic(topicId) {
  const topic = getTopic(topicId);
  const startLevel = state.placed ? clamp(state.level, topic.range[0], topic.range[1]) : Math.max(topic.range[0], 1);
  session = { mode: 'topic', topicId, index: 0, startLevel, topicLevel: startLevel };
  launchProblem(makeProblem(startLevel, topicId));
}

function beginCurriculumPilot() {
  const engine = window.MathIbaBAOQuestionEngine;
  const catalogTopic = engine?.catalog?.sections?.[0]?.topics?.[0];
  if (!engine || !catalogTopic) { showToast('The offline curriculum generator could not be loaded.'); return; }
  session = { mode: 'curriculum-topic', topicId: 'numbers', curriculumTopicId: catalogTopic.id, index: 0, startLevel: 1 };
  launchProblem(engine.generate(catalogTopic.id, { level: 1 }));
}

function nextCurriculumProblem() {
  const engine = window.MathIbaBAOQuestionEngine;
  if (!engine || !session?.curriculumTopicId) { showToast('This curriculum pack is unavailable.'); return; }
  session.index++;
  launchProblem(engine.generate(session.curriculumTopicId, { level: session.startLevel || 1 }));
}

function getMathFieldValue(format = 'latex') {
  if (!mathField) return '';
  const source = String(mathField.value || '');
  return format === 'ascii-math' ? latexToArithmetic(source) : source;
}

function insertIntoNativeMathField(text, cursorOffset = text.length) {
  if (!mathField) return;
  const start = Number.isInteger(mathField.selectionStart) ? mathField.selectionStart : mathField.value.length;
  const end = Number.isInteger(mathField.selectionEnd) ? mathField.selectionEnd : start;
  mathField.setRangeText(text, start, end, 'end');
  const caret = Math.min(start + cursorOffset, mathField.value.length);
  mathField.focus();
  mathField.setSelectionRange(caret, caret);
  mathField.dispatchEvent(new Event('input', { bubbles: true }));
}

function openProblemScreen() {
  $('#problem-screen').hidden = false;
  if (currentProblem?.options) $('#choice-options .choice-option')?.focus({ preventScroll: true });
  else if (!currentProblem?.plotTask) { /* Keep focus under the user's control. */ }
}
function launchProblem(problem, resetSketch = true) {
  currentProblem = problem;
  solvedCurrent = false;
  currentHadWrong = false;
  currentRetryUsed = false;
  currentAttemptRecorded = false;
  selectedChoice = null;
  selectedPlotPoint = null;
  selectedGraphPoints = [];
  if (resetSketch) resetSketchWorkspace();
  $('#next-actions').hidden = true;
  $('#answer-feedback').textContent = '';
  $('#answer-feedback').className = 'answer-feedback';
  if (mathField) { mathField.value = ''; mathField.readOnly = false; }
  updateLatexPreview();
  $('#math-command-search').value = '';
  $('#math-command-suggestions').hidden = true;
  $('#latex-preview').hidden = true;
  $('#submit-answer').disabled = false;
  $('#submit-answer').hidden = false;
  $('#skip-problem').hidden = false;
  $('#dont-know').hidden = false;
  $('#problem-question').innerHTML = questionToHTML(problem);
  $('#problem-context').textContent = problem.context || '';
  const sharedVisual = problem.visualSpec && window.MathIbaBAOVisuals ? window.MathIbaBAOVisuals.render(problem.visualSpec) : '';
  const visualMarkup = sharedVisual || problem.visual || '';
  $('#problem-visual').hidden = !visualMarkup;
  $('#problem-visual').innerHTML = visualMarkup;
  const choiceBox = $('#choice-options');
  choiceBox.hidden = !Array.isArray(problem.options);
  choiceBox.innerHTML = Array.isArray(problem.options) ? problem.options.map((option, index) => `<button class="choice-option" type="button" data-choice="${escapeHTML(option)}"><span class="choice-letter">${String.fromCharCode(65 + index)}</span><span>${escapeHTML(option)}</span></button>`).join('') : '';
  const isPlot = !!problem.plotTask || !!problem.graphTask;
  $('#graph-answer').hidden = !isPlot;
  if (isPlot) renderAnswerGraph();
  $('#answer-label').hidden = Array.isArray(problem.options) || isPlot;
  $('#math-editor-shell').hidden = Array.isArray(problem.options) || isPlot;
  $('#problem-category').textContent = problem.category;
  $('#problem-level-label').textContent = levelLabel(problem.level);
  $('#problem-difficulty').textContent = `Difficulty ${Math.max(1, Math.min(10, Math.round(problem.level % 1 ? 4 + problem.level % 1 * 5 : problem.level)))} / 10`;
  let countLabel = (session?.index || 0) + 1;
  if (session?.mode === 'daily') countLabel = state.daily.completed + 1;
  if (session?.mode === 'unlimited') countLabel = state.unlimited.currentAttempts + 1;
  $('#problem-number').textContent = `Problem ${String(countLabel).padStart(2, '0')}`;
  const modeLabels = {
    topic: `${getTopic(session.topicId).name} · Topic practice`,
    'curriculum-topic': 'Counting and Number Recognition · Curriculum pilot',
    'daily-review': `${getTopic(session.topicId).name} · Daily review`,
    daily: `Daily Mode · ${getTopic(session.topicId).name}`,
    unlimited: `Unlimited Mode · ${getTopic(session.topicId).name}`,
    placement: `Placement run · ${session.index + 1} of 10`,
    adaptive: 'Adaptive progression'
  };
  $('#problem-track-label').textContent = modeLabels[session?.mode] || 'Mathematics practice';
  if (session?.mode === 'daily') $('#problem-progress-bar').style.width = `${Math.min(100, state.daily.completed / 15 * 100)}%`;
  else if (session?.mode === 'unlimited') $('#problem-progress-bar').style.width = `${Math.min(100, state.unlimited.currentAttempts / 12 * 100)}%`;
  else $('#problem-progress-bar').style.width = session?.mode === 'placement' ? `${(session.index + 1) / 10 * 100}%` : '0%';
  updateProblemSkips();
  if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([$('#problem-question'), $('#problem-visual')]).catch(() => {});
  openProblemScreen();
}
function questionToHTML(problem) {
  if (problem.latexQuestion) return `${escapeHTML(problem.prompt || '')} <span class="question-math">\\(${problem.latexQuestion}\\)</span>`;
  let text = escapeHTML(problem.question || 'Solve the problem.');
  const inline = expression => `\\(${expression}\\)`;
  const protectedMath = [];
  const holdMath = expression => {
    const token = `__MATHIBABAO_TEX_${protectedMath.length}__`;
    protectedMath.push(expression);
    return token;
  };

  // Protect longer formulas first so later text substitutions cannot split them.
  text = text
    .replace(/∫ from (\d+) to (\d+) of (\d+)x\^(\d+) dx/g, (_, low, high, a, n) => holdMath(String.raw`\int_{${low}}^{${high}} ${a}x^{${n}}\,dx`))
    .replace(/∬R\s*(\d+)\s*dA/g, (_, k) => holdMath(String.raw`\iint_R ${k}\,dA`))
    .replace(/∂f\/∂x/g, () => holdMath(String.raw`\frac{\partial f}{\partial x}`))
    .replace(/limₓ→(-?\d+)\s*\(([^)]+)\)/g, (_, x, expr) => holdMath(String.raw`\lim_{x\to ${x}}\left(${expr.replace(/−/g, '-')}\right)`))
    .replace(/Solve for x:\s*(-?\d+)x\s*([+\-−]\s*\d+)?\s*=\s*(-?\d+)/i, (_, a, b = '', c) => `Solve for x: ${holdMath(`${a}x${b.replace(/−/g, '-') }=${c}`)}`)
    .replace(/If f\(x\)\s*=\s*([^,]+),\s*find/i, (_, expr) => `If ${holdMath(`f(x)=${expr.replace(/−/g, '-')}`)}, find`)
    .replace(/Let f\(x\)\s*=\s*([^.]+)\./i, (_, expr) => `Let ${holdMath(`f(x)=${expr.replace(/−/g, '-')}`)}.`);

  // Numeric expressions, fractions, roots, powers, angles, points and vector notation.
  text = text.replace(/(?<![\w])(-?\d+(?:\.\d+)?(?:\s*(?:[+−\-×÷*/]|:)\s*-?\d+(?:\.\d+)?)+)(?![\w])/g, match => {
    const tex = match
      .replace(/(\d+)\s*\/\s*(\d+)/g, String.raw`\frac{$1}{$2}`)
      .replace(/×/g, String.raw`\times `)
      .replace(/÷/g, String.raw`\div `)
      .replace(/−/g, '-');
    return inline(tex);
  });
  text = text.replace(/√(\d+)/g, (_, n) => inline(String.raw`\sqrt{${n}}`))
    .replace(/([a-zA-Z])\^(\d+)/g, (_, a, n) => inline(String.raw`${a}^{${n}}`))
    .replace(/(\d+)\^(\d+)/g, (_, a, n) => inline(String.raw`${a}^{${n}}`))
    .replace(/(sin|cos|tan)\((\d+)°\)/g, (_, fn, n) => inline(`\\${fn}(${n}^\\circ)`))
    .replace(/f′\((-?\d+)\)/g, (_, x) => inline(String.raw`f^{\prime}(${x})`))
    .replace(/\bx\s*=\s*(-?\d+)\b/g, (_, x) => inline(String.raw`x=${x}`))
    .replace(/(-?\d+)\s*≤\s*x\s*≤\s*(-?\d+),\s*(-?\d+)\s*≤\s*y\s*≤\s*(-?\d+)/g, (_, x1, x2, y1, y2) => inline(String.raw`${x1}\le x\le ${x2},\;${y1}\le y\le ${y2}`))
    .replace(/(\d+)%(?=\s|$)/g, (_, n) => inline(String.raw`${n}\%`))
    .replace(/([ABP])\((-?\d+),\s*(-?\d+)\)/g, (_, label, x, y) => inline(String.raw`${label}(${x},${y})`))
    .replace(/(?<![A-Za-z])\((-?\d+),\s*(-?\d+)\)/g, (_, x, y) => inline(String.raw`(${x},${y})`))
    .replace(/⟨([^⟩]+)⟩/g, (_, values) => inline(String.raw`\langle ${values} \rangle`));

  text = text.replace(/__MATHIBABAO_TEX_(\d+)__/g, (_, i) => inline(protectedMath[Number(i)]));
  return text;
}

function renderAnswerGraph() {
  const host = $('#answer-graph');
  const task = currentProblem?.graphTask;
  const spec = task
    ? { type: 'graph', xMin: task.xMin, xMax: task.xMax, yMin: task.yMin, yMax: task.yMax, xStep: 1, yStep: 2, caption: 'Coordinate plane · tap to plot two points' }
    : { type: 'graph', xMin: -10, xMax: 10, yMin: -10, yMax: 10, xStep: 1, yStep: 1, caption: 'Coordinate plane · place the requested point' };
  host.innerHTML = window.MathIbaBAOVisuals?.render(spec) || '';
  const svg = host.querySelector('svg');
  if (svg) {
    svg.dataset.xmin = String(spec.xMin); svg.dataset.xmax = String(spec.xMax);
    svg.dataset.ymin = String(spec.yMin); svg.dataset.ymax = String(spec.yMax);
    svg.classList.add('answer-graph-svg');
    const group = document.createElementNS('http://www.w3.org/2000/svg','g');
    group.setAttribute('id','graph-response-points'); svg.appendChild(group);
  }
  $('#plot-selection-label').textContent = task ? 'Tap two distinct points on the line.' : 'Tap the grid to place your point.';
}
function drawGraphResponse() {
  const svg = $('#answer-graph svg');
  const group = svg?.querySelector('#graph-response-points');
  if (!svg || !group) return;
  group.innerHTML = '';
  const bounds = { xMin: Number(svg.dataset.xmin), xMax: Number(svg.dataset.xmax), yMin: Number(svg.dataset.ymin), yMax: Number(svg.dataset.ymax) };
  const V = window.MathIbaBAOVisuals;
  const coords = selectedGraphPoints.map(point => V.projectGraphPoint(point.x, point.y, bounds));
  if (coords.length === 2) {
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    line.setAttribute('x1',coords[0].x); line.setAttribute('y1',coords[0].y); line.setAttribute('x2',coords[1].x); line.setAttribute('y2',coords[1].y); line.setAttribute('class','vm-response-line'); group.appendChild(line);
  }
  coords.forEach((point,index) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg','circle');
    circle.setAttribute('cx',point.x); circle.setAttribute('cy',point.y); circle.setAttribute('r','6'); circle.setAttribute('class','vm-response-point'); group.appendChild(circle);
    const label = document.createElementNS('http://www.w3.org/2000/svg','text');
    label.setAttribute('x',point.x+9); label.setAttribute('y',point.y-9); label.setAttribute('class','vm-response-label'); label.textContent = String.fromCharCode(65+index); group.appendChild(label);
  });
}

function updateProblemSkips() {
  $('#problem-skips').textContent = `${skipsLeft()} skips`;
  $('#skip-remaining').textContent = `${skipsLeft()} left`;
}

function closeProblem() {
  $('#problem-screen').hidden = true;
  $('#sketch-screen').hidden = true;
  session = null;
  currentProblem = null;
  resetSketchWorkspace();
  updateUI();
  showView('home');
}

function recordTopicResult(topicId, correct) {
  const record = state.topicStats[topicId] || { attempts: 0, correct: 0, wrong: 0, streak: 0, mastery: 0 };
  record.attempts++;
  if (correct) {
    record.correct++;
    record.streak++;
    record.mastery = clamp(record.mastery + Math.max(2, 6 - Math.floor(record.streak / 3)), 0, 100);
  } else {
    record.wrong++;
    record.streak = 0;
    record.mastery = clamp(record.mastery - 2, 0, 100);
  }
  state.topicStats[topicId] = record;
}
function recordHistory(problem, result, answer) {
  state.history.unshift({
    question: problem.question,
    generator: problem.generator || null,
    templateName: problem.templateName || null,
    curriculumTopicId: problem.curriculumTopicId || null,
    category: problem.category,
    topicId: problem.topicId,
    level: levelLabel(problem.level),
    result,
    answer: String(answer ?? ''),
    time: Date.now()
  });
  state.history = state.history.slice(0, MAX_HISTORY);
}
function recordFirstAttempt(isCorrect, answer) {
  if (currentAttemptRecorded) return;
  currentAttemptRecorded = true;
  state.stats.attempted++;
  if (isCorrect) {
    state.stats.correctFirst++;
    state.stats.currentStreak++;
    state.stats.bestStreak = Math.max(state.stats.bestStreak, state.stats.currentStreak);
    state.stats.correctRun++;
  } else {
    state.stats.wrongTotal++;
    state.stats.currentStreak = 0;
    state.stats.correctRun = 0;
    currentHadWrong = true;
  }
  recordTopicResult(currentProblem.topicId, isCorrect);
  if (session?.mode === 'daily') {
    state.daily.completed = Math.min(15, state.daily.completed + 1);
    if (isCorrect) state.daily.correct++;
  }
  if (session?.mode === 'unlimited') {
    state.unlimited.currentAttempts++;
    if (isCorrect) state.unlimited.currentCorrect++;
  }
  if (session?.mode === 'placement' && isCorrect) placementCorrectCount++;
}
function showCompletedResult(isCorrect, detail) {
  solvedCurrent = true;
  if (mathField) mathField.readOnly = true;
  $('#submit-answer').hidden = true;
  $('#skip-problem').hidden = true;
  $('#dont-know').hidden = true;
  $('#next-actions').hidden = false;
  $('#result-mark').textContent = isCorrect ? '✓' : '↻';
  $('#result-mark').classList.toggle('failed-mark', !isCorrect);
  $('#result-title').textContent = isCorrect ? (currentHadWrong ? 'Correct on retry.' : 'Correct.') : 'Recorded for Retain.';
  $('#correct-answer-note').textContent = detail;
  resetSketchWorkspace();
  saveState();
  updateUI();
}
function processIncorrect(answer) {
  if (!currentAttemptRecorded) {
    recordFirstAttempt(false, answer);
    recordHistory(currentProblem, 'incorrect', answer);
  }
  if (!currentRetryUsed) {
    currentRetryUsed = true;
    $('#answer-feedback').textContent = 'Not quite. You have one more attempt on this question.';
    $('#answer-feedback').className = 'answer-feedback wrong';
    if (mathField) mathField.focus();
    saveState(); updateUI(); playTone('wrong'); return;
  }
  $('#answer-feedback').textContent = 'That question is complete. The correct answer is shown below.';
  $('#answer-feedback').className = 'answer-feedback wrong';
  showCompletedResult(false, `Correct answer: ${formatAnswer(currentProblem.answer)}. Your topic stays active until mastery is reached.`);
  playTone('wrong');
}

function hasMasteredCurrentBand(grade) {
  const relevant = TOPICS.filter(topic => topic.range[0] <= grade && topic.range[1] >= grade);
  const required = grade <= 4 ? 1 : grade <= 8 ? 2 : grade <= 12 ? 3 : 2;
  const mastered = relevant.filter(topic => {
    const record = state.topicStats[topic.id];
    return record && record.attempts >= 4 && record.mastery >= 35;
  }).length;
  return mastered >= Math.min(required, relevant.length);
}

function processCorrect(answer) {
  const firstTry = !currentAttemptRecorded;
  if (firstTry) recordFirstAttempt(true, answer);
  solvedCurrent = true;
  state.stats.solved++;
  state.stats.lastSolvedDate = localDateKey();
  recordHistory(currentProblem, 'correct', answer);
  if (session?.mode === 'adaptive') {
    if (!currentHadWrong && state.stats.correctRun >= 3) {
      const step = state.stats.correctRun % 3 === 0 ? .35 : .15;
      const candidate = Number((state.level + step).toFixed(2));
      const currentGrade = Math.floor(state.level);
      if (Math.floor(candidate) > currentGrade && !hasMasteredCurrentBand(currentGrade)) state.level = Math.min(candidate, currentGrade + .95);
      else state.level = clamp(candidate, 1, 15);
    }
  } else if (session?.mode === 'topic' || session?.mode === 'daily-review') {
    session.topicLevel = clamp((session.topicLevel || session.startLevel) + (state.stats.currentStreak % 3 === 0 ? .25 : .08), getTopic(session.topicId).range[0], getTopic(session.topicId).range[1]);
  }
  const note = currentHadWrong
    ? `Correct answer: ${formatAnswer(currentProblem.answer)}. First-try accuracy still records the earlier mistake.`
    : `Answer: ${formatAnswer(currentProblem.answer)}.`;
  $('#answer-feedback').textContent = currentHadWrong ? 'Correct on your retry.' : 'Correct. Your answer has been recorded.';
  $('#answer-feedback').className = 'answer-feedback right';
  showCompletedResult(true, note);
  playTone('correct');
}
function completeAsUnknown() {
  if (!currentProblem || solvedCurrent) return;
  if (!currentAttemptRecorded) {
    recordFirstAttempt(false, 'I don’t know');
    recordHistory(currentProblem, 'unknown', 'I don’t know');
  }
  $('#answer-feedback').textContent = 'No problem. This topic is added to Retain.';
  $('#answer-feedback').className = 'answer-feedback';
  showCompletedResult(false, `Correct answer: ${formatAnswer(currentProblem.answer)}. This question was not counted as correct.`);
}
function completeDailySession() {
  state.daily.complete = true;
  saveState();
  $('#problem-screen').hidden = true;
  session = null; currentProblem = null;
  resetSketchWorkspace(); updateUI(); showView('home');
  showToast(`Daily Mode complete · ${state.daily.correct} first-try correct out of 15.`);
}
function unlimitedMasteryMet() {
  return state.unlimited.currentAttempts >= 12 && state.unlimited.currentCorrect / Math.max(1, state.unlimited.currentAttempts) >= .8;
}

function formatAnswer(value) {
  if (typeof value === 'string') return value;
  if (!Number.isFinite(value)) return String(value);
  return Number(value.toPrecision(8)).toString();
}
function checkAnswer() {
  if (!currentProblem || solvedCurrent) return;
  if (currentProblem.graphTask) {
    if (selectedGraphPoints.length < 2) { $('#answer-feedback').textContent = `Plot two distinct points first (${selectedGraphPoints.length}/2 selected).`; $('#answer-feedback').className = 'answer-feedback'; return; }
    const result = window.MathIbaBAOVisuals.checkLine(selectedGraphPoints, currentProblem.graphTask);
    if (!result.valid && result.reason === 'vertical-line') { $('#answer-feedback').textContent = 'The two points must have different x-coordinates.'; $('#answer-feedback').className = 'answer-feedback'; return; }
    if (!result.valid) { $('#answer-feedback').textContent = 'Please plot two valid points.'; $('#answer-feedback').className = 'answer-feedback'; return; }
    if (result.correct) processCorrect(selectedGraphPoints.map(point => `(${point.x}, ${point.y})`).join(' and '));
    else processIncorrect(selectedGraphPoints.map(point => `(${point.x}, ${point.y})`).join(' and '));
    return;
  }
  if (currentProblem.plotTask) {
    if (!selectedPlotPoint) { $('#answer-feedback').textContent = 'Plot a point on the coordinate plane first.'; $('#answer-feedback').className = 'answer-feedback'; return; }
    const isCorrect = selectedPlotPoint.x === currentProblem.plotTask.x && selectedPlotPoint.y === currentProblem.plotTask.y;
    if (isCorrect) processCorrect(`(${selectedPlotPoint.x}, ${selectedPlotPoint.y})`); else processIncorrect(`(${selectedPlotPoint.x}, ${selectedPlotPoint.y})`);
    return;
  }
  if (currentProblem.options) {
    if (selectedChoice === null) { $('#answer-feedback').textContent = 'Choose an option first.'; $('#answer-feedback').className = 'answer-feedback'; return; }
    const chosen = String(selectedChoice);
    const isCorrect = chosen === String(currentProblem.answer);
    if (isCorrect) processCorrect(chosen); else processIncorrect(chosen);
    return;
  }
  const field = mathField;
  if (!field) { $('#answer-feedback').textContent = 'The math editor is still loading. Refresh while online, then try again.'; $('#answer-feedback').className = 'answer-feedback wrong'; return; }
  const input = getMathFieldValue('latex').trim();
  if (!input) { $('#answer-feedback').textContent = 'Enter a mathematical answer first.'; $('#answer-feedback').className = 'answer-feedback'; return; }
  if (currentProblem.answerMode === 'coordinate-pair') {
    const parts = input.replace(/[()]/g, '').split(/[;,]/).map(part => evaluateMathInput(part.trim()));
    const expected = String(currentProblem.answer).split(',').map(Number);
    const valid = parts.length === 2 && parts.every(Number.isFinite) && expected.length === 2 && parts.every((value,index) => Math.abs(value-expected[index]) < 1e-8);
    if (valid) processCorrect(input); else processIncorrect(input);
    return;
  }
  const value = evaluateMathInput(input);
  if (value === null || !Number.isFinite(value)) {
    $('#answer-feedback').textContent = 'This checker currently evaluates numeric expressions, fractions, roots, powers, and common functions. This problem may need a different answer format.';
    $('#answer-feedback').className = 'answer-feedback wrong'; return;
  }
  const target = Number(currentProblem.answer);
  const isCorrect = Math.abs(value - target) <= Math.max(1e-8, Math.abs(target) * 1e-6);
  if (isCorrect) processCorrect(getMathFieldValue('latex')); else processIncorrect(getMathFieldValue('latex'));
}

function nextProblem() {
  if (!solvedCurrent) return;
  if (session?.mode === 'placement') {
    session.index++;
    if (session.index >= session.levels.length) {
      state.placed = true;
      state.level = clamp(Math.round(1 + placementCorrectCount * 1.1), 1, 12);
      saveState(); $('#problem-screen').hidden = true; session = null; currentProblem = null;
      resetSketchWorkspace(); updateUI(); showView('home'); showToast(`Placement complete · starting at ${levelLabel(state.level)}`); return;
    }
    launchProblem(makeProblem(session.levels[session.index])); return;
  }
  if (session?.mode === 'curriculum-topic') { nextCurriculumProblem(); return; }
  if (session?.mode === 'daily') {
    if (state.daily.completed >= 15) { completeDailySession(); return; }
    session.index = state.daily.completed;
    launchProblem(makeProblem(session.startLevel, session.topicId)); return;
  }
  if (session?.mode === 'unlimited') {
    if (unlimitedMasteryMet()) {
      const completedTopic = getTopic(session.topicId);
      if (!state.unlimited.mastered.includes(completedTopic.id)) state.unlimited.mastered.push(completedTopic.id);
      state.unlimited.topicIndex++;
      state.unlimited.currentAttempts = 0;
      state.unlimited.currentCorrect = 0;
      if (state.unlimited.topicIndex < TOPICS.length) {
        const nextTopic = TOPICS[state.unlimited.topicIndex];
        state.level = Math.max(state.level, nextTopic.range[0]);
        saveState(); updateUI();
        showToast(`${completedTopic.name} mastered · next: ${nextTopic.name}`);
        session.topicId = nextTopic.id;
        session.startLevel = clamp(state.level, nextTopic.range[0], nextTopic.range[1]);
        session.index = 0;
        launchProblem(makeProblem(session.startLevel, nextTopic.id)); return;
      }
      saveState(); completeUnlimitedJourney(); return;
    }
    session.index++;
    saveState(); updateUI();
    const level = clamp(Math.max(state.level, getTopic(session.topicId).range[0]), getTopic(session.topicId).range[0], getTopic(session.topicId).range[1]);
    launchProblem(makeProblem(level, session.topicId)); return;
  }
  if (session?.mode === 'topic' || session?.mode === 'daily-review') {
    session.index++;
    const topic = getTopic(session.topicId);
    const level = clamp(session.topicLevel || session.startLevel, topic.range[0], topic.range[1]);
    launchProblem(makeProblem(level, session.topicId)); return;
  }
  if (session?.mode === 'adaptive') {
    session.index++;
    launchProblem(makeProblem(state.level));
  }
}
function completeUnlimitedJourney() {
  $('#problem-screen').hidden = true; session = null; currentProblem = null;
  resetSketchWorkspace(); updateUI(); showView('home');
  showToast('All current MathIbaBAO topic tracks mastered. You can restart Unlimited Mode from the beginning.');
}
function skipProblem() {
  if (solvedCurrent) { nextProblem(); return; }
  if (skipsLeft() <= 0) { showToast('You have used all three skips for today.'); return; }
  state.skips.used++;
  recordHistory(currentProblem, 'skipped', 'Skipped');
  state.stats.currentStreak = 0; state.stats.correctRun = 0;
  saveState(); updateProblemSkips();
  if (session?.mode === 'placement') {
    session.index++;
    if (session.index >= session.levels.length) {
      state.placed = true; state.level = clamp(Math.round(1 + placementCorrectCount * 1.1), 1, 12);
      session = null; currentProblem = null; resetSketchWorkspace(); $('#problem-screen').hidden = true; updateUI(); showView('home');
      showToast(`Placement complete · ${levelLabel(state.level)}`); return;
    }
    launchProblem(makeProblem(session.levels[session.index]));
  } else if (session?.mode === 'curriculum-topic') {
    nextCurriculumProblem();
  } else if (session?.mode === 'daily') {
    launchProblem(makeProblem(session.startLevel, session.topicId));
  } else if (session?.mode === 'unlimited') {
    launchProblem(makeProblem(clamp(Math.max(state.level, getTopic(session.topicId).range[0]), getTopic(session.topicId).range[0], getTopic(session.topicId).range[1]), session.topicId));
  } else {
    const topicId = session?.topicId;
    const level = topicId ? clamp(session.topicLevel || session.startLevel, getTopic(topicId).range[0], getTopic(topicId).range[1]) : state.level;
    launchProblem(makeProblem(level, topicId));
  }
  updateUI();
}

// A small arithmetic parser; no eval() or dynamic code execution is used.
// Convert the subset of LaTeX used by the editor into safe arithmetic syntax.
// This is intentionally a small evaluator, not a general symbolic algebra system.
function readLatexGroup(source, openIndex) {
  if (source[openIndex] !== '{') return null;
  let depth = 0;
  for (let i = openIndex; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return { value: source.slice(openIndex + 1, i), end: i + 1 };
    }
  }
  return null;
}
function latexToArithmetic(source, depth = 0) {
  if (depth > 12) return '';
  let text = String(source || '').trim()
    .replace(/^\\\(|\\\)$/g, '')
    .replace(/\\(?:displaystyle|textstyle|left|right)\b/g, '')
    .replace(/\\(?:,|;|!|quad|qquad|enspace)/g, '')
    .replace(/\\(?:dfrac|tfrac)\b/g, '\\frac');

  // Handle nested fractions and radicals by balanced-group parsing.
  for (let guard = 0; guard < 40; guard++) {
    let matchIndex = text.indexOf('\\frac');
    if (matchIndex >= 0) {
      let i = matchIndex + 5;
      while (/\s/.test(text[i] || '')) i++;
      const numerator = readLatexGroup(text, i);
      if (!numerator) break;
      i = numerator.end;
      while (/\s/.test(text[i] || '')) i++;
      const denominator = readLatexGroup(text, i);
      if (!denominator) break;
      const replacement = `(${latexToArithmetic(numerator.value, depth + 1)})/(${latexToArithmetic(denominator.value, depth + 1)})`;
      text = text.slice(0, matchIndex) + replacement + text.slice(denominator.end);
      continue;
    }
    matchIndex = text.indexOf('\\sqrt');
    if (matchIndex >= 0) {
      let i = matchIndex + 5;
      let rootIndex = '';
      if (text[i] === '[') {
        const close = text.indexOf(']', i + 1);
        if (close > i) { rootIndex = text.slice(i + 1, close); i = close + 1; }
      }
      while (/\s/.test(text[i] || '')) i++;
      const radicand = readLatexGroup(text, i);
      if (!radicand) break;
      const inner = latexToArithmetic(radicand.value, depth + 1);
      const replacement = rootIndex === '3' ? `cbrt(${inner})` : `sqrt(${inner})`;
      text = text.slice(0, matchIndex) + replacement + text.slice(radicand.end);
      continue;
    }
    break;
  }

  text = text.replace(/\\log_\s*\{([^{}]+)\}\s*\(([^()]*)\)/g, '(log($2)/log($1))');
  text = text
    .replace(/\\(?:cdot|times)/g, '*').replace(/\\div/g, '/')
    .replace(/\\pi/g, 'pi').replace(/\\infty/g, 'inf')
    .replace(/\\(?:sin|cos|tan|abs|ln|log)\b/g, token => token.slice(1))
    .replace(/\\(?:leq?|geq?)\b/g, '')
    .replace(/\\(?:mathrm|text|operatorname)\s*\{([^{}]*)\}/g, '$1')
    .replace(/\\(?:,|;|!|quad|qquad)/g, '')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/\|([^|]+)\|/g, 'abs($1)')
    .replace(/[{}]/g, ch => ch === '{' ? '(' : ')')
    .replace(/\^\s*\(([^()]*)\)/g, '^($1)')
    .replace(/(\d)(?=pi|sqrt|cbrt|sin|cos|tan|abs|ln|log)/g, '$1*')
    .replace(/\)(?=\()/g, ')*');
  return text;
}

function evaluateMathInput(source) {
  let text = latexToArithmetic(source).toLowerCase()
    .replace(/,/g, '')
    .replace(/[×·]/g, '*').replace(/[÷]/g, '/')
    .replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt')
    .replace(/∞/g, 'inf').replace(/%/g, '/100')
    .replace(/\s+/g, '');
  text = text.replace(/^x=/, '').replace(/^f\([^)]*\)=/, '');
  text = text.replace(/(\d)(pi|sqrt|cbrt|sin|cos|tan|abs|ln|log)/g, '$1*$2').replace(/(\d)\(/g, '$1*(').replace(/(pi|\))(?=\d|\()/g, '$1*');
  const tokens = text.match(/(?:\d+(?:\.\d*)?|\.\d+)|(?:pi|sqrt|cbrt|sin|cos|tan|abs|ln|log|inf)|[a-z]+|[()+\-*/^]/g);
  if (!tokens || tokens.join('') !== text) return null;
  let pos = 0;
  const peek = () => tokens[pos];
  const take = () => tokens[pos++];
  function parseExpression() {
    let value = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = take(), next = parseTerm();
      value = op === '+' ? value + next : value - next;
    }
    return value;
  }
  function parseTerm() {
    let value = parseUnary();
    while (peek() === '*' || peek() === '/') {
      const op = take(), next = parseUnary();
      if (op === '/' && next === 0) throw new Error('division by zero');
      value = op === '*' ? value * next : value / next;
    }
    return value;
  }
  function parseUnary() {
    if (peek() === '+') { take(); return parseUnary(); }
    if (peek() === '-') { take(); return -parseUnary(); }
    return parsePower();
  }
  function parsePower() {
    let value = parsePrimary();
    if (peek() === '^') { take(); value = Math.pow(value, parseUnary()); }
    return value;
  }
  function parsePrimary() {
    const token = take();
    if (token === '(') {
      const value = parseExpression();
      if (take() !== ')') throw new Error('missing close paren');
      return value;
    }
    if (token === 'pi') return Math.PI;
    if (token === 'inf') return Infinity;
    if (['sqrt', 'cbrt', 'sin', 'cos', 'tan', 'abs', 'ln', 'log'].includes(token)) {
      let arg;
      if (peek() === '(') { take(); arg = parseExpression(); if (take() !== ')') throw new Error('missing close paren'); }
      else arg = parsePrimary();
      if (token === 'sqrt') return Math.sqrt(arg);
      if (token === 'cbrt') return Math.cbrt(arg);
      if (token === 'sin') return Math.sin(arg * Math.PI / 180);
      if (token === 'cos') return Math.cos(arg * Math.PI / 180);
      if (token === 'tan') return Math.tan(arg * Math.PI / 180);
      if (token === 'abs') return Math.abs(arg);
      if (token === 'ln') return Math.log(arg);
      if (token === 'log') return Math.log10(arg);
    }
    if (token && /^\d/.test(token) || token === '.') return Number(token);
    throw new Error('unexpected token');
  }
  try {
    const result = parseExpression();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return result;
  } catch { return null; }
}


const MATH_COMMANDS = [
  { terms: ['fraction', 'rational'], label: 'Fraction', hint: 'Numerator over denominator', latex: String.raw`\frac{}{}`, cursor: 6 },
  { terms: ['square root', 'root', 'radical'], label: 'Square root', hint: 'Radical with one placeholder', latex: String.raw`\sqrt{}`, cursor: 6 },
  { terms: ['cube root'], label: 'Cube root', hint: 'Indexed radical', latex: String.raw`\sqrt[3]{}`, cursor: 9 },
  { terms: ['exponent', 'power', 'superscript'], label: 'Exponent', hint: 'Superscript', latex: String.raw`^{}`, cursor: 2 },
  { terms: ['subscript', 'index'], label: 'Subscript', hint: 'Subscript', latex: String.raw`_{}`, cursor: 2 },
  { terms: ['integral', 'integration'], label: 'Integral', hint: 'Integral with bounds', latex: String.raw`\int_{}^{} `, cursor: 6 },
  { terms: ['summation', 'sum'], label: 'Summation', hint: 'Sigma with bounds', latex: String.raw`\sum_{}^{} `, cursor: 6 },
  { terms: ['product'], label: 'Product', hint: 'Product notation', latex: String.raw`\prod_{}^{} `, cursor: 7 },
  { terms: ['matrix'], label: 'Matrix', hint: 'Two-by-two matrix', latex: String.raw`\begin{bmatrix}{}&{}\\{}&{}\end{bmatrix}`, cursor: 16 },
  { terms: ['determinant'], label: 'Determinant', hint: 'Determinant bars', latex: String.raw`\begin{vmatrix}{}&{}\\{}&{}\end{vmatrix}`, cursor: 16 },
  { terms: ['derivative'], label: 'Derivative', hint: 'Ordinary derivative', latex: String.raw`\frac{d}{dx}`, cursor: 6 },
  { terms: ['partial derivative', 'partial'], label: 'Partial derivative', hint: 'Partial derivative operator', latex: String.raw`\frac{\partial}{\partial x}`, cursor: 6 },
  { terms: ['limit'], label: 'Limit', hint: 'Limit notation', latex: String.raw`\lim_{x\to } `, cursor: 11 },
  { terms: ['absolute value', 'modulus'], label: 'Absolute value', hint: 'Absolute-value bars', latex: String.raw`\left| \right|`, cursor: 7 },
  { terms: ['vector'], label: 'Vector', hint: 'Vector arrow', latex: String.raw`\vec{}`, cursor: 5 },
  { terms: ['pi'], label: 'Pi', hint: 'Greek pi', latex: String.raw`\pi`, cursor: 3 },
  { terms: ['theta'], label: 'Theta', hint: 'Greek theta', latex: String.raw`\theta`, cursor: 6 },
  { terms: ['infinity'], label: 'Infinity', hint: 'Infinity symbol', latex: String.raw`\infty`, cursor: 6 },
  { terms: ['logarithm', 'log'], label: 'Logarithm', hint: 'Log function', latex: String.raw`\log_{}()`, cursor: 6 },
  { terms: ['natural log', 'ln'], label: 'Natural logarithm', hint: 'Natural log', latex: String.raw`\ln()`, cursor: 4 },
  { terms: ['less than or equal'], label: 'Less than or equal', hint: 'Inequality sign', latex: String.raw`\leq`, cursor: 4 },
  { terms: ['greater than or equal'], label: 'Greater than or equal', hint: 'Inequality sign', latex: String.raw`\geq`, cursor: 4 },
  { terms: ['piecewise'], label: 'Piecewise function', hint: 'Cases structure', latex: String.raw`\begin{cases}{} & {}\\{} & {}\end{cases}`, cursor: 15 }
];
function updateMathCommandSuggestions() {
  const query = $('#math-command-search').value.trim().toLowerCase();
  const box = $('#math-command-suggestions');
  if (!query) { box.hidden = true; box.innerHTML = ''; return; }
  const found = MATH_COMMANDS.filter(item => item.terms.some(term => term.includes(query) || query.includes(term))).slice(0, 7);
  box.hidden = false;
  box.innerHTML = found.length ? found.map((item, i) => `<button type="button" class="math-command-item" data-command-index="${MATH_COMMANDS.indexOf(item)}"><span class="command-symbol">${escapeHTML(item.label)}</span><span class="command-hint">${escapeHTML(item.hint)}</span><kbd>${i + 1}</kbd></button>`).join('') : '<div class="no-command-match">No matching structure. Keep typing or use the math keyboard.</div>';
}
function insertMathCommand(item) {
  if (!mathField || !item) return;
  insertIntoNativeMathField(item.latex, item.cursor ?? item.latex.length);
  $('#math-command-search').value = '';
  $('#math-command-suggestions').hidden = true;
  updateLatexPreview();
}
function updateLatexPreview() {
  if (!mathField) return;
  const source = mathField.value || '';
  const rawPreview = $('#latex-preview');
  if (rawPreview && !rawPreview.hidden) rawPreview.textContent = source;
  const rendered = $('#answer-render-preview');
  if (!rendered) return;
  if (answerPreviewTimer) clearTimeout(answerPreviewTimer);
  if (!source.trim() || !window.MathJax?.typesetPromise) {
    rendered.hidden = true;
    rendered.textContent = '';
    return;
  }
  rendered.hidden = false;
  rendered.textContent = `\\(${source}\\)`;
  // Typeset only after the user pauses; MathJax work on every keystroke made
  // the old input feel unresponsive on lower-powered devices.
  answerPreviewTimer = setTimeout(() => {
    window.MathJax.typesetClear?.([rendered]);
    window.MathJax.typesetPromise([rendered]).catch(() => {});
  }, 320);
}
function moveToNextMathPlaceholder() {
  if (!mathField) return false;
  const value = mathField.value || '';
  const from = mathField.selectionEnd ?? value.length;
  const nextGroup = value.slice(from).search(/\{\s*\}|\(\s*\)/);
  if (nextGroup < 0) return false;
  const matchStart = from + nextGroup;
  const open = value[matchStart];
  const cursor = matchStart + 1;
  mathField.focus();
  mathField.setSelectionRange(cursor, cursor);
  return true;
}

function resetSketchWorkspace() {
  sketch = {
    pages: [{ strokes: [], undo: [], redo: [] }],
    pageIndex: 0, tool: 'pen', color: '#f5f7fa', size: 4,
    opacity: 22, paper: 'grid', activeStroke: null, pointer: null, lastPoint: null
  };
  $('#sketch-page-count').textContent = '1 page';
  renderSketchPageIndicator();
  if (!$('#sketch-screen').hidden) drawSketchPage();
}
function getSketchCanvas() { return $('#sketch-canvas'); }
function currentSketchPage() { return sketch.pages[sketch.pageIndex]; }
function renderStroke(ctx, stroke) {
  if (!stroke?.points?.length) return;
  const canvas = getSketchCanvas();
  ctx.save();
  ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
  ctx.globalAlpha = 1;
  ctx.strokeStyle = stroke.color || '#f5f7fa';
  ctx.fillStyle = stroke.color || '#f5f7fa';
  ctx.lineWidth = stroke.tool === 'eraser' ? stroke.size * 5 : stroke.size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const pts = stroke.points;
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x * canvas.width, pts[0].y * canvas.height, Math.max(1, ctx.lineWidth / 2), 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(pts[0].x * canvas.width, pts[0].y * canvas.height);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * canvas.width, pts[i].y * canvas.height);
    ctx.stroke();
  }
  ctx.restore();
}
function drawSketchPage() {
  const canvas = getSketchCanvas();
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const page = currentSketchPage();
  for (const stroke of page.strokes) renderStroke(ctx, stroke);
  $('#sketch-paper').dataset.paper = sketch.paper;
  $('#sketch-paper').classList.toggle('graph', sketch.paper === 'coordinate');
  $('#sketch-screen').style.setProperty('--sketch-opacity', sketch.opacity / 100);
  renderSketchPageIndicator();
}
function renderSketchPageIndicator() {
  const total = sketch.pages.length, current = sketch.pageIndex + 1;
  $('#sketch-page-label').textContent = `Page ${current} of ${total} · question stays visible`;
  $('#sketch-page-dots').textContent = `${current} / ${total}`;
  $('#sketch-page-count').textContent = `${total} ${total === 1 ? 'page' : 'pages'}`;
  $('#sketch-prev-page').disabled = sketch.pageIndex === 0;
  $('#sketch-next-page').disabled = sketch.pageIndex === total - 1;
}
function openSketch() {
  $('#sketch-screen').hidden = false;
  $('#pen-size').value = sketch.size;
  $('#sketch-opacity').value = sketch.opacity;
  $('#sketch-paper-style').value = sketch.paper;
  $('#sketch-screen').style.setProperty('--sketch-opacity', sketch.opacity / 100);
  drawSketchPage();
}
function closeSketch() {
  sketch.pointer = null;
  sketch.activeStroke = null;
  $('#sketch-screen').hidden = true;
}
function moveSketchPage(index) {
  sketch.pointer = null;
  sketch.activeStroke = null;
  sketch.pageIndex = clamp(index, 0, sketch.pages.length - 1);
  drawSketchPage();
}
function addSketchPage() {
  sketch.pages.splice(sketch.pageIndex + 1, 0, { strokes: [], undo: [], redo: [] });
  sketch.pageIndex++;
  drawSketchPage();
}
function deleteSketchPage() {
  if (sketch.pages.length === 1) { clearSketchPage(); return; }
  sketch.pages.splice(sketch.pageIndex, 1);
  sketch.pageIndex = Math.max(0, sketch.pageIndex - 1);
  drawSketchPage();
}
function undoSketch() {
  const page = currentSketchPage();
  const action = page.undo.pop();
  if (!action) return;
  if (action.type === 'stroke') {
    page.strokes.pop();
    page.redo.push(action);
  } else if (action.type === 'clear') {
    page.strokes = action.strokes.slice();
    page.redo.push({ type: 'clear' });
  }
  drawSketchPage();
}
function redoSketch() {
  const page = currentSketchPage();
  const action = page.redo.pop();
  if (!action) return;
  if (action.type === 'stroke') {
    page.strokes.push(action.stroke);
    page.undo.push(action);
  } else if (action.type === 'clear') {
    const previous = page.strokes.slice();
    page.strokes = [];
    page.undo.push({ type: 'clear', strokes: previous });
  }
  drawSketchPage();
}
function clearSketchPage() {
  const page = currentSketchPage();
  if (!page.strokes.length) return;
  page.undo.push({ type: 'clear', strokes: page.strokes.slice() });
  page.redo = [];
  page.strokes = [];
  drawSketchPage();
}
function setSketchTool(tool) {
  sketch.tool = tool;
  $$('.sketch-tool[data-tool]').forEach(button => button.classList.toggle('active', button.dataset.tool === tool));
  const canvas = getSketchCanvas();
  if (canvas) canvas.style.cursor = tool === 'eraser' ? 'cell' : 'crosshair';
}
function canvasPoint(event) {
  const canvas = getSketchCanvas();
  const rect = canvas.getBoundingClientRect();
  return {
    x: clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
    y: clamp((event.clientY - rect.top) / Math.max(1, rect.height), 0, 1)
  };
}
function startSketchPointer(event) {
  if ($('#sketch-screen').hidden || event.button > 0) return;
  event.preventDefault();
  const canvas = getSketchCanvas();
  try { canvas.setPointerCapture(event.pointerId); } catch {}
  const point = canvasPoint(event);
  sketch.pointer = event.pointerId;
  sketch.lastPoint = point;
  sketch.activeStroke = { tool: sketch.tool, color: sketch.color, size: sketch.size * 1.7, points: [point] };
  const ctx = canvas.getContext('2d', { alpha: true });
  renderStroke(ctx, sketch.activeStroke);
}
function moveSketchPointer(event) {
  if (sketch.pointer !== event.pointerId || !sketch.activeStroke) return;
  event.preventDefault();
  const canvas = getSketchCanvas(), ctx = canvas.getContext('2d', { alpha: true });
  const point = canvasPoint(event);
  const last = sketch.lastPoint;
  const stroke = sketch.activeStroke;
  const x1 = last.x * canvas.width, y1 = last.y * canvas.height;
  const x2 = point.x * canvas.width, y2 = point.y * canvas.height;
  ctx.save();
  ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.tool === 'eraser' ? stroke.size * 5 : stroke.size;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.restore();
  stroke.points.push(point);
  sketch.lastPoint = point;
}
function endSketchPointer(event) {
  if (sketch.pointer !== event.pointerId || !sketch.activeStroke) return;
  const page = currentSketchPage();
  page.strokes.push(sketch.activeStroke);
  page.undo.push({ type: 'stroke', stroke: sketch.activeStroke });
  if (page.undo.length > 120) page.undo.shift();
  page.redo = [];
  sketch.pointer = null;
  sketch.lastPoint = null;
  sketch.activeStroke = null;
}

function playTone(type) {
  if (!state.sound) return;
  try {
    soundContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = soundContext.createOscillator();
    const gain = soundContext.createGain();
    oscillator.connect(gain); gain.connect(soundContext.destination);
    oscillator.type = 'sine';
    oscillator.frequency.value = type === 'correct' ? 660 : 190;
    gain.gain.setValueAtTime(.035, soundContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, soundContext.currentTime + .12);
    oscillator.start(); oscillator.stop(soundContext.currentTime + .13);
  } catch { /* Audio is optional. */ }
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = `mathibabao-progress-${localDateKey()}.json`;
  document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  showToast('Progress backup exported.');
}
function importData(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || typeof parsed !== 'object' || !parsed.stats || !Array.isArray(parsed.history)) throw new Error('Invalid backup');
      const fresh = freshState();
      state = { ...fresh, ...parsed, stats: { ...fresh.stats, ...parsed.stats }, daily: { ...fresh.daily, ...(parsed.daily || {}) }, unlimited: { ...fresh.unlimited, ...(parsed.unlimited || {}) }, skips: { ...fresh.skips, ...(parsed.skips || {}) }, history: parsed.history.slice(0, MAX_HISTORY), topicStats: parsed.topicStats || {} };
      saveState(); updateUI(); showToast('Progress restored on this device.');
    } catch { showToast('That file is not a valid MathIbaBAO backup.'); }
  };
  reader.readAsText(file);
}

// Event wiring
$$('[data-nav]').forEach(button => button.addEventListener('click', () => showView(button.dataset.nav)));
$('#placement-start').addEventListener('click', beginPlacement);
$('#start-curriculum-pilot').addEventListener('click', beginCurriculumPilot);
$('#adaptive-start').addEventListener('click', beginAdaptive);
$('#problem-back').addEventListener('click', closeProblem);
$('#problem-exit').addEventListener('click', closeProblem);
$('#submit-answer').addEventListener('click', checkAnswer);
$('#start-daily').addEventListener('click', beginDaily);
$('#daily-review').addEventListener('click', beginDailyReview);
$('#start-unlimited').addEventListener('click', beginUnlimited);
$('#dont-know').addEventListener('click', completeAsUnknown);
$('#math-command-search').addEventListener('input', updateMathCommandSuggestions);
$('#clear-math-search').addEventListener('click', () => { $('#math-command-search').value = ''; updateMathCommandSuggestions(); });
$('#math-command-suggestions').addEventListener('click', event => { const button = event.target.closest('[data-command-index]'); if (button) insertMathCommand(MATH_COMMANDS[Number(button.dataset.commandIndex)]); });
$('#toggle-latex-view').addEventListener('click', () => { const preview = $('#latex-preview'); preview.hidden = !preview.hidden; $('#toggle-latex-view').textContent = preview.hidden ? 'View LaTeX' : 'Hide LaTeX'; updateLatexPreview(); });
$('#answer-field').addEventListener('input', updateLatexPreview);
$('#answer-field').addEventListener('keydown', event => { if (event.key === 'Tab' && moveToNextMathPlaceholder()) event.preventDefault(); });
$('#math-editor-shell').addEventListener('keydown', event => { if (event.target.id === 'answer-field' && event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); checkAnswer(); } });
$('#answer-graph').addEventListener('click', event => {
  if (solvedCurrent || (!currentProblem?.plotTask && !currentProblem?.graphTask)) return;
  const svg = event.target.closest('svg');
  if (!svg || !window.MathIbaBAOVisuals) return;
  const point = window.MathIbaBAOVisuals.graphToPoint(svg, event.clientX, event.clientY);
  const graphBounds = currentProblem.graphTask || { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
  const x = clamp(Math.round(point.x), graphBounds.xMin, graphBounds.xMax), y = clamp(Math.round(point.y), graphBounds.yMin, graphBounds.yMax);
  if (currentProblem.plotTask) {
    selectedPlotPoint = { x, y };
    const group = svg.querySelector('#graph-response-points');
    if (group) {
      group.innerHTML = '';
      const projected = window.MathIbaBAOVisuals.projectGraphPoint(x,y,{xMin:-10,xMax:10,yMin:-10,yMax:10});
      const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
      dot.setAttribute('cx',projected.x); dot.setAttribute('cy',projected.y); dot.setAttribute('r','7'); dot.setAttribute('class','vm-response-point'); group.appendChild(dot);
      const label=document.createElementNS('http://www.w3.org/2000/svg','text'); label.setAttribute('x',projected.x+10); label.setAttribute('y',projected.y-10); label.setAttribute('class','vm-response-label'); label.textContent=`(${x}, ${y})`; group.appendChild(label);
    }
    $('#plot-selection-label').textContent = `Selected point: (${x}, ${y})`;
    return;
  }
  const next = { x, y };
  if (selectedGraphPoints.length >= 2) selectedGraphPoints = [];
  if (!selectedGraphPoints.some(item => item.x === x && item.y === y)) selectedGraphPoints.push(next);
  drawGraphResponse();
  $('#plot-selection-label').textContent = `${selectedGraphPoints.length}/2 points: ${selectedGraphPoints.map(item=>`(${item.x}, ${item.y})`).join(' · ')}`;
});

$('#next-problem').addEventListener('click', nextProblem);
$('#skip-problem').addEventListener('click', skipProblem);
$('#open-sketch').addEventListener('click', openSketch);
$('#close-sketch').addEventListener('click', closeSketch);
$('#sketch-prev-page').addEventListener('click', () => moveSketchPage(sketch.pageIndex - 1));
$('#sketch-next-page').addEventListener('click', () => moveSketchPage(sketch.pageIndex + 1));
$('#sketch-add-page').addEventListener('click', addSketchPage);
$('#sketch-clear').addEventListener('click', clearSketchPage);
$('#sketch-undo').addEventListener('click', undoSketch);
$('#sketch-redo').addEventListener('click', redoSketch);
$('#sketch-grid-toggle').addEventListener('click', () => { sketch.paper = sketch.paper === 'coordinate' ? 'grid' : 'coordinate'; $('#sketch-paper-style').value = sketch.paper; drawSketchPage(); });
$$('.sketch-tool[data-tool]').forEach(button => button.addEventListener('click', () => setSketchTool(button.dataset.tool)));
$('#pen-size').addEventListener('input', event => sketch.size = Number(event.target.value));
$('#sketch-opacity').addEventListener('input', event => { sketch.opacity = Number(event.target.value); $('#sketch-screen').style.setProperty('--sketch-opacity', sketch.opacity / 100); });
$('#sketch-paper-style').addEventListener('change', event => { sketch.paper = event.target.value; drawSketchPage(); });
$('#sketch-canvas').addEventListener('pointerdown', startSketchPointer);
$('#sketch-canvas').addEventListener('pointermove', moveSketchPointer);
$('#sketch-canvas').addEventListener('pointerup', endSketchPointer);
$('#sketch-canvas').addEventListener('pointercancel', endSketchPointer);
$('#sketch-canvas').addEventListener('lostpointercapture', endSketchPointer);

$('#choice-options').addEventListener('click', event => {
  const button = event.target.closest('[data-choice]');
  if (!button || solvedCurrent) return;
  selectedChoice = button.dataset.choice;
  $$('.choice-option', $('#choice-options')).forEach(option => option.classList.toggle('selected', option === button));
  $('#answer-feedback').textContent = '';
  $('#answer-feedback').className = 'answer-feedback';
});
$('#topic-filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  $$('.filter-pill').forEach(pill => pill.classList.toggle('selected', pill === button));
  renderTopics(button.dataset.filter);
});
document.addEventListener('click', event => {
  const topicButton = event.target.closest('[data-topic]');
  if (topicButton) beginTopic(topicButton.dataset.topic);
});
$('#clear-history').addEventListener('click', () => showModal('Clear problem history?', 'Your recent 30 problem records will be removed. Your overall statistics will remain.', 'Clear history', () => {
  state.history = []; saveState(); updateUI(); showToast('Problem history cleared.');
}, true));
$('#modal-cancel').addEventListener('click', closeModal);
$('#modal-confirm').addEventListener('click', () => { const action = modalAction; closeModal(); if (action) action(); });
$('#modal-backdrop').addEventListener('click', event => { if (event.target === $('#modal-backdrop')) closeModal(); });
$('#save-profile').addEventListener('click', () => {
  const name = $('#profile-name').value.trim().slice(0, 20);
  state.profileName = name || 'Guest'; saveState(); updateUI(); showToast('Profile name saved.');
});
$('#sound-setting').addEventListener('change', event => { state.sound = event.target.checked; saveState(); updateUI(); if (state.sound) playTone('correct'); });
$('#sound-toggle').addEventListener('click', () => { state.sound = !state.sound; saveState(); updateUI(); if (state.sound) playTone('correct'); });
$('#export-data').addEventListener('click', exportData);
$('#import-data').addEventListener('change', event => importData(event.target.files[0]));
$('#reset-data').addEventListener('click', () => showModal('Reset all progress?', 'This removes your profile, placement level, statistics, achievements, and history from this device.', 'Reset everything', () => {
  state = freshState(); saveState(); updateUI(); showToast('Local progress reset.');
}, true));
$('#profile-button').addEventListener('click', () => showView('settings'));

window.addEventListener('mathjax-ready', () => {
  if (currentProblem && window.MathJax?.typesetPromise) window.MathJax.typesetPromise([$('#problem-question'), $('#problem-visual')]).catch(() => {});
  updateLatexPreview();
});

function init() {
  mathField = $('#answer-field');
  // The answer input is intentionally a native textarea. It accepts physical keyboard
  // input without waiting for a third-party custom element or virtual keyboard to load.
  if (mathField) {
    mathField.addEventListener('focus', () => $('#math-editor-shell')?.classList.add('is-editing'));
    mathField.addEventListener('blur', () => $('#math-editor-shell')?.classList.remove('is-editing'));
  }
  renderTopicPreviews();
  updateUI();
  const hash = window.location.hash.replace('#', '');
  if (['home', 'topics', 'retain', 'progress', 'history', 'settings'].includes(hash)) showView(hash);
  else showView('home');
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => showToast('Offline cache could not be installed in this browser.'));
  }
}
init();
