'use strict';

const STORAGE_KEY = 'mathibabao-state-v2';
const MAX_HISTORY = 30;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const SECTION_ICONS = ['＋','½','△','∶','□','x²','▥','◌','⌖','θ','f(x)','lim','∫','∇'];
function sectionLevelRange(section) {
  if (section.number === 12) return [13, 13];
  if (section.number === 13) return [14, 14];
  if (section.number === 14) return [15, 15];
  const nums = String(section.grade || '').match(/\d+/g);
  if (String(section.grade).includes('College Level')) return [14, 15];
  if (nums?.length >= 2) return [Number(nums[0]), Number(nums[1])];
  if (nums?.length === 1) return [Number(nums[0]), Number(nums[0])];
  return [1, 12];
}
const CURRICULUM_SECTIONS = (window.MATHIBABAO_CURRICULUM?.sections || []).map(section => ({
  ...section,
  id: `section-${String(section.number).padStart(2, '0')}`,
  icon: SECTION_ICONS[section.number - 1] || '∑',
  range: sectionLevelRange(section),
  group: section.number <= 11 ? 'school' : 'advanced'
}));
const TOPICS = CURRICULUM_SECTIONS.flatMap(section => section.topics.map(topic => ({
  ...topic,
  sectionNumber: section.number,
  sectionId: section.id,
  sectionName: section.name,
  grade: section.grade,
  range: section.range,
  group: section.group,
  icon: section.icon,
  description: `${section.name} · ${topic.difficultyBand || 'Mathematics topic'}`
})));
const CURRICULUM_VERSION = 3;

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
    const visual = `<svg viewBox="0 0 340 190" role="img" aria-label="Rectangle with labeled length and width"><rect x="80" y="35" width="180" height="100" rx="3" class="diagram-shape"/><text x="170" y="27" class="diagram-label" text-anchor="middle">${a} units</text><text x="272" y="89" class="diagram-label">${b} units</text></svg>`;
    return { ...p(`A rectangle has a length of ${a} units and a width of ${b} units. What is its area?`, a * b, 'Geometry', 'rectangle', 'Give your answer in square units.'), visual };
  }},
  { id: 'triangle-area', min: 4, max: 10, topics: ['geometry'], make: () => {
    const base = ri(4, 16), height = ri(3, 12);
    const visual = `<svg viewBox="0 0 340 210" role="img" aria-label="Triangle showing base and perpendicular height"><path d="M65 165 L280 165 L205 45 Z" class="diagram-shape"/><path d="M205 45 L205 165 L215 165" class="diagram-guide"/><text x="170" y="188" class="diagram-label" text-anchor="middle">Base = ${base}</text><text x="218" y="108" class="diagram-label">h = ${height}</text></svg>`;
    return { ...p(`Find the area of a triangle with base ${base} units and perpendicular height ${height} units.`, base * height / 2, 'Triangle geometry', 'triangle-area', 'Give your answer in square units.'), visual };
  }},
  { id: 'circle-area', min: 6, max: 10, topics: ['geometry'], make: () => {
    const r = ri(2, 9);
    const visual = `<svg viewBox="0 0 300 190" role="img" aria-label="Circle with radius marked"><circle cx="145" cy="95" r="66" class="diagram-shape"/><line x1="145" y1="95" x2="211" y2="95" class="diagram-guide"/><circle cx="145" cy="95" r="3" fill="currentColor"/><text x="177" y="84" class="diagram-label">r = ${r}</text></svg>`;
    return { ...p(`A circle has radius ${r} units. Find its exact area in terms of π.`, r * r * Math.PI, 'Circle geometry', 'circle-area', 'Enter your answer using π.'), visual, answerMode: 'pi-coefficient', answerCoefficient: r * r };
  }},
  { id: 'triangle-angle', min: 5, max: 10, topics: ['geometry'], make: () => {
    const a = ri(25, 85), b = ri(25, 90 - a), c = 180 - a - b;
    const visual = `<svg viewBox="0 0 330 190" role="img" aria-label="Triangle with two angles labeled and one unknown"><path d="M65 155 L270 155 L130 35 Z" class="diagram-shape"/><text x="79" y="142" class="diagram-label">${a}°</text><text x="246" y="142" class="diagram-label">${b}°</text><text x="133" y="62" class="diagram-label">? </text></svg>`;
    return { ...p(`The two labeled interior angles of a triangle are ${a}° and ${b}°. Find the third interior angle.`, c, 'Angles', 'triangle-angle'), visual };
  }},
  { id: 'plot-point', min: 8, max: 12, topics: ['coordinate'], make: () => {
    const x = ri(-8, 8), y = ri(-8, 8);
    const visual = `<div class="diagram-caption">Coordinate plane · use the second grid to plot the point</div>`;
    return { ...p(`Plot the point P(${x}, ${y}) on the coordinate plane below.`, `${x},${y}`, 'Coordinate geometry', 'plot-point'), visual, plotTask: { x, y } };
  }},
  { id: 'line-graph-value', min: 8, max: 12, topics: ['coordinate', 'algebra'], make: () => {
    const m = choice([-3, -2, -1, 1, 2, 3]), b = ri(-5, 5), x = ri(-4, 4), y = m * x + b;
    const pts = [];
    for (let gx=-5; gx<=5; gx++) { const gy=m*gx+b; if (gy>=-10 && gy<=10) pts.push([gx,gy]); }
    const poly = pts.map(([gx,gy]) => `${180 + gx*15.6},${140-gy*11.6}`).join(' ');
    const visual = `<svg viewBox="0 0 360 280" role="img" aria-label="Graph of a linear function"><g>${Array.from({length:21},(_,i)=>`<line x1="${24+i*15.6}" y1="24" x2="${24+i*15.6}" y2="256" class="graph-gridline"/><line x1="24" y1="${24+i*11.6}" x2="336" y2="${24+i*11.6}" class="graph-gridline"/>`).join('')}</g><line x1="24" y1="140" x2="336" y2="140" class="graph-axis"/><line x1="180" y1="24" x2="180" y2="256" class="graph-axis"/><polyline points="${poly}" class="graph-function-line"/></svg>`;
    return { ...p(`The graph represents a line with equation y = ${m}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}. Find y when x = ${x}.`, y, 'Linear functions', 'line-graph-value'), visual };
  }},
  { id: 'statistics-chart', min: 6, max: 12, topics: ['statistics'], make: () => {
    const values = Array.from({length:5},()=>ri(2,14));
    const avg = values.reduce((a,b)=>a+b,0)/values.length;
    const bars = values.map((v,i)=>`<rect x="${48+i*53}" y="${155-v*8}" width="28" height="${v*8}" rx="4" class="chart-bar"/><text x="${62+i*53}" y="174" class="diagram-label" text-anchor="middle">${i+1}</text>`).join('');
    const visual = `<svg viewBox="0 0 340 190" role="img" aria-label="Bar chart of five data values"><line x1="30" y1="155" x2="310" y2="155" class="graph-axis"/>${bars}</svg>`;
    return { ...p(`Find the mean of the five values shown in the bar chart.`, avg, 'Statistics', 'statistics-chart', `Read values 1 through 5 from the bar chart: ${values.join(', ')}.`), visual };
  }},
  { id: 'distance', min: 8, max: 12, topics: ['coordinate', 'geometry'], make: () => {
    const x1 = ri(-5, 5), y1 = ri(-5, 5), dx = ri(1, 6), dy = ri(1, 6);
    const x2 = x1 + choice([-1, 1]) * dx, y2 = y1 + choice([-1, 1]) * dy;
    return p(`Find the distance between A(${x1}, ${y1}) and B(${x2}, ${y2}).`, Math.sqrt(dx * dx + dy * dy), 'Coordinate geometry', 'distance', 'Enter an exact radical or a decimal.');
  }},
  { id: 'graph-read', min: 8, max: 12, topics: ['coordinate'], make: () => {
    const x = ri(-5, 5) || 3, y = ri(-5, 5) || -2;
    const px = 160 + x * 21, py = 130 - y * 21;
    let grid = '';
    for (let i = 1; i < 13; i++) { const v = i * 21; grid += `<line x1="${v}" y1="0" x2="${v}" y2="260" stroke="#344650" stroke-width="1"/><line x1="0" y1="${v}" x2="320" y2="${v}" stroke="#344650" stroke-width="1"/>`; }
    const visual = `<svg viewBox="0 0 320 260" role="img" aria-label="Coordinate plane with point P"><rect width="320" height="260" fill="#101920"/>${grid}<line x1="0" y1="130" x2="320" y2="130" stroke="#9aabb5" stroke-width="2"/><line x1="160" y1="0" x2="160" y2="260" stroke="#9aabb5" stroke-width="2"/><path d="M313 124 L320 130 L313 136 M154 7 L160 0 L166 7" fill="none" stroke="#9aabb5" stroke-width="2"/><circle cx="${px}" cy="${py}" r="5.5" fill="#55d6a3"/><text x="${px + 9}" y="${py - 9}" fill="#55d6a3" font-size="13" font-weight="700">P</text><text x="306" y="147" fill="#a6b5bd" font-size="11">x</text><text x="171" y="14" fill="#a6b5bd" font-size="11">y</text></svg>`;
    return { ...p('On the coordinate plane, what is the y-coordinate of point P?', y, 'Graph interpretation', 'graph-read', 'Read the vertical coordinate of the marked point.'), visual };
  }},
  { id: 'slope', min: 8, max: 12, topics: ['coordinate', 'algebra'], make: () => {
    const x1 = ri(-6, 5), y1 = ri(-6, 5), dx = ri(1, 7), dy = ri(-7, 7) || 2;
    return p(`Find the slope of the line through (${x1}, ${y1}) and (${x1 + dx}, ${y1 + dy}).`, dy / dx, 'Coordinate geometry', 'slope', 'Enter the slope as a fraction or decimal.');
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
    const visual = `<svg viewBox="0 0 320 190" role="img" aria-label="Right triangle with a marked angle"><path d="M65 150 L260 150 L260 35 Z" class="diagram-shape"/><path d="M244 150 L244 134 L260 134" class="diagram-guide"/><path d="M102 150 A37 37 0 0 0 94 128" class="diagram-guide"/><text x="103" y="140" class="diagram-label">${angle}°</text><text x="173" y="171" class="diagram-label">Adjacent</text><text x="272" y="93" class="diagram-label">Opposite</text></svg>`;
    return { ...p(`Evaluate \sin(${angle}°).`, values[angle], 'Trigonometry', 'trig', 'Enter an exact value or decimal.'), visual };
  }},
  { id: 'quadratic-discriminant', min: 10, max: 12, topics: ['algebra'], make: () => {
    const a = choice([1, 1, 2, 3]), b = ri(-7, 7), c = ri(-6, 6);
    return p(`For ${a}x² ${b < 0 ? '− ' + Math.abs(b) + 'x' : '+ ' + b + 'x'} ${c < 0 ? '− ' + Math.abs(c) : '+ ' + c} = 0, find the discriminant.`, b * b - 4 * a * c, 'Quadratic equations', 'quadratic-discriminant');
  }},
  { id: 'function', min: 11, max: 13, topics: ['precalculus', 'algebra'], make: () => {
    const a = ri(-5, 6) || 2, b = ri(-8, 8), x = ri(-4, 5);
    return p(`If f(x) = ${a}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}, find f(${x}).`, a * x + b, 'Functions', 'function');
  }},
  { id: 'limit', min: 13, max: 13, topics: ['limits'], make: () => {
    const a = ri(-3, 4) || 2, b = ri(-8, 9), x = ri(-4, 5);
    return p(`Evaluate: limₓ→${x} (${a}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b}).`, a * x + b, 'Limits · Calculus I', 'limit');
  }},
  { id: 'derivative', min: 13, max: 13, topics: ['derivatives'], make: () => {
    const a = ri(1, 3), n = ri(2, 4), x = ri(-2, 2);
    const f = t => a * Math.pow(t, n), slope = a * n * Math.pow(x, n - 1), y0 = f(x);
    const maxY = Math.max(12, a * Math.pow(3, n)), sx = 48, sy = 82 / maxY, ox = 170, oy = 116;
    const curve = Array.from({length:61},(_,i)=>{const t=-3+i*.1;return `${i?'L':'M'}${ox+t*sx},${oy-f(t)*sy}`;}).join(' ');
    const tangent = Array.from({length:41},(_,i)=>{const t=-2+i*.1;return `${i?'L':'M'}${ox+t*sx},${oy-(y0+slope*(t-x))*sy}`;}).join(' ');
    const visual = `<div class="diagram-caption">Function curve and tangent at the selected x-value</div><svg viewBox="0 0 340 220" role="img" aria-label="Function curve with a tangent line at x equals ${x}"><g>${Array.from({length:11},(_,i)=>`<line x1="${25+i*29}" y1="12" x2="${25+i*29}" y2="205" class="graph-gridline"/><line x1="25" y1="${18+i*18.7}" x2="315" y2="${18+i*18.7}" class="graph-gridline"/>`).join('')}</g><line x1="25" y1="${oy}" x2="315" y2="${oy}" class="graph-axis"/><line x1="${ox}" y1="12" x2="${ox}" y2="205" class="graph-axis"/><path d="${curve}" class="graph-function-line"/><path d="${tangent}" class="diagram-guide"/><circle cx="${ox+x*sx}" cy="${oy-y0*sy}" r="5" class="graph-user-point"/></svg>`;
    return { ...p(`Let f(x) = ${a}x^${n}. Find f′(${x}).`, a * n * Math.pow(x, n - 1), 'Derivatives · Calculus I', 'derivative'), visual };
  }},
  { id: 'integral', min: 13, max: 14, topics: ['integrals'], make: () => {
    const a = ri(1, 3), n = ri(1, 3), low = ri(0, 2), high = low + ri(1, 3);
    const value = a * (Math.pow(high, n + 1) - Math.pow(low, n + 1)) / (n + 1);
    const ymax = a * Math.pow(high, n) * 1.12 || 1, sx = 48, sy = 140/ymax, ox = 32, oy = 184;
    const curvePts = Array.from({length:51},(_,i)=>{const t=high*i/50;return [ox+t*sx,oy-a*Math.pow(t,n)*sy];});
    const curve = curvePts.map(([px,py],i)=>`${i?'L':'M'}${px},${py}`).join(' ');
    const areaPts = Array.from({length:31},(_,i)=>{const t=low+(high-low)*i/30;return [ox+t*sx,oy-a*Math.pow(t,n)*sy];});
    const area = `M${ox+low*sx},${oy} ` + areaPts.map(([px,py])=>`L${px},${py}`).join(' ') + ` L${ox+high*sx},${oy} Z`;
    const visual = `<div class="diagram-caption">Shaded region represents the definite integral</div><svg viewBox="0 0 340 215" role="img" aria-label="Area under the curve between x equals ${low} and x equals ${high}"><g>${Array.from({length:7},(_,i)=>`<line x1="32" y1="${24+i*26}" x2="320" y2="${24+i*26}" class="graph-gridline"/>`).join('')}</g><line x1="32" y1="${oy}" x2="320" y2="${oy}" class="graph-axis"/><line x1="32" y1="16" x2="32" y2="${oy}" class="graph-axis"/><path d="${area}" fill="rgba(85,214,163,.23)" stroke="none"/><path d="${curve}" class="graph-function-line"/><line x1="${ox+low*sx}" y1="${oy}" x2="${ox+low*sx}" y2="${oy-a*Math.pow(low,n)*sy}" class="diagram-guide"/><line x1="${ox+high*sx}" y1="${oy}" x2="${ox+high*sx}" y2="${oy-a*Math.pow(high,n)*sy}" class="diagram-guide"/><text x="${ox+low*sx}" y="202" class="diagram-label" text-anchor="middle">${low}</text><text x="${ox+high*sx}" y="202" class="diagram-label" text-anchor="middle">${high}</text></svg>`;
    return { ...p(`Evaluate the definite integral: ∫ from ${low} to ${high} of ${a}x^${n} dx.`, value, 'Definite integrals · Calculus II', 'integral', 'Enter an exact fraction or decimal.'), visual };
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
    return p(`For f(x,y) = ${a}x² ${b < 0 ? '− ' + Math.abs(b) + 'xy' : '+ ' + b + 'xy'} + ${c}y², find ∂f/∂x at (${x}, ${y}).`, 2 * a * x + b * y, 'Partial derivatives · Calculus III', 'partial');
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

const PUZZLE_GENERATORS = [
  { id: 'puzzle-digit-reversal', min: 4, max: 7, topics: ['numbers'], curriculumTopicIds: ['s01-02-place-value'], challenge: true, make: () => {
    const tens = ri(2, 8), ones = ri(tens + 1, 9), number = tens * 10 + ones;
    return { ...p(`A two-digit number has digits whose sum is ${tens + ones}. Reversing the digits makes the number ${9 * (ones - tens)} larger. What is the original number?`, number, 'Place value puzzle', 'puzzle-digit-reversal', 'Think about what reversing the tens and ones digits does to the value.'), challenge: true };
  }},
  { id: 'puzzle-factor-pair', min: 5, max: 8, topics: ['numbers'], curriculumTopicIds: ['s01-12-factors-and-multiples'], challenge: true, make: () => {
    const a = ri(3, 12), b = ri(a + 1, a + 8), product = a * b, sum = a + b;
    return { ...p(`Two positive integers have a product of ${product} and a sum of ${sum}. What is the smaller integer?`, a, 'Factor pair puzzle', 'puzzle-factor-pair', 'Use both clues together; the product alone is not enough.'), challenge: true };
  }},
  { id: 'puzzle-divisibility-remainder', min: 6, max: 9, topics: ['numbers'], curriculumTopicIds: ['s01-14-divisibility-rules'], challenge: true, make: () => {
    const pairs = [[4, 3], [4, 5], [5, 7], [8, 9], [7, 5], [9, 4]];
    const [a, b] = choice(pairs); // Coprime divisors guarantee a compatible remainder pair.
    const r1 = ri(0, a - 1), r2 = ri(0, b - 1);
    let n = 1;
    while (n <= a * b && (n % a !== r1 || n % b !== r2)) n++;
    if (n > a * b) n = a * b;
    return { ...p(`Find the smallest positive integer that leaves a remainder of ${r1} when divided by ${a}, and a remainder of ${r2} when divided by ${b}.`, n, 'Remainder puzzle', 'puzzle-divisibility-remainder', 'Check each condition. Search systematically rather than guessing.'), challenge: true };
  }},
  { id: 'puzzle-triangle-angle-chase', min: 6, max: 10, topics: ['geometry'], curriculumTopicIds: ['s03-06-angle-relationships','s03-10-triangle-angle-properties'], challenge: true, make: () => {
    const vertex = ri(36, 116);
    const base = (180 - vertex) / 2;
    const exterior = 180 - base;
    const visual = `<svg viewBox="0 0 320 190" role="img" aria-label="Isosceles triangle with vertex angle and an exterior angle at the base"><path d="M70 150 L250 150 L160 35 Z" class="diagram-shape"/><line x1="70" y1="150" x2="30" y2="150" class="diagram-guide"/><text x="153" y="65" class="diagram-label">${vertex}°</text><text x="42" y="137" class="diagram-label">?°</text><text x="92" y="166" class="diagram-label">equal sides</text></svg>`;
    return { ...p(`An isosceles triangle has a vertex angle of ${vertex}°. A straight line is extended from one base vertex. Find the exterior angle at that base vertex.`, exterior, 'Angle-chase puzzle', 'puzzle-triangle-angle-chase', 'First find each equal base angle, then use the straight-line angle relationship.'), visual, challenge: true };
  }},
  { id: 'puzzle-rectangle-dimensions', min: 6, max: 10, topics: ['geometry'], curriculumTopicIds: ['s03-15-perimeter-of-geometric-figures'], challenge: true, make: () => {
    const width = ri(4, 12), extra = ri(2, 4), length = 2 * width + extra, perimeter = 2 * (length + width);
    return { ...p(`A rectangle's length is ${extra} more than twice its width. Its perimeter is ${perimeter} units. Find its width.`, width, 'Rectangle reasoning puzzle', 'puzzle-rectangle-dimensions', 'Translate the relationship between length and width, then use the perimeter.'), challenge: true };
  }},
  { id: 'puzzle-consecutive-integers', min: 6, max: 10, topics: ['prealgebra','algebra'], curriculumTopicIds: ['s05-12-multi-step-equations','s06-14-linear-equations'], challenge: true, make: () => {
    const first = ri(4, 28), count = choice([3,4,5]), sum = count * first + count * (count - 1) / 2;
    return { ...p(`The sum of ${count} consecutive positive integers is ${sum}. What is the smallest integer?`, first, 'Consecutive-integers puzzle', 'puzzle-consecutive-integers', 'Represent the integers in order and use their total.'), challenge: true };
  }},
  { id: 'puzzle-missing-mean', min: 7, max: 12, topics: ['statistics'], curriculumTopicIds: ['s07-14-mean'], challenge: true, make: () => {
    const values = Array.from({length:4},()=>ri(5,24)), missing = ri(8,30), mean = (values.reduce((a,b)=>a+b,0)+missing)/5;
    return { ...p(`Five numbers have a mean of ${mean}. Four of the numbers are ${values.join(', ')}. What is the missing number?`, missing, 'Missing-data puzzle', 'puzzle-missing-mean', 'Use the mean to reconstruct the total of all five values.'), challenge: true };
  }},
  { id: 'puzzle-two-draw-probability', min: 8, max: 12, topics: ['probability'], curriculumTopicIds: ['s08-14-compound-probability'], challenge: true, make: () => {
    const red = ri(3,7), blue = ri(3,7), total = red + blue;
    return { ...p(`A bag contains ${red} red and ${blue} blue counters. Two counters are drawn without replacement. What is the probability that both are red?`, (red/total)*((red-1)/(total-1)), 'Two-draw probability puzzle', 'puzzle-two-draw-probability', 'The number of red counters changes after the first draw.'), challenge: true };
  }},
  { id: 'puzzle-midpoint-endpoint', min: 8, max: 12, topics: ['coordinate'], curriculumTopicIds: ['s09-07-midpoint-of-a-line-segment'], challenge: true, make: () => {
    const ax = ri(-8,3), ay = ri(-8,3), mx = ri(-3,7), my = ri(-3,7);
    const bx = 2 * mx - ax, by = 2 * my - ay;
    return { ...p(`The midpoint of segment AB is M(${mx}, ${my}). If A is (${ax}, ${ay}), what is the x-coordinate of B?`, bx, 'Coordinate reasoning puzzle', 'puzzle-midpoint-endpoint', 'The midpoint is halfway between the two endpoints in each coordinate.'), challenge: true };
  }},
  { id: 'puzzle-pythagorean-triple', min: 7, max: 11, topics: ['geometry'], curriculumTopicIds: ['s03-09-triangles-and-their-classification'], challenge: true, make: () => {
    const triples = [[3,4,5],[5,12,13],[8,15,17],[7,24,25]], [a,b,c] = choice(triples);
    const swap = Math.random() < .5;
    const leg1 = swap ? a : b, leg2 = swap ? b : a;
    return { ...p(`A right triangle has perpendicular legs of ${leg1} and ${leg2} units. Find the hypotenuse.`, c, 'Pythagorean reasoning puzzle', 'puzzle-pythagorean-triple', 'Look for a Pythagorean triple or apply the Pythagorean theorem.'), challenge: true };
  }},
  { id: 'puzzle-composite-functions', min: 10, max: 12, topics: ['precalculus','algebra'], curriculumTopicIds: ['s11-04-composite-functions'], challenge: true, make: () => {
    const a = ri(2,5), b = ri(-5,5), c = ri(1,4), x = ri(-3,4);
    return { ...p(`Let f(x) = ${a}x ${b < 0 ? '− '+Math.abs(b) : '+ '+b} and g(x) = x² + ${c}. Find f(g(${x})).`, a * (x*x+c) + b, 'Composite-function puzzle', 'puzzle-composite-functions', 'Evaluate the inner function first, then substitute that result into the outer function.'), challenge: true };
  }},
  { id: 'puzzle-quadratic-roots', min: 10, max: 12, topics: ['algebra'], curriculumTopicIds: ['s06-18-quadratic-equations'], challenge: true, make: () => {
    const r1 = ri(-5,4), r2 = ri(r1+1,7), sum = r1+r2, product = r1*r2;
    return { ...p(`A monic quadratic has integer roots. The sum of its roots is ${sum} and their product is ${product}. What is the larger root?`, r2, 'Quadratic roots puzzle', 'puzzle-quadratic-roots', 'Use the relationships between roots and coefficients.'), challenge: true };
  }},
  { id: 'puzzle-derivative-tangent', min: 13, max: 13, topics: ['derivatives'], curriculumTopicIds: ['s12-13-basic-differentiation-rules','s12-14-power-rule'], challenge: true, make: () => {
    const a = ri(1,4), b = ri(2,5), x = ri(-2,3);
    return { ...p(`For f(x) = ${a}x^${b}, find the slope of the tangent at x = ${x}.`, a*b*Math.pow(x,b-1), 'Derivative reasoning puzzle', 'puzzle-derivative-tangent', 'Differentiate first, then evaluate the derivative at the given x-value.'), challenge: true };
  }},
  { id: 'puzzle-vector-missing-component', min: 15, max: 15, topics: ['vectors'], curriculumTopicIds: ['s14-03-dot-product-and-angle-between-vectors'], challenge: true, make: () => {
    const a = ri(2,6), b = ri(1,5), z = choice([-4,-3,-2,-1,1,2,3,4]);
    const x = ri(-4,4) * z, y = ri(-4,4) * z;
    const answer = -(a*x + b*y) / z;
    return { ...p(`Vectors u = (${a}, ${b}, ${z}) and v = (${x}, ${y}, ${answer}) are perpendicular. What must the third component of v be?`, answer, 'Vector reasoning puzzle', 'puzzle-vector-missing-component', 'Perpendicular vectors have a dot product of zero.'), challenge: true };
  }}
,
  { id: 'puzzle-gcf-lcm-consecutive-ratio', min: 6, max: 9, topics: ['numbers'], curriculumTopicIds: ['s01-15-greatest-common-factor-gcf','s01-16-least-common-multiple-lcm'], challenge: true, make: () => {
    const gcd = ri(2, 9), n = ri(2, 9), smaller = gcd * n, lcm = gcd * n * (n + 1);
    return { ...p(`Two positive integers have a GCF of ${gcd} and an LCM of ${lcm}. Their ratio in simplest form is two consecutive integers. What is the smaller integer?`, smaller, 'GCF–LCM reasoning puzzle', 'puzzle-gcf-lcm-consecutive-ratio', 'Use the relationship between GCF, LCM, and the product of two integers. Then use the consecutive ratio clue.'), challenge: true };
  }},
  { id: 'puzzle-clock-angle', min: 6, max: 10, topics: ['geometry'], curriculumTopicIds: ['s03-04-angles-and-angle-measurement','s03-06-angle-relationships'], challenge: true, make: () => {
    const hour = ri(1, 11), minute = choice([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const hourAngle = (hour % 12) * 30 + minute * 0.5, minuteAngle = minute * 6;
    const raw = Math.abs(hourAngle - minuteAngle), answer = Math.min(raw, 360 - raw);
    const time = `${hour}:${String(minute).padStart(2, '0')}`;
    return { ...p(`At exactly ${time}, what is the smaller angle between the hour hand and minute hand of an analog clock?`, answer, 'Clock-angle puzzle', 'puzzle-clock-angle', 'Remember that the hour hand also moves between the hour marks. The hour hand moves 0.5° per minute.'), challenge: true };
  }},
  { id: 'puzzle-three-consecutive-product', min: 7, max: 10, topics: ['numbers', 'algebra'], curriculumTopicIds: ['s01-12-factors-and-multiples','s05-12-multi-step-equations'], challenge: true, make: () => {
    const first = ri(2, 13), product = first * (first + 1) * (first + 2), middle = first + 1;
    return { ...p(`The product of three consecutive positive integers is ${product}. What is the middle integer?`, middle, 'Consecutive-product puzzle', 'puzzle-three-consecutive-product', 'The three integers are close together. Test consecutive triples or use a cubic relationship.'), challenge: true };
  }},
  { id: 'puzzle-equal-distance-average-speed', min: 8, max: 12, topics: ['ratios'], curriculumTopicIds: ['s04-08-rates-and-their-applications'], challenge: true, make: () => {
    const outward = ri(30, 90), returnSpeed = ri(30, 90);
    const average = 2 * outward * returnSpeed / (outward + returnSpeed);
    return { ...p(`A cyclist travels from home to a town at ${outward} km/h and returns along the same route at ${returnSpeed} km/h. What is the average speed for the entire round trip?`, average, 'Average-speed reasoning puzzle', 'puzzle-equal-distance-average-speed', 'The two parts have equal distances, not equal travel times. Average speed is total distance divided by total time.'), challenge: true };
  }}
];
GENERATORS.push(...PUZZLE_GENERATORS);


const EXTRA_TOPIC_GENERATORS = [
  { id: 'place-value-digit-value', min: 2, max: 6, topics: ['numbers'], make: () => {
    const n = ri(1000, 99999), place = choice([10,100,1000,10000]);
    const digit = Math.floor(n / place) % 10, label = ({10:'tens',100:'hundreds',1000:'thousands',10000:'ten-thousands'})[place];
    return p(`In the number ${n}, what is the value of the digit in the ${label} place?`, digit * place, 'Place value', 'place-value-digit-value');
  }},
  { id: 'gcf-pair', min: 5, max: 8, topics: ['numbers'], make: () => {
    const a = ri(12,48), b = ri(12,48); let x=a,y=b; while(y){[x,y]=[y,x%y];}
    return p(`Find the greatest common factor (GCF) of ${a} and ${b}.`, x, 'Factors and multiples', 'gcf-pair');
  }},
  { id: 'lcm-pair', min: 5, max: 8, topics: ['numbers'], make: () => {
    const a = ri(3,18), b = ri(3,18); let x=a,y=b; while(y){[x,y]=[y,x%y];}
    return p(`Find the least common multiple (LCM) of ${a} and ${b}.`, a*b/x, 'Factors and multiples', 'lcm-pair');
  }},
  { id: 'divisibility-check', min: 4, max: 8, topics: ['numbers'], make: () => {
    const n = ri(20,999), divisor = choice([2,3,5,9,10]);
    const answer = n % divisor === 0 ? 'Yes' : 'No';
    return { ...p(`Is ${n} divisible by ${divisor}?`, answer, 'Divisibility rules', 'divisibility-check'), options: ['Yes','No'] };
  }},
  { id: 'linear-pair-angle', min: 5, max: 9, topics: ['geometry'], make: () => {
    const known = ri(18,162);
    return p(`Two angles form a linear pair. If one angle measures ${known}°, what is the measure of the other angle?`, 180-known, 'Angle relationships', 'linear-pair-angle');
  }},
  { id: 'rectangle-perimeter', min: 3, max: 8, topics: ['geometry'], make: () => {
    const length=ri(5,24), width=ri(3,16);
    const visual = `<svg viewBox="0 0 320 180" role="img" aria-label="Rectangle with length ${length} and width ${width}"><rect x="75" y="35" width="170" height="100" class="diagram-shape"/><text x="160" y="25" class="diagram-label" text-anchor="middle">${length} units</text><text x="253" y="90" class="diagram-label">${width} units</text></svg>`;
    return { ...p(`Find the perimeter of a rectangle with length ${length} units and width ${width} units.`, 2*(length+width), 'Perimeter', 'rectangle-perimeter'), visual };
  }},
  { id: 'multi-step-parentheses', min: 6, max: 10, topics: ['prealgebra','algebra'], make: () => {
    const a=ri(2,6), b=ri(1,8), x=ri(2,12), total=a*(x+b);
    return p(`Solve for x: ${a}(x + ${b}) = ${total}.`, x, 'Multi-step equations', 'multi-step-parentheses');
  }},
  { id: 'compound-red-draw', min: 8, max: 12, topics: ['probability'], make: () => {
    const red=ri(3,8), blue=ri(2,8), total=red+blue;
    return p(`A bag has ${red} red and ${blue} blue counters. Two are drawn without replacement. Find the probability that both are red.`, (red/total)*((red-1)/(total-1)), 'Compound probability', 'compound-red-draw', 'The first draw changes the number of red counters and the total.');
  }},
  { id: 'midpoint-x-coordinate', min: 8, max: 12, topics: ['coordinate'], make: () => {
    const x1=ri(-8,8), x2=ri(-8,8), y1=ri(-8,8), y2=ri(-8,8);
    return p(`Find the x-coordinate of the midpoint of A(${x1}, ${y1}) and B(${x2}, ${y2}).`, (x1+x2)/2, 'Midpoint', 'midpoint-x-coordinate');
  }},
  { id: 'composite-function-value', min: 10, max: 12, topics: ['precalculus','algebra'], make: () => {
    const a=ri(1,5), b=ri(-5,5), x=ri(-4,4), inside=x*x+1;
    return p(`Let f(x) = ${a}x ${b<0?'− '+Math.abs(b):'+ '+b} and g(x) = x² + 1. Find f(g(${x})).`, a*inside+b, 'Composite functions', 'composite-function-value');
  }}
];
GENERATORS.push(...EXTRA_TOPIC_GENERATORS);

const GENERATOR_TOPIC_MAP = {
  'place-value-digit-value': ['s01-02-place-value'],
  'gcf-pair': ['s01-15-greatest-common-factor-gcf'],
  'lcm-pair': ['s01-16-least-common-multiple-lcm'],
  'divisibility-check': ['s01-14-divisibility-rules'],
  'linear-pair-angle': ['s03-06-angle-relationships'],
  'rectangle-perimeter': ['s03-15-perimeter-of-geometric-figures'],
  'multi-step-parentheses': ['s05-12-multi-step-equations'],
  'compound-red-draw': ['s08-14-compound-probability'],
  'midpoint-x-coordinate': ['s09-07-midpoint-of-a-line-segment'],
  'composite-function-value': ['s11-04-composite-functions'],
  'prime-choice': ['s01-13-prime-and-composite-numbers'],
  'addition': ['s01-07-addition-of-whole-numbers'],
  'subtraction': ['s01-08-subtraction-of-whole-numbers'],
  'multiplication': ['s01-09-multiplication-of-whole-numbers'],
  'division': ['s01-10-division-of-whole-numbers'],
  'order': ['s01-11-order-of-operations-pemdas'],
  'exponent': ['s01-19-exponents-and-powers'],
  'fraction-add': ['s02-08-addition-of-fractions'],
  'fraction-multiply': ['s02-10-multiplication-of-fractions'],
  'decimal': ['s02-16-addition-of-decimals'],
  'percentage': ['s04-16-percentages'],
  'ratio': ['s04-02-writing-ratios-in-different-forms'],
  'linear': ['s05-11-two-step-equations','s06-14-linear-equations'],
  'root': ['s01-19-exponents-and-powers'],
  'rectangle': ['s03-16-area-of-basic-shapes'],
  'triangle-area': ['s03-16-area-of-basic-shapes'],
  'circle-area': ['s03-17-circumference-and-area-of-circles'],
  'triangle-angle': ['s03-10-triangle-angle-properties'],
  'plot-point': ['s09-03-plotting-points'],
  'line-graph-value': ['s09-14-graphing-linear-equations'],
  'statistics-chart': ['s07-08-bar-graphs'],
  'distance': ['s09-06-distance-between-two-points'],
  'graph-read': ['s09-03-plotting-points'],
  'slope': ['s09-08-slope-of-a-line'],
  'mean': ['s07-14-mean'],
  'probability': ['s08-05-simple-probability'],
  'trig': ['s10-07-sine'],
  'quadratic-discriminant': ['s06-18-quadratic-equations'],
  'function': ['s11-01-functions-and-function-notation'],
  'limit': ['s12-03-limits-and-limit-notation'],
  'derivative': ['s12-13-basic-differentiation-rules'],
  'integral': ['s13-02-definite-integrals'],
  'series': ['s13-18-infinite-series-and-convergence-tests'],
  'dot-product': ['s14-03-dot-product-and-angle-between-vectors'],
  'partial': ['s14-09-partial-derivatives'],
  'double-integral': ['s14-16-double-integrals'],
  'divergence': ['s14-20-green-s-theorem-stokes-theorem-and-the-divergence-theorem'],
  'word-distance': ['s04-08-rates-and-their-applications'],
  'puzzle-digit-reversal': ['s01-02-place-value'],
  'puzzle-factor-pair': ['s01-12-factors-and-multiples'],
  'puzzle-divisibility-remainder': ['s01-14-divisibility-rules'],
  'puzzle-triangle-angle-chase': ['s03-06-angle-relationships','s03-10-triangle-angle-properties'],
  'puzzle-rectangle-dimensions': ['s03-15-perimeter-of-geometric-figures'],
  'puzzle-consecutive-integers': ['s05-12-multi-step-equations','s06-14-linear-equations'],
  'puzzle-missing-mean': ['s07-14-mean'],
  'puzzle-two-draw-probability': ['s08-14-compound-probability'],
  'puzzle-midpoint-endpoint': ['s09-07-midpoint-of-a-line-segment'],
  'puzzle-pythagorean-triple': ['s03-09-triangles-and-their-classification'],
  'puzzle-composite-functions': ['s11-04-composite-functions'],
  'puzzle-quadratic-roots': ['s06-18-quadratic-equations'],
  'puzzle-derivative-tangent': ['s12-13-basic-differentiation-rules','s12-14-power-rule'],
  'puzzle-vector-missing-component': ['s14-03-dot-product-and-angle-between-vectors'],
  'puzzle-gcf-lcm-consecutive-ratio': ['s01-15-greatest-common-factor-gcf','s01-16-least-common-multiple-lcm'],
  'puzzle-clock-angle': ['s03-04-angles-and-angle-measurement','s03-06-angle-relationships'],
  'puzzle-three-consecutive-product': ['s01-12-factors-and-multiples','s05-12-multi-step-equations'],
  'puzzle-equal-distance-average-speed': ['s04-08-rates-and-their-applications']
};
for (const generator of GENERATORS) generator.curriculumTopicIds = GENERATOR_TOPIC_MAP[generator.id] || [];
const GENERATORS_BY_TOPIC = new Map();
for (const generator of GENERATORS) for (const topicId of generator.curriculumTopicIds) {
  const pool = GENERATORS_BY_TOPIC.get(topicId) || [];
  pool.push(generator);
  GENERATORS_BY_TOPIC.set(topicId, pool);
}
function topicGenerators(topicId) {
  const engine = window.MathIbaBAOQuestionEngine;
  const templates = engine?.templatesFor(topicId) || [];
  const topic = TOPICS.find(item => item.id === topicId);
  if (topic && templates.length === Number(topic.templateTarget || 15)) {
    return templates.map(template => ({
      id: template.id, name: template.name, challenge: !!template.challenge,
      min: topic.range[0], max: topic.range[1], curriculumTopicIds: [topicId]
    }));
  }
  return [];
}
function isTopicPracticeReady(topicId) {
  const topic = TOPICS.find(item => item.id === topicId);
  const templates = window.MathIbaBAOQuestionEngine?.templatesFor(topicId) || [];
  return !!topic && templates.length === Number(topic.templateTarget || 15);
}
function topicPackStatus(topicId) {
  const topic = getTopic(topicId);
  const count = window.MathIbaBAOQuestionEngine?.templatesFor(topicId)?.length || 0;
  const target = Number(topic.templateTarget || 15);
  return count === target ? `${count}/${target} templates ready` : `${count}/${target} templates · incomplete`;
}


function p(question, answer, category, generator, context = '') {
  return { question, answer, category, generator, context, topicId: generatorTopic(generator) };
}
function generatorTopic(id) {
  const found = GENERATORS.find(g => g.id === id);
  return found?.curriculumTopicIds?.[0] || found?.topics?.[0] || TOPICS[0].id;
}
function ri(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function choice(items) { return items[Math.floor(Math.random() * items.length)]; }
function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
function levelLabel(level) {
  if (level >= 15) return 'Calculus III';
  if (level >= 14) return 'Calculus II';
  if (level >= 13) return 'Calculus I';
  const grade = Math.max(1, Math.min(12, Math.floor(level)));
  const part = Math.round((level - grade) * 10);
  return part > 0 ? `Grade ${grade}.${part}` : `Grade ${grade}`;
}
function getTopic(id) { return TOPICS.find(t => t.id === id) || TOPICS[0]; }
function getSection(sectionNumber) { return CURRICULUM_SECTIONS.find(section => section.number === Number(sectionNumber)); }
function getSectionTopics(sectionNumber) { return TOPICS.filter(topic => topic.sectionNumber === Number(sectionNumber)); }
function sectionPracticeTopics(sectionNumber) { return getSectionTopics(sectionNumber).filter(topic => isTopicPracticeReady(topic.id)); }
function makeProblem(level, topicId = null) {
  if (topicId) {
    const topic = getTopic(topicId);
    const engine = window.MathIbaBAOQuestionEngine;
    if (!isTopicPracticeReady(topicId) || !engine) {
      throw new Error(`The complete offline generator pack for ${topic.name} is not available.`);
    }
    const result = engine.generate(topicId, { level });
    result.level = level;
    result.topicId = topicId;
    result.curriculumTopicId = topicId;
    result.topicName = topic.name;
    result.category = topic.name;
    result.sectionNumber = topic.sectionNumber;
    result.sectionName = topic.sectionName;
    result.id = `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
    return result;
  }
  let candidates = GENERATORS.filter(g => level >= g.min && level <= g.max);
  if (!candidates.length) candidates = GENERATORS.filter(g => g.max <= 12 && g.min <= Math.ceil(level));
  if (!candidates.length) candidates = GENERATORS;
  const puzzleCandidates = candidates.filter(generator => generator.challenge);
  const standardCandidates = candidates.filter(generator => !generator.challenge);
  const usePuzzle = puzzleCandidates.length && Math.random() < .24;
  const generator = choice(usePuzzle ? puzzleCandidates : (standardCandidates.length ? standardCandidates : candidates));
  const result = generator.make(level);
  result.level = level;
  result.topicId = result.topicId || generatorTopic(generator.id);
  result.topicName = getTopic(result.topicId).name;
  result.sectionNumber = getTopic(result.topicId).sectionNumber;
  result.id = `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
  result.challenge = !!generator.challenge || !!result.challenge;
  result.templateId = generator.id;
  return result;
}

function freshState() {
  return {
    profileName: 'Guest', placed: false, level: 1, curriculumVersion: CURRICULUM_VERSION,
    stats: { solved: 0, attempted: 0, correctFirst: 0, wrongTotal: 0, currentStreak: 0, bestStreak: 0, lastSolvedDate: null, correctRun: 0 },
    topicStats: {}, history: [],
    daily: { date: localDateKey(), completed: 0, correct: 0, topicId: null, level: null, lastTopicId: null, complete: false, pendingProblem: null, pendingAttemptRecorded: false, pendingHadWrong: false, pendingRetryUsed: false },
    unlimited: { topicIndex: 0, currentAttempts: 0, currentCorrect: 0, mastered: [], started: false },
    adaptive: { topicIndex: 0, currentStreak: 0, mastered: [], started: false },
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
      adaptive: { ...base.adaptive, ...(parsed.adaptive || {}) },
      skips: { ...base.skips, ...(parsed.skips || {}) }
    };
  } catch { return freshState(); }
}
let state = loadState();
if (state.curriculumVersion !== CURRICULUM_VERSION) {
  // Old saves used 19 broad tracks. Do not translate those counters into mastery of 280 narrow topics.
  state.unlimited = { topicIndex: 0, currentAttempts: 0, currentCorrect: 0, mastered: [], started: false };
  state.adaptive = { topicIndex: 0, currentStreak: 0, mastered: [], started: false };
  if (state.daily.topicId && !TOPICS.some(topic => topic.id === state.daily.topicId)) state.daily = { date: localDateKey(), completed: 0, correct: 0, topicId: null, complete: false };
  state.curriculumVersion = CURRICULUM_VERSION;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}
let currentProblem = null;
let session = null;
let solvedCurrent = false;
let currentHadWrong = false;
let currentRetryUsed = false;
let currentAttemptRecorded = false;
let selectedPlotPoint = null;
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
  if (!state.daily || state.daily.date !== localDateKey()) {
    const previousDailyTopic = state.daily?.topicId || state.daily?.lastTopicId || null;
    state.daily = { date: localDateKey(), completed: 0, correct: 0, topicId: null, level: null, lastTopicId: previousDailyTopic, complete: false, pendingProblem: null, pendingAttemptRecorded: false, pendingHadWrong: false, pendingRetryUsed: false };
  }
  // Backfill fields for saves created before resumable Daily Mode was added.
  if (!Object.prototype.hasOwnProperty.call(state.daily, 'pendingProblem')) state.daily.pendingProblem = null;
  if (!Object.prototype.hasOwnProperty.call(state.daily, 'pendingAttemptRecorded')) state.daily.pendingAttemptRecorded = false;
  if (!Object.prototype.hasOwnProperty.call(state.daily, 'pendingHadWrong')) state.daily.pendingHadWrong = false;
  if (!Object.prototype.hasOwnProperty.call(state.daily, 'pendingRetryUsed')) state.daily.pendingRetryUsed = false;
  if (!Object.prototype.hasOwnProperty.call(state.daily, 'lastTopicId')) state.daily.lastTopicId = null;
  if (!Object.prototype.hasOwnProperty.call(state.daily, 'level')) state.daily.level = null;
}
function skipsLeft() { ensureSkipDate(); return Math.max(0, 3 - state.skips.used); }
function accuracy() {
  const count = state.stats.correctFirst + state.stats.wrongTotal;
  return count ? Math.round(state.stats.correctFirst / count * 100) : null;
}
function updateUI() {
  ensureSkipDate();
  const level = state.placed ? levelLabel(state.level) : 'Placement needed';
  $('#header-level').textContent = level;
  $('#home-level').textContent = state.placed ? levelLabel(state.level) : '—';
  const currentAdaptiveTopic = TOPICS[Math.min(state.adaptive.topicIndex, TOPICS.length - 1)];
  $('#home-level-caption').textContent = state.placed
    ? `Adaptive path · ${currentAdaptiveTopic?.name || 'Journey complete'}`
    : 'Complete placement to begin';
  $('#level-track-fill').style.width = `${state.placed ? ((state.level % 1) * 100) : 0}%`;
  $('#home-solved').textContent = state.stats.solved;
  $('#home-accuracy').textContent = accuracy() === null ? '—' : `${accuracy()}%`;
  $('#home-streak').textContent = state.stats.currentStreak;
  $('#skip-count').textContent = `${skipsLeft()} left`;
  $('#skip-pips').innerHTML = Array.from({ length: 3 }, (_, i) => `<span class="${i < state.skips.used ? 'used' : ''}"></span>`).join('');
  $('#today-date').textContent = new Date().toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric' });
  $('#placement-card').hidden = state.placed;
  $('#adaptive-start').textContent = state.placed
    ? (state.adaptive.topicIndex >= TOPICS.length ? 'Restart adaptive progression →' : state.adaptive.started ? 'Continue adaptive progression →' : 'Start adaptive progression →')
    : 'Start placement run →';
  $('#progress-level-value').textContent = state.placed ? levelLabel(state.level) : 'Not placed';
  $('#progress-level-sub').textContent = state.placed
    ? (state.adaptive.topicIndex >= TOPICS.length
      ? 'All curriculum topics completed. Start again to repeat the adaptive path.'
      : `Topic ${state.adaptive.topicIndex + 1} of ${TOPICS.length} · ${state.adaptive.currentStreak}/${window.MathIbaBAOProgression.ADAPTIVE_REQUIRED_STREAK} consecutive first-try correct to advance.`)
    : 'Complete a placement run to establish your starting level.';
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
  $('#daily-topic-label').textContent = suggestedTopic ? suggestedTopic.name : 'No ready topic packs';
  $('#daily-complete-note').hidden = !state.daily.complete;
  $('#start-daily').disabled = state.daily.complete;
  $('#start-daily').textContent = state.daily.complete
    ? 'Daily session complete ✓'
    : state.daily.completed >= 15
      ? 'Finish daily session →'
      : state.daily.completed > 0 || state.daily.pendingProblem
        ? 'Resume daily session →'
        : 'Start daily session →';
  $('#daily-review').hidden = !state.daily.complete;
  $('#daily-review').textContent = state.daily.complete && suggestedTopic ? `Practice ${suggestedTopic.name} again →` : 'Continue practicing today’s topic →';
  const currentUnlimitedTopic = TOPICS[Math.min(state.unlimited.topicIndex, TOPICS.length - 1)];
  $('#unlimited-current').textContent = state.unlimited.topicIndex >= TOPICS.length ? 'All 280 topics mastered' : `Topic ${state.unlimited.topicIndex + 1} of ${TOPICS.length} · ${currentUnlimitedTopic.name} · ${state.unlimited.currentAttempts}/12 attempts`;
  renderMastery();
  renderHistory();
  renderAchievements();
  renderTopics();
  renderRetain();
}

function renderTopicPreviews() {
  const list = TOPICS.filter(topic => isTopicPracticeReady(topic.id)).slice(0, 4);
  $('#topic-preview-grid').innerHTML = list.map(topic => `
    <button class="topic-card" data-practice-topic="${topic.id}"><span class="topic-arrow">↗</span><span class="topic-symbol">${topic.icon}</span><strong>${escapeHTML(topic.name)}</strong><small>${escapeHTML(topic.sectionName)}</small></button>
  `).join('') || '<div class="empty-state">Topic packs are being prepared.</div>';
}
function renderTopics(filter = 'all') {
  const sections = CURRICULUM_SECTIONS.filter(section => filter === 'all' || section.group === filter);
  const engineCoverage = window.MathIbaBAOQuestionEngine?.coverage();
  if (engineCoverage) {
    $('#curriculum-coverage-label').textContent = `${engineCoverage.implementedTemplates.toLocaleString()} registered template entries · ${engineCoverage.implementedTopics}/${engineCoverage.topicCount} topics`;
    $('#curriculum-coverage-fill').style.width = `${engineCoverage.plannedTemplates ? engineCoverage.implementedTemplates / engineCoverage.plannedTemplates * 100 : 0}%`;
    $('#curriculum-target-label').textContent = 'All catalog topics have offline generator packs. Fresh problem values are generated locally; no AI or API calls are required.';
  }
  $('#sections-grid').hidden = false;
  $('#section-detail').hidden = true;
  $('#sections-grid').innerHTML = sections.map(section => {
    const all = getSectionTopics(section.number);
    const ready = sectionPracticeTopics(section.number).length;
    return `<article class="section-track-card">
      <div class="section-track-top"><span class="section-track-icon">${section.icon}</span><span class="topic-grade">${escapeHTML(section.grade)}</span></div>
      <strong>Section ${section.number} · ${escapeHTML(section.name)}</strong>
      <p>${all.length} topics · ${ready}/${all.length} have practice generators</p>
      <div class="section-track-bottom"><span>${ready === all.length ? 'All topics can be practiced' : ready ? 'Partial topic coverage' : 'Generator packs in development'}</span><button class="button button-secondary" data-open-section="${section.number}">Open section →</button></div>
    </article>`;
  }).join('');
}
function openSectionDetail(sectionNumber) {
  const section = getSection(sectionNumber);
  if (!section) return;
  const topics = getSectionTopics(sectionNumber);
  const ready = topics.filter(topic => isTopicPracticeReady(topic.id));
  const remaining = topics.length - ready.length;
  $('#sections-grid').hidden = true;
  $('#section-detail').hidden = false;
  $('#section-detail-title').textContent = `Section ${section.number} · ${section.name}`;
  $('#section-detail-grade').textContent = `${section.grade} · ${topics.length} topics`;
  $('#section-detail-coverage').textContent = ready.length === topics.length
    ? `All ${topics.length} topics have practice generators. Section practice cycles through every topic in order.`
    : ready.length
      ? `Section practice currently covers all ${ready.length} topics with generators. ${remaining} topic packs are still being developed and are not included yet.`
      : `No topic generators are ready in this section yet. Each topic is listed below as it is developed.`;
  $('#practice-whole-section').disabled = ready.length === 0;
  $('#practice-whole-section').textContent = ready.length === topics.length
    ? `Practice entire section · ${topics.length} topics →`
    : `Practice section · ${ready.length}/${topics.length} available topics →`;
  $('#section-topics-grid').innerHTML = topics.map((topic, index) => {
    const stat = state.topicStats[topic.id];
    const canPractice = isTopicPracticeReady(topic.id);
    return `<article class="section-topic-row">
      <div class="section-topic-order">${String(index + 1).padStart(2,'0')}</div>
      <div class="section-topic-main"><strong>${escapeHTML(topic.name)}</strong><small>${escapeHTML(topic.difficultyBand || 'Topic')} · ${stat ? `${stat.attempts} attempts · ${Math.round(stat.mastery)}% practice mastery` : 'Not attempted yet'}</small></div>
      <div class="section-topic-actions"><span class="topic-pack-status ${canPractice ? 'ready' : 'pending'}">${escapeHTML(topicPackStatus(topic.id))}</span><button class="button ${canPractice ? 'button-secondary' : 'button-ghost'}" data-practice-topic="${topic.id}" ${canPractice ? '' : 'disabled'}>${canPractice ? 'Practice topic' : 'In development'}</button></div>
    </article>`;
  }).join('');
  $('#section-detail').dataset.sectionNumber = String(sectionNumber);
}
function beginSectionPractice(sectionNumber) {
  const section = getSection(sectionNumber);
  const allTopics = getSectionTopics(sectionNumber);
  const readyTopics = sectionPracticeTopics(sectionNumber);
  if (!section || !readyTopics.length) { showToast('No validated topic generators are ready in this section yet.'); return; }
  const topicIds = readyTopics.map(topic => topic.id);
  session = { mode: 'section-practice', sectionNumber: section.number, sectionName: section.name, topicIds, sectionCursor: 0, index: 0, fullCoverage: topicIds.length === allTopics.length };
  showToast(session.fullCoverage
    ? `Section practice started: all ${topicIds.length} topics in ${section.name}.`
    : `Section practice started: all ${topicIds.length} currently available topics in ${section.name}. ${allTopics.length - topicIds.length} topic packs remain in development.`);
  launchNextSectionProblem();
}
function launchNextSectionProblem() {
  if (!session || session.mode !== 'section-practice') return;
  const topicId = window.MathIbaBAOProgression.nextSectionTopic(session.topicIds, session.sectionCursor);
  session.sectionCursor++;
  session.topicId = topicId;
  const topic = getTopic(topicId);
  const level = topicLevel(topic);
  session.topicLevel = level;
  launchProblem(makeProblem(level, topicId));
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
    return `<button class="topic-track-card" data-practice-topic="${topic.id}"><div class="topic-track-top"><span class="topic-track-icon">${topic.icon}</span><span class="topic-grade">${topic.grade}</span></div><strong>${topic.name}</strong><p>${topic.description}</p><div class="topic-track-bottom"><span>${stat.wrong} missed · ${stat.attempts} attempts</span><b>${Math.round(stat.mastery)}% mastery · Review →</b></div></button>`;
  }).join('') : '<div class="empty-state">Your Retain topics will appear here after you have tried some problems.</div>';
  const mistakes = state.history.filter(item => ['incorrect', 'unknown'].includes(item.result)).slice(0, 8);
  $('#retain-mistakes').innerHTML = mistakes.length ? mistakes.map(item => `<div class="history-item"><span class="history-status wrong">×</span><div class="history-main"><strong>${escapeHTML(item.question)}</strong><small>${escapeHTML(item.category)} · ${escapeHTML(item.level)}</small></div><div class="history-answer">${item.result === 'unknown' ? 'I don’t know' : `Entry: ${escapeHTML(item.answer || '—')}`}<button class="text-button retain-practice" data-practice-topic="${escapeHTML(item.topicId || TOPICS[0].id)}">Practice topic →</button></div></div>`).join('') : '<div class="empty-state">No missed questions recorded yet.</div>';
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
  if (state.adaptive.topicIndex >= TOPICS.length) {
    state.adaptive = { topicIndex: 0, currentStreak: 0, mastered: [], started: false };
  }
  if (window.MathIbaBAOProgression.hasAdaptiveMastery(state.adaptive.currentStreak)) {
    const nextTopic = advanceAdaptiveTopicIfMastered();
    if (!nextTopic) return;
  }
  state.adaptive.topicIndex = Math.max(0, Math.min(state.adaptive.topicIndex || 0, TOPICS.length - 1));
  state.adaptive.started = true;
  const topic = TOPICS[state.adaptive.topicIndex];
  if (!topic || !isTopicPracticeReady(topic.id)) { if (topic) pauseAtUnavailableTopic(topic); else showToast('No curriculum topics are available yet.'); return; }
  const level = topicLevel(topic);
  session = { mode: 'adaptive', topicId: topic.id, index: 0, startLevel: level };
  saveState();
  launchProblem(makeProblem(level, topic.id));
}
function topicLevel(topic) {
  // Keep practice near the user's current level while respecting this topic's grade band.
  return clamp(state.level || topic.range[0], topic.range[0], topic.range[1]);
}
function getDailyTopic() {
  const level = state.placed ? state.level : 1;
  const options = TOPICS.filter(topic => isTopicPracticeReady(topic.id));
  const dayNumber = Math.floor(Date.parse(`${localDateKey()}T00:00:00+08:00`) / 86400000);
  const topicId = window.MathIbaBAOProgression.selectDailyTopic(options, level, state.daily?.lastTopicId || null, dayNumber);
  return topicId ? getTopic(topicId) : null;
}
function beginDaily() {
  if (!state.placed) { beginPlacement(); showToast('Complete placement first. Daily Mode will use your assessed level.'); return; }
  ensureSkipDate();
  if (state.daily.complete) { showToast('Today’s Daily Mode is already complete.'); return; }

  // Older builds counted the first answer attempt as a completed question.
  // If such a save is sitting at 15/15 but was never finalized, reopen the
  // fifteenth slot instead of leaving the Resume button stuck.
  if (state.daily.completed >= 15 && !state.daily.pendingProblem) {
    state.daily.completed = 14;
    state.daily.complete = false;
  }

  if (!state.daily.topicId) {
    const selectedTopic = getDailyTopic();
    if (!selectedTopic) { showToast('Daily Mode has no validated topic packs available yet.'); return; }
    state.daily.topicId = selectedTopic.id;
    state.daily.level = state.level;
  }
  const topic = getTopic(state.daily.topicId);
  const pending = state.daily.pendingProblem && state.daily.pendingProblem.topicId === topic.id
    ? state.daily.pendingProblem
    : null;
  const pendingFlags = {
    attemptRecorded: !!state.daily.pendingAttemptRecorded,
    hadWrong: !!state.daily.pendingHadWrong,
    retryUsed: !!state.daily.pendingRetryUsed
  };

  if (typeof state.daily.level !== 'number' || !Number.isFinite(state.daily.level)) state.daily.level = topicLevel(topic);
  session = { mode: 'daily', topicId: topic.id, index: state.daily.completed, startLevel: clamp(state.daily.level, topic.range[0], topic.range[1]) };
  if (pending) {
    launchProblem(pending);
    // launchProblem initializes a fresh question by default; restore the
    // saved first-attempt/retry state after rendering the pending problem.
    currentAttemptRecorded = pendingFlags.attemptRecorded;
    currentHadWrong = pendingFlags.hadWrong;
    currentRetryUsed = pendingFlags.retryUsed;
    state.daily.pendingProblem = pending;
    state.daily.pendingAttemptRecorded = pendingFlags.attemptRecorded;
    state.daily.pendingHadWrong = pendingFlags.hadWrong;
    state.daily.pendingRetryUsed = pendingFlags.retryUsed;
    if (pendingFlags.hadWrong) {
      $('#answer-feedback').textContent = pendingFlags.retryUsed
        ? 'Your first attempt was incorrect. The remaining retry is ready.'
        : 'Your previous attempt was incorrect. You have one more attempt.';
      $('#answer-feedback').className = 'answer-feedback wrong';
    }
    saveState();
    return;
  }

  saveState();
  launchProblem(makeProblem(session.startLevel, session.topicId));
}
function beginDailyReview() {
  if (!state.daily.topicId) return;
  const topic = getTopic(state.daily.topicId);
  session = { mode: 'daily-review', topicId: topic.id, index: 0, startLevel: topicLevel(topic), topicLevel: topicLevel(topic) };
  launchProblem(makeProblem(session.startLevel, topic.id));
}
function pauseAtUnavailableTopic(topic) {
  saveState();
  session = null;
  $('#problem-screen').hidden = true;
  currentProblem = null;
  resetSketchWorkspace();
  showView('topics');
  renderTopics('all');
  openSectionDetail(topic.sectionNumber);
  showToast(`Next in order: ${topic.name}. Its validated question pack is still in development; no topic was skipped.`);
}
function beginUnlimited() {
  if (!state.placed) { beginPlacement(); showToast('Complete placement first. Unlimited Mode will start from your assessed level.'); return; }
  if (state.unlimited.topicIndex >= TOPICS.length) {
    state.unlimited = { topicIndex: 0, currentAttempts: 0, currentCorrect: 0, mastered: [], started: false };
  }
  if (!state.unlimited.started) {
    // Placement sets problem difficulty only. It never skips curriculum topics.
    state.unlimited.topicIndex = Math.max(0, Math.min(state.unlimited.topicIndex || 0, TOPICS.length - 1));
    state.unlimited.started = true;
  }
  saveState();
  const idx = Math.min(state.unlimited.topicIndex, TOPICS.length - 1);
  const topic = TOPICS[idx];
  if (!isTopicPracticeReady(topic.id)) { pauseAtUnavailableTopic(topic); return; }
  const level = Math.max(topic.range[0], Math.min(topic.range[1], state.level));
  session = { mode: 'unlimited', topicId: topic.id, index: state.unlimited.currentAttempts, startLevel: level };
  launchProblem(makeProblem(level, topic.id));
}
function beginTopic(topicId) {
  if (!isTopicPracticeReady(topicId)) { showToast('This topic-specific generator pack is still in development. Choose a topic marked ready.'); return; }
  const topic = getTopic(topicId);
  const startLevel = state.placed ? clamp(state.level, topic.range[0], topic.range[1]) : Math.max(topic.range[0], 1);
  session = { mode: 'topic', topicId, index: 0, startLevel, topicLevel: startLevel };
  launchProblem(makeProblem(startLevel, topicId));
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
  $('#problem-visual').hidden = !problem.visual;
  $('#problem-visual').innerHTML = problem.visual || '';
  const choiceBox = $('#choice-options');
  choiceBox.hidden = !Array.isArray(problem.options);
  choiceBox.innerHTML = Array.isArray(problem.options) ? problem.options.map((option, index) => `<button class="choice-option" type="button" data-choice="${escapeHTML(option)}"><span class="choice-letter">${String.fromCharCode(65 + index)}</span><span>${escapeHTML(option)}</span></button>`).join('') : '';
  const isPlot = !!problem.plotTask;
  $('#graph-answer').hidden = !isPlot;
  if (isPlot) renderAnswerGraph();
  $('#answer-label').hidden = Array.isArray(problem.options) || isPlot;
  $('#math-editor-shell').hidden = Array.isArray(problem.options) || isPlot;
  $('#problem-category').textContent = problem.challenge ? `Puzzle challenge · ${problem.category}` : problem.category;
  $('#problem-level-label').textContent = levelLabel(problem.level);
  $('#problem-difficulty').textContent = `Difficulty ${Math.max(1, Math.min(10, Math.round(problem.level % 1 ? 4 + problem.level % 1 * 5 : problem.level)))} / 10`;
  let countLabel = (session?.index || 0) + 1;
  if (session?.mode === 'daily') countLabel = state.daily.completed + 1;
  if (session?.mode === 'unlimited') countLabel = state.unlimited.currentAttempts + 1;
  $('#problem-number').textContent = `Problem ${String(countLabel).padStart(2, '0')}`;
  const modeLabels = {
    topic: `${getTopic(session.topicId).name} · Topic practice`,
    'section-practice': `Section practice · ${session.sectionName}`,
    'daily-review': `${getTopic(session.topicId).name} · Daily review`,
    daily: `Daily Mode · ${getTopic(session.topicId).name}`,
    unlimited: `Unlimited Mode · ${getTopic(session.topicId).name}`,
    placement: `Placement run · ${session.index + 1} of 10`,
    adaptive: session?.topicId ? `${getTopic(session.topicId).name} · Adaptive progression · ${state.adaptive.currentStreak}/${window.MathIbaBAOProgression.ADAPTIVE_REQUIRED_STREAK} streak` : 'Adaptive progression'
  };
  $('#problem-track-label').textContent = modeLabels[session?.mode] || 'Mathematics practice';
  if (session?.mode === 'daily') {
    $('#problem-progress-bar').style.width = `${Math.min(100, state.daily.completed / 15 * 100)}%`;
    // Save the exact question so Resume Daily can restore an unfinished problem.
    state.daily.pendingProblem = problem;
    state.daily.pendingAttemptRecorded = false;
    state.daily.pendingHadWrong = false;
    state.daily.pendingRetryUsed = false;
    saveState();
  }
  else if (session?.mode === 'unlimited') $('#problem-progress-bar').style.width = `${Math.min(100, state.unlimited.currentAttempts / 12 * 100)}%`;
  else if (session?.mode === 'adaptive') $('#problem-progress-bar').style.width = `${Math.min(100, state.adaptive.currentStreak / window.MathIbaBAOProgression.ADAPTIVE_REQUIRED_STREAK * 100)}%`;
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
  const svg = $('#answer-graph');
  const width = 360, height = 280, pad = 24, units = 10;
  let lines = '';
  for (let i=-units;i<=units;i++) {
    const x = pad + (i + units) * (width - pad*2)/(units*2);
    const y = pad + (units - i) * (height - pad*2)/(units*2);
    lines += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${height-pad}" class="graph-gridline"/><line x1="${pad}" y1="${y}" x2="${width-pad}" y2="${y}" class="graph-gridline"/>`;
  }
  const axisX = pad + units*(width-pad*2)/(units*2), axisY = pad + units*(height-pad*2)/(units*2);
  svg.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Tap the coordinate plane to plot the requested point">${lines}<line x1="${pad}" y1="${axisY}" x2="${width-pad}" y2="${axisY}" class="graph-axis"/><line x1="${axisX}" y1="${pad}" x2="${axisX}" y2="${height-pad}" class="graph-axis"/><text x="${width-15}" y="${axisY-8}" class="graph-axis-label">x</text><text x="${axisX+8}" y="14" class="graph-axis-label">y</text><circle id="answer-graph-point" cx="0" cy="0" r="7" class="graph-user-point" opacity="0"/></svg>`;
  $('#plot-selection-label').textContent = 'Tap the grid to place your point.';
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
    // Daily completion increments only when this question is fully resolved.
    // First-attempt accuracy is still recorded immediately and is never erased by a retry.
    state.daily.pendingAttemptRecorded = true;
    state.daily.pendingHadWrong = !isCorrect;
    state.daily.pendingRetryUsed = currentRetryUsed;
    if (isCorrect) state.daily.correct++;
  }
  if (session?.mode === 'unlimited') {
    state.unlimited.currentAttempts++;
    if (isCorrect) state.unlimited.currentCorrect++;
  }
  if (session?.mode === 'adaptive') {
    state.adaptive.currentStreak = isCorrect ? state.adaptive.currentStreak + 1 : 0;
    $('#problem-progress-bar').style.width = `${Math.min(100, state.adaptive.currentStreak / window.MathIbaBAOProgression.ADAPTIVE_REQUIRED_STREAK * 100)}%`;
    $('#problem-track-label').textContent = `${getTopic(session.topicId).name} · Adaptive progression · ${state.adaptive.currentStreak}/${window.MathIbaBAOProgression.ADAPTIVE_REQUIRED_STREAK} streak`;
  }
  if (session?.mode === 'placement' && isCorrect) placementCorrectCount++;
}
function showCompletedResult(isCorrect, detail) {
  solvedCurrent = true;
  if (session?.mode === 'daily' && state.daily.pendingProblem) {
    state.daily.completed = Math.min(15, state.daily.completed + 1);
    state.daily.pendingProblem = null;
    state.daily.pendingAttemptRecorded = false;
    state.daily.pendingHadWrong = false;
    state.daily.pendingRetryUsed = false;
    if (state.daily.completed >= 15) state.daily.complete = true;
  }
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
    if (session?.mode === 'daily') {
      state.daily.pendingAttemptRecorded = true;
      state.daily.pendingHadWrong = true;
      state.daily.pendingRetryUsed = true;
    }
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
  if (session?.mode === 'topic' || session?.mode === 'daily-review') {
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
  return window.MathIbaBAOProgression.hasMastery(state.unlimited.currentAttempts, state.unlimited.currentCorrect);
}

function formatAnswer(value) {
  if (typeof value === 'string') return value;
  if (!Number.isFinite(value)) return String(value);
  return Number(value.toPrecision(8)).toString();
}
function checkAnswer() {
  if (!currentProblem || solvedCurrent) return;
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
  if (session?.mode === 'daily') {
    if (state.daily.completed >= 15) { completeDailySession(); return; }
    session.index = state.daily.completed;
    launchProblem(makeProblem(session.startLevel, session.topicId)); return;
  }
  if (session?.mode === 'unlimited') {
    if (unlimitedMasteryMet()) {
      const completedTopic = getTopic(session.topicId);
      if (!state.unlimited.mastered.includes(completedTopic.id)) state.unlimited.mastered.push(completedTopic.id);
      state.unlimited.topicIndex = window.MathIbaBAOProgression.advanceIfMastered(state.unlimited.topicIndex, TOPICS.length, state.unlimited.currentAttempts, state.unlimited.currentCorrect);
      state.unlimited.currentAttempts = 0;
      state.unlimited.currentCorrect = 0;
      if (state.unlimited.topicIndex < TOPICS.length) {
        const nextTopic = TOPICS[state.unlimited.topicIndex];
        state.level = Math.max(state.level, nextTopic.range[0]);
        saveState(); updateUI();
        if (!isTopicPracticeReady(nextTopic.id)) { pauseAtUnavailableTopic(nextTopic); return; }
        showToast(`${completedTopic.name} mastered · next in order: ${nextTopic.name}`);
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
  if (session?.mode === 'section-practice') {
    session.index++;
    launchNextSectionProblem(); return;
  }
  if (session?.mode === 'topic' || session?.mode === 'daily-review') {
    session.index++;
    const topic = getTopic(session.topicId);
    const level = clamp(session.topicLevel || session.startLevel, topic.range[0], topic.range[1]);
    launchProblem(makeProblem(level, session.topicId)); return;
  }
  if (session?.mode === 'adaptive') {
    if (window.MathIbaBAOProgression.hasAdaptiveMastery(state.adaptive.currentStreak)) {
      const nextTopic = advanceAdaptiveTopicIfMastered();
      if (!nextTopic) return;
      session.topicId = nextTopic.id;
      session.startLevel = topicLevel(nextTopic);
      session.index = 0;
      launchProblem(makeProblem(session.startLevel, nextTopic.id)); return;
    }
    session.index++;
    const topic = getTopic(session.topicId);
    const level = topicLevel(topic);
    saveState(); updateUI();
    launchProblem(makeProblem(level, topic.id));
  }
}
function completeUnlimitedJourney() {
  $('#problem-screen').hidden = true; session = null; currentProblem = null;
  resetSketchWorkspace(); updateUI(); showView('home');
  showToast('All 280 MathIbaBAO topics mastered. You can restart Unlimited Mode from the beginning.');
}
function completeAdaptiveJourney() {
  $('#problem-screen').hidden = true; session = null; currentProblem = null;
  resetSketchWorkspace(); updateUI(); showView('home');
  showToast('Adaptive Progression complete · all 280 topics cleared with five correct answers in a row.');
}
function advanceAdaptiveTopicIfMastered() {
  if (!window.MathIbaBAOProgression.hasAdaptiveMastery(state.adaptive.currentStreak)) return null;
  const completedTopic = TOPICS[state.adaptive.topicIndex];
  if (!completedTopic) {
    state.adaptive.currentStreak = 0;
    saveState();
    return null;
  }

  if (!state.adaptive.mastered.includes(completedTopic.id)) state.adaptive.mastered.push(completedTopic.id);
  state.adaptive.topicIndex = window.MathIbaBAOProgression.nextTopicIndex(state.adaptive.topicIndex, TOPICS.length);
  state.adaptive.currentStreak = 0;
  if (state.adaptive.topicIndex >= TOPICS.length) {
    saveState(); completeAdaptiveJourney(); return null;
  }

  const nextTopic = TOPICS[state.adaptive.topicIndex];
  state.level = Math.max(state.level, nextTopic.range[0]);
  saveState(); updateUI();
  if (!isTopicPracticeReady(nextTopic.id)) { pauseAtUnavailableTopic(nextTopic); return null; }
  showToast(`${completedTopic.name} cleared · next topic: ${nextTopic.name}`);
  return nextTopic;
}
function skipProblem() {
  if (solvedCurrent) { nextProblem(); return; }
  if (skipsLeft() <= 0) { showToast('You have used all three skips for today.'); return; }
  state.skips.used++;
  recordHistory(currentProblem, 'skipped', 'Skipped');
  state.stats.currentStreak = 0; state.stats.correctRun = 0;
  if (session?.mode === 'adaptive') state.adaptive.currentStreak = 0;
  saveState(); updateProblemSkips();
  if (session?.mode === 'placement') {
    session.index++;
    if (session.index >= session.levels.length) {
      state.placed = true; state.level = clamp(Math.round(1 + placementCorrectCount * 1.1), 1, 12);
      session = null; currentProblem = null; resetSketchWorkspace(); $('#problem-screen').hidden = true; updateUI(); showView('home');
      showToast(`Placement complete · ${levelLabel(state.level)}`); return;
    }
    launchProblem(makeProblem(session.levels[session.index]));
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
      state = { ...fresh, ...parsed, stats: { ...fresh.stats, ...parsed.stats }, daily: { ...fresh.daily, ...(parsed.daily || {}) }, unlimited: { ...fresh.unlimited, ...(parsed.unlimited || {}) }, adaptive: { ...fresh.adaptive, ...(parsed.adaptive || {}) }, skips: { ...fresh.skips, ...(parsed.skips || {}) }, history: parsed.history.slice(0, MAX_HISTORY), topicStats: parsed.topicStats || {} };
      saveState(); updateUI(); showToast('Progress restored on this device.');
    } catch { showToast('That file is not a valid MathIbaBAO backup.'); }
  };
  reader.readAsText(file);
}

// Event wiring
$$('[data-nav]').forEach(button => button.addEventListener('click', () => showView(button.dataset.nav)));
$('#placement-start').addEventListener('click', beginPlacement);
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
$('#answer-graph').addEventListener('click', event => { if (!currentProblem?.plotTask || solvedCurrent) return; const point = event.target.closest('svg')?.createSVGPoint(); const svg = $('#answer-graph svg'); if (!point || !svg) return; point.x = event.clientX; point.y = event.clientY; const p = point.matrixTransform(svg.getScreenCTM().inverse()); const x = Math.round((p.x - 180) / 15.6); const y = Math.round((140 - p.y) / 11.6); selectedPlotPoint = { x: clamp(x, -10, 10), y: clamp(y, -10, 10) }; const cx = 24 + (selectedPlotPoint.x + 10) * 15.6; const cy = 24 + (10 - selectedPlotPoint.y) * 11.6; const dot = svg.querySelector('#answer-graph-point'); dot.setAttribute('cx', cx); dot.setAttribute('cy', cy); dot.setAttribute('opacity', '1'); $('#plot-selection-label').textContent = `Selected point: (${selectedPlotPoint.x}, ${selectedPlotPoint.y})`; });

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
$('#start-curriculum-pilot').addEventListener('click', () => beginTopic('s01-01-counting-and-number-recognition'));
$('#sections-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-open-section]');
  if (button) openSectionDetail(Number(button.dataset.openSection));
});
$('#back-to-sections').addEventListener('click', () => renderTopics($('.filter-pill.selected')?.dataset.filter || 'all'));
$('#practice-whole-section').addEventListener('click', () => beginSectionPractice(Number($('#section-detail').dataset.sectionNumber)));
$('#section-topics-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-practice-topic]');
  if (button && !button.disabled) beginTopic(button.dataset.practiceTopic);
});
document.addEventListener('click', event => {
  const topicButton = event.target.closest('[data-practice-topic]');
  if (topicButton && !topicButton.disabled && !$('#section-topics-grid').contains(topicButton)) beginTopic(topicButton.dataset.practiceTopic);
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
