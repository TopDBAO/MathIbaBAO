const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(__dirname + '/app.js', 'utf8');
const start = source.indexOf('const PUZZLE_GENERATORS = [');
const end = source.indexOf('\n];\nGENERATORS.push(...PUZZLE_GENERATORS);', start);
assert.ok(start >= 0 && end > start, 'puzzle generator declaration must exist');
const arraySource = source.slice(start + 'const PUZZLE_GENERATORS = '.length, end + 2);
function ri(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function choice(values) { return values[Math.floor(Math.random() * values.length)]; }
function p(question, answer, category, generator, context = '') { return { question, answer, category, generator, context }; }
const generators = new Function('ri', 'choice', 'p', `return ${arraySource};`)(ri, choice, p);
assert.equal(generators.length, 18, 'expected 18 puzzle generator families');
const byId = Object.fromEntries(generators.map(g => [g.id, g]));

for (const g of generators) {
  for (let i = 0; i < 300; i++) {
    const item = g.make();
    assert.ok(item && typeof item.question === 'string' && item.question.length > 10, `${g.id}: question text`);
    assert.ok(Number.isFinite(Number(item.answer)), `${g.id}: finite numeric answer`);
    assert.equal(item.challenge, true, `${g.id}: challenge flag`);
    const q = item.question;
    const a = Number(item.answer);
    switch (g.id) {
      case 'puzzle-digit-reversal': {
        const [, digitSum, difference] = q.match(/digits whose sum is (\d+).*number (\d+) larger/);
        const tens = Math.floor(a / 10), ones = a % 10;
        assert.equal(tens + ones, Number(digitSum));
        assert.equal((ones * 10 + tens) - a, Number(difference));
        break;
      }
      case 'puzzle-factor-pair': {
        const [, product, sum] = q.match(/product of (\d+) and a sum of (\d+)/);
        const other = Number(product) / a;
        assert.equal(a * other, Number(product));
        assert.equal(a + other, Number(sum));
        assert.ok(a <= other);
        break;
      }
      case 'puzzle-divisibility-remainder': {
        const [, r1, d1, r2, d2] = q.match(/remainder of (\d+) when divided by (\d+).*remainder of (\d+) when divided by (\d+)/);
        assert.equal(a % Number(d1), Number(r1));
        assert.equal(a % Number(d2), Number(r2));
        for (let n = 1; n < a; n++) assert.ok(n % Number(d1) !== Number(r1) || n % Number(d2) !== Number(r2), 'must be smallest positive solution');
        break;
      }
      case 'puzzle-triangle-angle-chase': {
        const [, vertex] = q.match(/vertex angle of (\d+)°/);
        assert.equal(a, 180 - (180 - Number(vertex)) / 2);
        break;
      }
      case 'puzzle-rectangle-dimensions': {
        const [, extra, perimeter] = q.match(/is (\d+) more than twice its width.*perimeter is (\d+)/);
        assert.equal(2 * ((2 * a + Number(extra)) + a), Number(perimeter));
        break;
      }
      case 'puzzle-consecutive-integers': {
        const [, count, sum] = q.match(/sum of (\d+) consecutive positive integers is (\d+)/);
        const n = Number(count), total = Array.from({length:n}, (_,k) => a+k).reduce((x,y)=>x+y,0);
        assert.equal(total, Number(sum));
        break;
      }
      case 'puzzle-missing-mean': {
        const [, mean, listed] = q.match(/mean of ([\d.]+).*are ([\d, ]+)\. What is the missing number/);
        const values = listed.split(',').map(Number);
        assert.equal((values.reduce((x,y)=>x+y,0)+a)/5, parseFloat(mean));
        break;
      }
      case 'puzzle-two-draw-probability': {
        const [, red, blue] = q.match(/contains (\d+) red and (\d+) blue/);
        const expected = Number(red)/(Number(red)+Number(blue)) * (Number(red)-1)/(Number(red)+Number(blue)-1);
        assert.ok(Math.abs(a-expected) < 1e-12);
        break;
      }
      case 'puzzle-midpoint-endpoint': {
        const [, mx] = q.match(/midpoint of segment AB is M\((-?\d+),/);
        const [, ax] = q.match(/A is \((-?\d+),/);
        assert.equal(a, 2*Number(mx)-Number(ax));
        break;
      }
      case 'puzzle-pythagorean-triple': {
        const [, leg1, leg2] = q.match(/legs of (\d+) and (\d+) units/);
        assert.equal(a*a, Number(leg1)**2 + Number(leg2)**2);
        break;
      }
      case 'puzzle-composite-functions': {
        const [, coefficient, sign, offset, c, x] = q.match(/f\(x\) = (\d+)x ([+−-]) (\d+) and g\(x\) = x² \+ (\d+)\. Find f\(g\((-?\d+)\)\)/);
        const b = (sign === '−' || sign === '-') ? -Number(offset) : Number(offset);
        assert.equal(a, Number(coefficient)*(Number(x)**2+Number(c))+b);
        break;
      }
      case 'puzzle-quadratic-roots': {
        const [, sum, product] = q.match(/sum of its roots is (-?\d+) and their product is (-?\d+)/);
        const other = Number(sum)-a;
        assert.ok(Math.abs(a*other-Number(product)) < 1e-12);
        assert.ok(a > other);
        break;
      }
      case 'puzzle-derivative-tangent': {
        const [, coefficient, exponent, x] = q.match(/f\(x\) = (\d+)x\^(\d+).*at x = (-?\d+)/);
        assert.equal(a, Number(coefficient)*Number(exponent)*Number(x)**(Number(exponent)-1));
        break;
      }
      case 'puzzle-vector-missing-component': {
        const [, ux, uy, uz] = q.match(/u = \((-?\d+), (-?\d+), (-?\d+)\)/);
        const [, vx, vy] = q.match(/v = \((-?\d+), (-?\d+),/);
        assert.ok(Math.abs(Number(ux)*Number(vx)+Number(uy)*Number(vy)+Number(uz)*a) < 1e-12);
        break;
      }
      case 'puzzle-gcf-lcm-consecutive-ratio': {
        const [, gcd, lcm] = q.match(/GCF of (\d+) and an LCM of (\d+)/);
        const reduced = a / Number(gcd);
        assert.ok(Number.isInteger(reduced) && reduced >= 2);
        assert.equal(Number(gcd) * reduced * (reduced + 1), Number(lcm));
        assert.equal(a, Number(gcd) * reduced);
        break;
      }
      case 'puzzle-clock-angle': {
        const [, hour, minute] = q.match(/exactly (\d+):(\d+)/);
        const hourAngle = (Number(hour) % 12) * 30 + Number(minute) * .5;
        const minuteAngle = Number(minute) * 6;
        const diff = Math.abs(hourAngle - minuteAngle);
        assert.equal(a, Math.min(diff, 360-diff));
        break;
      }
      case 'puzzle-three-consecutive-product': {
        const [, product] = q.match(/integers is (\d+)/);
        assert.equal(a*(a-1)*(a+1), Number(product));
        break;
      }
      case 'puzzle-equal-distance-average-speed': {
        const [, speed1, speed2] = q.match(/at (\d+) km\/h and returns .* at (\d+) km\/h/);
        const expected = 2*Number(speed1)*Number(speed2)/(Number(speed1)+Number(speed2));
        assert.ok(Math.abs(a-expected)<1e-12);
        break;
      }
    }
  }
}
console.log(`Puzzle generators: ${generators.length} families × 300 instances = ${generators.length*300} validated instances.`);
