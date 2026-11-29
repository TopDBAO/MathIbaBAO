/* MathIbaBAO Curriculum Question Engine
 * Offline-first algorithmic packs for every topic in the 280-topic catalog.
 * Each topic receives its catalog-assigned 15–30 registered generator-template entries. Entries use reusable topic-specific algorithms and randomized parameter sets.
 */
(function (root) {
  'use strict';
  const catalog = root.MATHIBABAO_CURRICULUM || { sections: [], topicCount: 0 };
  const packs = new Map();
  const decks = new Map();
  const templateNames = [
    'Direct application', 'Find a missing value', 'Reverse the relationship', 'Everyday word problem',
    'Compare two cases', 'Multi-step calculation', 'Visual or diagram problem', 'Check a mathematical claim',
    'Complete a table or pattern', 'Estimate or approximate', 'Equivalent representation', 'Use a condition to determine a value',
    'Reasoning puzzle', 'Constrained challenge', 'Multi-step puzzle',
    'Multi-clue puzzle · advanced', 'Transfer problem · advanced', 'Challenge synthesis · advanced',
    'Reverse-engineering puzzle', 'Error-detection puzzle', 'Visual reasoning challenge',
    'Optimization puzzle', 'Constraint-satisfaction puzzle', 'Proof-by-counterexample challenge',
    'Real-world modelling challenge', 'Two-stage reasoning challenge', 'Compare strategies challenge',
    'Deduction puzzle', 'Mixed-representation challenge', 'Extension problem'
  ];

  function makeRng(seed) {
    if (typeof seed !== 'number') return Math.random;
    let x = seed >>> 0;
    return () => { x += 0x6D2B79F5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const ri = (r, a, b) => Math.floor(r() * (b - a + 1)) + a;
  const pick = (r, xs) => xs[ri(r, 0, xs.length - 1)];
  const shuffle = (r, xs) => { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const round = (n, places = 4) => Number(n.toFixed(places));
  const clean = n => Number.isInteger(n) ? n : round(n, 4);
  const signed = n => n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`;
  const ordinal = n => n % 100 >= 11 && n % 100 <= 13 ? `${n}th` : `${n}${({1:'st',2:'nd',3:'rd'})[n%10] || 'th'}`;
  const fraction = (n, d) => { const g = gcd(n, d); n /= g; d /= g; if (d < 0) { n *= -1; d *= -1; } return d === 1 ? String(n) : `${n}/${d}`; };
  const numeric = (question, answer, extras = {}) => ({ question, answer: clean(answer), ...extras });
  const multi = (question, answer, options, extras = {}) => {
    const unique = [...new Set(options.map(String))];
    const correct = String(answer);
    if (!unique.includes(correct)) unique.unshift(correct);
    const distractors = shuffle(Math.random, unique.filter(x => x !== correct)).slice(0, 3);
    return { question, answer: correct, options: shuffle(Math.random, [correct, ...distractors]), ...extras };
  };
  const svg = (content, label, viewBox = '0 0 360 210') => `<svg viewBox="${viewBox}" role="img" aria-label="${label}">${content}</svg>`;
  const gridSvg = (xLabel = 'x', yLabel = 'y') => {
    let lines = '';
    for (let i = 0; i <= 10; i++) { const x = 28 + i * 30, y = 18 + i * 17; lines += `<line x1="${x}" y1="18" x2="${x}" y2="188" stroke="currentColor" opacity=".12"/><line x1="28" y1="${y}" x2="328" y2="${y}" stroke="currentColor" opacity=".12"/>`; }
    return `<g>${lines}</g><path d="M28 103H332 M178 18V188" stroke="currentColor" stroke-width="2"/><text x="335" y="98" fill="currentColor">${xLabel}</text><text x="187" y="15" fill="currentColor">${yLabel}</text>`;
  };
  function optionsFor(answer, distractors) { const correct=String(answer); const values=[correct,...[...new Set(distractors.map(String))].filter(x=>x!==correct).slice(0,3)]; if(values.length===1) values.push('None of the other choices'); return shuffle(Math.random,values); }
  function choiceQ(question, answer, wrong, extras = {}) { return { question, answer: String(answer), options: optionsFor(answer, wrong), ...extras }; }
  function getKind(t) {
    const n = t.name.toLowerCase();
    const order = t.order;
    const section = t.sectionNumber;
    if (section === 1) return ['count','place','compare','numberline','parity','round','add','subtract','multiply','divide','pemdas','factors','prime','divisibility','gcf','lcm','integers','absolute','exponents','properties'][order - 1];
    if (section === 2) return ['fraction','mixed','equivalent','simplifyFraction','compareFraction','mixedToImproper','improperToMixed','fractionAdd','fractionSubtract','fractionMultiply','fractionDivide','decimal','decimalPlace','compareDecimal','roundDecimal','decimalAdd','decimalSubtract','decimalMultiply','decimalDivide','conversion'][order - 1];
    if (section === 3) return ['pointsLines','segmentsRays','parallelPerpendicular','angleMeasure','angleType','angleRelationships','complementSupplement','polygons','triangleClass','triangleAngles','quadrilaterals','parallelograms','rectSquareRhombus','regularPolygons','perimeter','area','circles','surfaceArea','volume','transformations'][order - 1];
    if (section === 4) return ['ratio','ratioForms','simplifyRatio','compareRatio','equivalentRatio','ratioTable','unitRate','rate','proportion','solveProportion','directVariation','inverseVariation','scaleDrawing','mapScale','measurementRatio','percent','fractionPercent','decimalPercent','percentChange','ratioApplication'][order - 1];
    if (section === 5) return ['variables','expression','wordExpression','evaluateExpression','likeTerms','realProperties','distributive','simplifyExpression','equations','oneStep','twoStep','multiStep','bothSides','inequalities','oneStepInequality','multiInequality','graphInequality','coordinateBasics','patterns','functionsTable'][order - 1];
    if (section === 6) return ['algebraNotation','evaluateAlgebra','simplifyAlgebra','combineTerms','polyClass','polyAddSubtract','polyMultiply','polyDivide','specialProducts','factorGcf','factorTrinomial','factorSquares','factorCubes','linearEquation','linearInequality','linearSystems','inequalitySystems','quadratic','rationalExpressions','functionNotation'][order - 1];
    if (section === 7) return ['statisticsIntro','populationSample','dataTypes','qualQuant','dataCollection','frequency','groupedData','barGraph','lineGraph','pieChart','histogram','stemLeaf','dotPlot','mean','median','mode','range','quartiles','variance','interpretStats'][order - 1];
    if (section === 8) return ['probIntro','experiment','sampleSpace','events','simpleProb','theoreticalProb','experimentalProb','probScale','complement','mutuallyExclusive','nonMutuallyExclusive','independent','dependent','compound','additionRule','multiplicationRule','conditional','treeDiagram','permutation','combination'][order - 1];
    if (section === 9) return ['coordinatePlane','cartesian','plotPoints','quadrants','axes','distance','midpoint','slope','slopeTwoPoints','slopeGraph','slopeIntercept','pointSlope','standardLine','graphLine','parallelSlopes','perpendicularSlopes','lineThroughPoints','pointLineDistance','circleEquation','coordinateRelations'][order - 1];
    if (section === 10) return ['trigIntro','degreeAngle','radianAngle','degToRad','radToDeg','rightTrig','sine','cosine','tangent','reciprocalTrig','missingSide','missingAngle','elevationDepression','special3060','special4545','unitCircle','specialValues','trigIdentity','trigEquation','trigGraphs'][order - 1];
    if (section === 11) return ['functions','domainRange','relationsFunctions','composite','inverseFunction','polynomialFunction','rationalFunction','radicalFunction','exponential','logarithmic','expLogEquation','functionTransform','polynomialGraph','rationalGraph','sequences','arithmeticSequence','geometricSequence','binomial','limitsIntro','calculusIntro'][order - 1];
    if (section === 12) return ['calculusIntro','functionReview','limits','limitsGraph','limitsAlgebra','oneSidedLimits','infiniteLimits','limitsInfinity','continuity','ivt','derivativeIntro','derivativeDefinition','differentiationRules','powerRule','productRule','quotientRule','chainRule','implicit','derivativeApplications','antiderivative'][order - 1];
    if (section === 13) return ['antiderivativeReview','definiteIntegral','ftc','uSubstitution','integrationByParts','trigIntegrals','trigSubstitution','partialFractions','improperIntegrals','numericalIntegration','areaUnderCurve','areaBetween','diskWasher','shellMethod','arcLength','surfaceRevolution','sequenceConvergence','seriesConvergence','powerTaylor','parametricPolar'][order - 1];
    if (section === 14) return ['vectors2d3d','vectorOperations','dotProduct','crossProduct','linesPlanes3d','vectorFunctions','parametricCurves','multivariableLimits','partialDerivatives','higherPartials','multiChainRule','directionalDerivatives','gradient','tangentPlanes','optimization','doubleIntegrals','tripleIntegrals','coordinateChanges','vectorFieldsIntegrals','vectorTheorems'][order - 1];
    return 'general';
  }
  function topicDifficulty(topic, level) { return Math.max(1, Math.min(5, Math.floor((level || 1) / 3) + (topic.sectionNumber > 11 ? 3 : 0))); }

  // Section 1 — number sense and operations.
  function numberProblem(t, k, s, r, tier) {
    const d = 1 + tier, a = ri(r, 2, 20 * d), b = ri(r, 2, 15 * d), c = ri(r, 2, 12 * d);
    switch (k) {
      case 'count': { const n = ri(r, 1, 15 * d); if (s % 5 === 0) { const groups=ri(r,2,6); return numeric(`A display has ${groups} groups of ${n} stars. How many stars are shown?`, groups * n); } if (s % 5 === 1) return numeric(`What number comes immediately after ${n * 10}?`, n * 10 + 1); if (s % 5 === 2) return numeric(`What number comes immediately before ${n * 10}?`, n * 10 - 1); if (s % 5 === 3) return numeric(`Count forward by ${b}: ${n}, ${n+b}, ${n+2*b}, ___.`, n+3*b); const term=ri(r,4,8); return numeric(`A sequence begins at ${n} and increases by ${b}. What is its ${term}th term?`, n+(term-1)*b); }
      case 'place': { const n = ri(r, 1000, 999999), places = [1,10,100,1000,10000], place = pick(r, places), digit = Math.floor(n/place)%10; if (s%4===0) return numeric(`In ${n}, what is the value of the digit in the ${placeName(place)} place?`, digit*place); if (s%4===1) return numeric(`In ${n}, what digit is in the ${placeName(place)} place?`, digit); if (s%4===2) return numeric(`What is the sum of the digits of ${n}?`, String(n).split('').reduce((x,y)=>x+Number(y),0)); return numeric(`Write the number formed by ${Math.floor(n/1000)} thousands and ${n%1000} ones.`, n); }
      case 'compare': { const x=ri(r,10,9999), y=x+ri(r,1,999); if (s%3===0) return choiceQ(`Which number is greater: ${x} or ${y}?`, y, [x, y+1, Math.max(0,y-2)]); if (s%3===1) return numeric(`How much greater is ${y} than ${x}?`, y-x); const vals=[x,y,ri(r,10,9999)].sort((a,b)=>a-b); return numeric(`What is the middle value when ${vals.join(', ')} are ordered?`, vals[1]); }
      case 'numberline': { const step=ri(r,2,9), start=ri(r,-20,20), idx=ri(r,2,5), ans=start+step*idx; const sequence=Array.from({length:6},(_,i)=>i===idx?'___':start+step*i); return numeric(`A number line marks equal steps of ${step}: ${sequence.join(' · ')}. What value is missing?`,ans,{visual:svg(`<line x1="25" y1="90" x2="335" y2="90" stroke="currentColor" stroke-width="3"/>${Array.from({length:6},(_,i)=>`<line x1="${35+i*56}" y1="80" x2="${35+i*56}" y2="100" stroke="currentColor" stroke-width="2"/>`).join('')}`, 'Number line with six equal intervals')}); }
      case 'parity': { const x=ri(r,1,999), y=ri(r,1,999), op=s%4; if(op===0)return choiceQ(`Is ${x} even or odd?`,x%2?'Odd':'Even',['Even','Odd'].filter(v=>v!==(x%2?'Odd':'Even'))); if(op===1)return choiceQ(`The sum ${x}+${y} is always what parity when one number is even and one is odd?`,'Odd',['Even','Cannot be determined']); if(op===2)return choiceQ(`What is the parity of the product of ${x%2?x:x+1} and ${y%2?y:y+1}?`,'Odd',['Even']); return numeric(`How many even numbers are there from 1 through ${x}?`,Math.floor(x/2)); }
      case 'round': { const n=ri(r,105,999999), place=pick(r,[10,100,1000]), ans=Math.round(n/place)*place; return numeric(`Round ${n} to the nearest ${placeName(place)}.`,ans); }
      case 'add': { const x=ri(r,1,999*d),y=ri(r,1,999*d),z=ri(r,1,300*d),m=s%6; if(m===0)return numeric(`Calculate ${x}+${y}.`,x+y); if(m===1)return numeric(`${x}+□=${x+y}. Find the missing number.`,y); if(m===2)return numeric(`A library has ${x} books and receives ${y} more. How many books does it have now?`,x+y); if(m===3)return numeric(`Evaluate ${x}+${y}+${z}.`,x+y+z); if(m===4)return numeric(`The sum of two numbers is ${x+y}. One number is ${x}. Find the other.`,y); return numeric(`Estimate ${x}+${y} by rounding both addends to the nearest ten.`,Math.round(x/10)*10+Math.round(y/10)*10); }
      case 'subtract': { const x=ri(r,50,999*d),y=ri(r,1,x),m=s%5; if(m===0)return numeric(`Calculate ${x}−${y}.`,x-y); if(m===1)return numeric(`□−${y}=${x-y}. Find the missing number.`,x); if(m===2)return numeric(`${x}−□=${x-y}. Find the missing number.`,y); if(m===3)return numeric(`A tank held ${x} L and ${y} L were used. How much remains?`,x-y); return numeric(`How much larger is ${x} than ${y}?`,x-y); }
      case 'multiply': { const x=ri(r,2,18*d),y=ri(r,2,12*d),m=s%5; if(m===0)return numeric(`${x}×${y}=?`,x*y); if(m===1)return numeric(`${x}×□=${x*y}. Find the missing factor.`,y); if(m===2)return numeric(`There are ${x} rows with ${y} seats in each row. How many seats?`,x*y); if(m===3)return numeric(`Evaluate ${x}×${y}+${x}.`,x*y+x); return numeric(`An array has ${x*y} objects arranged in ${x} equal rows. How many are in each row?`,y); }
      case 'divide': { const x=ri(r,2,20*d),y=ri(r,2,15*d),m=s%5; if(m===0)return numeric(`${x*y}÷${x}=?`,y); if(m===1)return numeric(`□÷${x}=${y}. Find the dividend.`,x*y); if(m===2)return numeric(`${x*y}÷□=${x}. Find the divisor.`,y); if(m===3)return numeric(`${x*y} objects are shared equally among ${x} people. How many each?`,y); return numeric(`A quotient is ${y} and the divisor is ${x}. What is the dividend?`,x*y); }
      case 'pemdas': { const x=ri(r,2,12),y=ri(r,2,10),z=ri(r,2,8),m=s%4; if(m===0)return numeric(`${x}+${y}×${z}`,x+y*z); if(m===1)return numeric(`(${x}+${y})×${z}`,(x+y)*z); if(m===2)return numeric(`${x}²+${y}×${z}`,x*x+y*z); return numeric(`${x}×(${y}+${z})−${y}`,x*(y+z)-y); }
      case 'factors': case 'prime': case 'divisibility': case 'gcf': case 'lcm': { const x=ri(r,12,80*d),y=ri(r,8,60*d),g=gcd(x,y),l=lcm(x,y); if(k==='prime'){ const primes=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47]; const n=pick(r,primes.concat([ri(r,4,60)*2])); const yes=isPrime(n); return choiceQ(`Is ${n} a prime number?`,yes?'Yes':'No',['Yes','No'].filter(v=>v!==(yes?'Yes':'No'))); } if(k==='divisibility'){ const div=pick(r,[2,3,4,5,6,8,9,10]),n=ri(r,30,999*d),yes=n%div===0;return choiceQ(`Is ${n} divisible by ${div}?`,yes?'Yes':'No',['Yes','No'].filter(v=>v!==(yes?'Yes':'No'))); } if(k==='gcf')return numeric(`Find the GCF of ${x} and ${y}.`,g); if(k==='lcm')return numeric(`Find the LCM of ${x} and ${y}.`,l); const divisors=Array.from({length:x},(_,i)=>i+1).filter(v=>x%v===0); if(k==='factors'){if(s%3===0)return numeric(`How many positive factors does ${x} have?`,divisors.length);if(s%3===1){const factor=divisors[ri(r,0,divisors.length-1)];return choiceQ(`Which number is a factor of ${x}?`,String(factor),Array.from({length:3},()=>String(x+ri(r,1,8))));}return numeric(`How many factor pairs does ${x} have?`,divisors.length%2===0?divisors.length/2:Math.ceil(divisors.length/2));} if(s%3===0)return numeric(`How many positive factors does ${x} have?`,divisors.length); if(s%3===1)return numeric(`What is the smallest common multiple of ${x} and ${y}?`,l); return numeric(`What is the greatest common factor of ${x} and ${y}?`,g); }
      case 'integers': { const x=ri(r,-80*d,80*d),y=ri(r,-50*d,50*d); return s%3===0?numeric(`Evaluate (${x})+(${y}).`,x+y):s%3===1?numeric(`Evaluate (${x})−(${y}).`,x-y):numeric(`Evaluate (${x})×(${y}).`,x*y); }
      case 'absolute': { const x=ri(r,-999*d,999*d); if(s%3===0)return numeric(`Find |${x}|.`,Math.abs(x)); if(s%3===1)return choiceQ(`Which pair of integers is ${Math.abs(x)} units from zero?`,`${Math.abs(x)} and ${-Math.abs(x)}`,[`${Math.abs(x)} and ${Math.abs(x)}`,`${-Math.abs(x)} and ${-Math.abs(x)}`,'0 and '+Math.abs(x)]); const add=ri(r,1,20);return numeric(`Evaluate |${x}|+${add}.`,Math.abs(x)+add); }
      case 'exponents': { const base=ri(r,2,7),exp=ri(r,2,5); return s%4===0?numeric(`Evaluate ${base}^${exp}.`,base**exp):s%4===1?numeric(`Write ${base}×${base}×${base} as a power.`,3,{options:['2','3','4','5']}):s%4===2?numeric(`If ${base}^x=${base**exp}, find x.`,exp):numeric(`Evaluate ${base}^${exp}÷${base}^${exp-1}.`,base); }
      case 'properties': { const prop=pick(r,['commutative','associative','distributive','identity']); const data={commutative:[`8+5=5+8`, 'commutative'],associative:[`(2+7)+3=2+(7+3)`,'associative'],distributive:[`4(6+2)=4×6+4×2`,'distributive'],identity:[`9+0=9`,'identity']}; const [expr,ans]=data[prop]; return choiceQ(`Which property is illustrated by ${expr}?`,ans,['commutative','associative','distributive','identity'].filter(v=>v!==ans)); }
    }
    return numeric(`Compute ${a}+${b}.`,a+b);
  }
  function placeName(n){return ({1:'ones',10:'tens',100:'hundreds',1000:'thousands',10000:'ten-thousands'})[n]||'units';}
  function isPrime(n){if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true;}

  // Section 2 — fraction and decimal operations.
  function fractionProblem(t,k,s,r,tier){
    const max=12+4*tier, a=ri(r,1,max), b=ri(r,2,max), c=ri(r,1,max), d=ri(r,2,max), x=ri(r,1,999)/100, y=ri(r,1,999)/100;
    if(k==='decimal') { const tenths=ri(r,1,9),hundredths=ri(r,0,9),whole=ri(r,1,9);return s%2===0?numeric(`Write ${tenths} tenths and ${hundredths} hundredths as a decimal.`,tenths/10+hundredths/100):numeric(`What is the value of the digit 7 in ${whole}.7${hundredths}?`,0.7); }
    if(k==='decimal'||k==='decimalPlace'||k==='compareDecimal'||k==='roundDecimal'||k.startsWith('decimal')){
      const p=pick(r,[1,10,100,1000]),n=ri(r,100,99999)/1000;
      if(k==='decimalPlace'){const placeLabel=p===10?'tenths':p===100?'hundredths':'thousandths';return numeric(`In ${n.toFixed(3)}, what digit is in the ${placeLabel} place?`,Math.floor(n*p)%10);}
      if(k==='compareDecimal')return choiceQ(`Which is greater: ${x.toFixed(2)} or ${y.toFixed(2)}?`,x>=y?x.toFixed(2):y.toFixed(2),[x.toFixed(2),y.toFixed(2),'0.50'].filter(v=>v!==(x>=y?x.toFixed(2):y.toFixed(2))).slice(0,3));
      if(k==='roundDecimal')return numeric(`Round ${n.toFixed(3)} to the nearest ${p===10?'tenth':p===100?'hundredth':'whole number'}.`,Math.round(n*(p===10?10:p===100?100:1))/(p===10?10:p===100?100:1));
      if(k==='decimalSubtract')return numeric(`Calculate ${(x+y).toFixed(2)}−${x.toFixed(2)}.`,y);
      if(k==='decimalMultiply')return numeric(`Calculate ${(x).toFixed(2)}×${(y).toFixed(2)}.`,x*y);
      if(k==='decimalDivide')return numeric(`Calculate ${(x*y).toFixed(2)}÷${x.toFixed(2)}.`,y);
      return numeric(`Calculate ${x.toFixed(2)}+${y.toFixed(2)}.`,x+y);
    }
    const n=ri(r,1,8), whole=ri(r,1,5+tier), den=pick(r,[2,3,4,5,6,8,10,12]), num=ri(r,1,den-1);
    const m=s%7;
    if(k==='mixed') { const form=s%3; if(form===0){const top=ri(r,1,den-1);return choiceQ(`The fraction ${top}/${den} is which form?`,'proper',['improper','mixed']);} if(form===1){const top=den+ri(r,1,den);return choiceQ(`The fraction ${top}/${den} is which form?`,'improper',['proper','mixed']);} return choiceQ(`The number ${whole} ${num}/${den} is which form?`,'mixed',['proper','improper']); }
    if(k==='conversion') { const fractionValue=num/den; const form=s%4; if(form===0)return numeric(`Convert ${num}/${den} to a percentage.`,100*fractionValue); if(form===1)return numeric(`Convert ${num}/${den} to a decimal.`,fractionValue); if(form===2){const pct=ri(r,5,95);return numeric(`Convert ${pct}% to a decimal.`,pct/100);} return numeric(`Convert ${x.toFixed(2)} to a percentage.`,x*100); }
    if(k==='mixedToImproper')return numeric(`Convert ${whole} ${num}/${den} to an improper fraction. Enter its value.`,whole+num/den);
    if(k==='improperToMixed'){const top=whole*den+num;return numeric(`Convert ${top}/${den} to a mixed number. Enter its value.`,top/den);}
    if(k==='equivalent'||k==='simplifyFraction'||k==='fraction'){
      const factor=ri(r,2,6),nn=num*factor,dd=den*factor;
      if(k==='simplifyFraction')return numeric(`Simplify ${nn}/${dd}. Enter its value as a fraction or decimal.`,num/den);
      if(k==='equivalent')return s%2===0?numeric(`Find the missing numerator: ${num}/${den}=□/${dd}.`,nn):numeric(`Find the missing denominator: ${num}/${den}=${nn}/□.`,dd);
      return numeric(`A shape is divided into ${den} equal parts and ${num} are shaded. What fraction of the shape is shaded?`,num/den,{visual:svg(`<rect x="40" y="55" width="280" height="70" fill="none" stroke="currentColor"/>${Array.from({length:den},(_,i)=>`<rect x="${40+i*280/den}" y="55" width="${280/den}" height="70" fill="${i<num?'#55d6a3':'none'}" stroke="currentColor"/>`).join('')}`,'Fraction model')});
    }
    if(k==='compareFraction'){const f1=a/b,f2=c/d,ans=f1>f2?`${a}/${b}`:`${c}/${d}`;return choiceQ(`Which fraction is greater: ${a}/${b} or ${c}/${d}?`,ans,[`${a}/${b}`,`${c}/${d}`].filter(v=>v!==ans));}
    if(k==='fractionSubtract')return numeric(`Calculate ${a}/${b}−${c}/${d}.`,a/b-c/d);
    if(k==='fractionMultiply')return numeric(`Calculate ${a}/${b}×${c}/${d}.`,(a*c)/(b*d));
    if(k==='fractionDivide')return numeric(`Calculate ${a}/${b}÷${c}/${d}.`,(a*d)/(b*c));
    return numeric(`Calculate ${a}/${b}+${c}/${d}.`,a/b+c/d);
  }

  // Section 3 — geometry and measurement.
  function geometryProblem(t,k,s,r,tier){
    const u=ri(r,3,16+4*tier),v=ri(r,3,14+3*tier),w=ri(r,3,12+2*tier),m=s%6;
    if(k==='angleMeasure'||k==='angleType'||k==='angleRelationships'||k==='complementSupplement'){
      const a=ri(r,10,170), target=k==='complementSupplement'?90:180;
      if(k==='angleType'){const angle=pick(r,[25,45,90,110,135,180]);const ans=angle<90?'acute':angle===90?'right':angle<180?'obtuse':'straight';return choiceQ(`An angle measures ${angle}°. What type of angle is it?`,ans,['acute','right','obtuse','straight'].filter(x=>x!==ans));}
      if(k==='complementSupplement'){const complementary=s%2===0;return numeric(`What is the ${complementary?'complement':'supplement'} of a ${a}° angle?`,(complementary?90:180)-a);}
      if(k==='angleMeasure')return numeric(`An angle measures ${a}°. Express this measure in radians as a multiple of π. Give the numerator when simplified.`,a/gcd(a,180));
      if(k==='angleRelationships')return numeric(`Two vertical angles are formed. One measures ${a}°. What is the measure of the opposite angle?`,a);
      return numeric(`Two angles form a linear pair. One is ${a}°. Find the other angle.`,180-a);
    }
    if(k==='triangleAngles'){const a=ri(r,25,95),b=ri(r,20,100-a),ans=180-a-b;return numeric(`A triangle has angles ${a}° and ${b}°. Find its third angle.`,ans);}
    if(k==='triangleClass'){const type=pick(r,['equilateral','isosceles','scalene']);const sides=type==='equilateral'?[u,u,u]:type==='isosceles'?[u,u,v===u?u+1:v]:[u,u+1,u+3];const ans=type;return choiceQ(`A triangle has side lengths ${sides.join(', ')}. How is it classified by its sides?`,ans,['equilateral','isosceles','scalene'].filter(x=>x!==ans));}
    if(k==='perimeter'){if(m%2===0)return numeric(`Find the perimeter of a rectangle with length ${u} and width ${v}.`,2*(u+v),{visual:svg(`<rect x="75" y="40" width="210" height="115" fill="none" stroke="currentColor" stroke-width="3"/><text x="180" y="30" text-anchor="middle" fill="currentColor">${u}</text><text x="293" y="100" fill="currentColor">${v}</text>`,'Labeled rectangle')});return numeric(`A parallelogram has adjacent sides ${u} cm and ${v} cm. Find its perimeter.`,2*(u+v));}
    if(k==='area'){const shape=pick(r,['rectangle','triangle','parallelogram','trapezoid']);if(shape==='triangle')return numeric(`Find the area of a triangle with base ${u} cm and height ${v} cm.`,u*v/2);if(shape==='trapezoid')return numeric(`A trapezoid has parallel bases ${u} cm and ${v} cm and height ${w} cm. Find its area.`,(u+v)*w/2);return numeric(`Find the area of a ${shape} with base ${u} cm and height ${v} cm.`,u*v);}
    if(k==='circles'){const radius=ri(r,2,15);return m%2===0?numeric(`Find the circumference of a circle with radius ${radius}. Give your answer in terms of π.`,2*radius,{answerDisplay:`${2*radius}π`}):numeric(`Find the area of a circle with radius ${radius}. Give the coefficient of π.`,radius*radius);}
    if(k==='surfaceArea'){const shape=pick(r,['cube','rectangular prism','cylinder']);if(shape==='cube'){const side=ri(r,2,12);return numeric(`Find the total surface area of a cube with side length ${side} cm.`,6*side*side);}if(shape==='rectangular prism'){const l=ri(r,2,8),b=ri(r,2,8),h=ri(r,2,8);return numeric(`Find the total surface area of a rectangular prism measuring ${l} cm × ${b} cm × ${h} cm.`,2*(l*b+l*h+b*h));}const radius=ri(r,2,9),height=ri(r,2,12);return numeric(`A closed cylinder has radius ${radius} cm and height ${height} cm. Give the coefficient of π in its total surface area.`,2*radius*(radius+height));}
    if(k==='volume'){const shape=pick(r,['rectangular prism','cube','cylinder']);if(shape==='cube'){const side=ri(r,2,9);return numeric(`Find the volume of a cube with side ${side} cm.`,side**3);}if(shape==='cylinder'){const radius=ri(r,2,8),height=ri(r,2,10);return numeric(`A cylinder has radius ${radius} cm and height ${height} cm. Give the coefficient of π in its volume.`,radius*radius*height);}const l=ri(r,2,10),b=ri(r,2,9),h=ri(r,2,8);return numeric(`Find the volume of a rectangular prism measuring ${l} cm × ${b} cm × ${h} cm.`,l*b*h);}
    if(k==='polygons'||k==='regularPolygons'){const sides=ri(r,3,12);return m%2===0?numeric(`Find the sum of the interior angles of a ${sides}-sided polygon.`,(sides-2)*180):numeric(`Each interior angle of a regular ${sides}-gon has what measure?`,(sides-2)*180/sides);}
    if(k==='parallelPerpendicular'){const slope=ri(r,-8,8)||2;return m%2===0?numeric(`A line has slope ${slope}. What is the slope of a parallel line?`,slope):numeric(`A line has slope ${slope}. What is the slope of a perpendicular line?`,-1/slope);}
    if(k==='transformations'){const x=ri(r,-8,8),y=ri(r,-8,8),dx=pick(r,[-5,-4,-3,-2,-1,1,2,3,4,5]),dy=pick(r,[-5,-4,-3,-2,-1,1,2,3,4,5]);const ans=`(${x+dx},${y+dy})`;return choiceQ(`Translate point (${x},${y}) by ${dx} units horizontally and ${dy} units vertically. What is its image?`,ans,[`(${x-dx},${y+dy})`,`(${x+dx},${y-dy})`,`(${x-dy},${y+dx})`]);}
    if(k==='pointsLines'){const statements=[['A precise location with no size','point'],['A straight path extending infinitely in both directions','line'],['A flat surface extending without end','plane']];const [clue,answer]=pick(r,statements);return choiceQ(`Which undefined geometric term is described by: ${clue}?`,answer,statements.map(v=>v[1]).filter(v=>v!==answer));}
    if(k==='segmentsRays'){const kind=pick(r,['line segment','ray','line']);const clue=kind==='line segment'?'two endpoints':kind==='ray'?'one endpoint and extends infinitely in one direction':'extends infinitely in both directions';return choiceQ(`Which figure is described as having ${clue}?`,kind,['line segment','ray','line'].filter(v=>v!==kind));}
    if(k==='quadrilaterals'){const shape=pick(r,['square','rectangle','rhombus','trapezoid']);const clue={square:'four equal sides and four right angles',rectangle:'four right angles with opposite sides equal',rhombus:'four equal sides, but angles need not be right angles',trapezoid:'exactly one pair of parallel sides'}[shape];return choiceQ(`Which quadrilateral has ${clue}?`,shape,['square','rectangle','rhombus','trapezoid'].filter(v=>v!==shape));}
    if(k==='parallelograms'){const side=ri(r,4,18),angle=ri(r,35,145);return numeric(`A parallelogram has one interior angle of ${angle}°. What is the measure of an adjacent interior angle?`,180-angle);}
    if(k==='rectSquareRhombus'){const side=ri(r,3,18);return numeric(`A square has side length ${side} cm. Find its diagonal length. Give the coefficient of √2.`,side);}
    const angle=ri(r,20,160);return numeric(`An angle is ${angle}°. Find its adjacent supplementary angle.`,180-angle);
  }

  // Section 4 — ratios, rates, proportions, and percentages.
  function ratioProblem(t,k,s,r,tier){const a=ri(r,2,12),b=ri(r,2,10),scale=ri(r,2,8),total=a+b,m=s%5;
    if(k==='fractionPercent'){const numerator=ri(r,1,9),denominator=10;return numeric(`Convert ${numerator}/${denominator} to a percentage.`,numerator*10);}
    if(k==='decimalPercent'){const decimal=ri(r,1,99)/100;return numeric(`Convert ${decimal.toFixed(2)} to a percentage.`,decimal*100);}
    if(k==='percent'||k==='percentChange'){const pct=pick(r,[5,10,12,15,20,25,30,40,50,60,75]);const base=ri(r,20,300);if(k==='percentChange'){const inc=base*pct/100;return numeric(`A value of ${base} increases by ${pct}%. What is the new value?`,base+inc);}return numeric(`Find ${pct}% of ${base}.`,base*pct/100);}
    if(k==='measurementRatio'){const cm=ri(r,2,25);return numeric(`Convert ${cm} metres to centimetres.`,cm*100);}
    if(k==='unitRate'||k==='rate'||k==='ratioApplication'){const q=ri(r,2,18),cost=ri(r,30,250);return numeric(`${q} items cost ₱${cost}. What is the cost per item?`,cost/q);}
    if(k==='inverseVariation')return numeric(`y varies inversely with x. If y=${a} when x=${b}, find y when x=${b*2}.`,a/2);
    if(k==='directVariation')return numeric(`y varies directly with x. If y=${a} when x=${b}, find y when x=${b*scale}.`,a*scale);
    if(k==='scaleDrawing'||k==='mapScale'){const real=ri(r,2,20)*100, factor=pick(r,[100,500,1000,2000]);return numeric(`A map uses a scale of 1:${factor}. A route is ${real/factor} cm on the map. What is the real distance in cm?`,real);}
    if(k==='proportion'||k==='solveProportion'){return numeric(`Solve the proportion ${a}/${b} = x/${b*scale}.`,a*scale);}
    if(k==='ratioTable')return numeric(`Complete the equivalent ratio: ${a}:${b} = ${a*scale}:x.`,b*scale);
    if(k==='compareRatio'){const c=ri(r,2,12),d=ri(r,2,12);return choiceQ(`Which ratio is larger: ${a}:${b} or ${c}:${d}?`,a/b>c/d?`${a}:${b}`:`${c}:${d}`,[`${a}:${b}`,`${c}:${d}`].filter(x=>x!==(a/b>c/d?`${a}:${b}`:`${c}:${d}`)));}
    if(k==='equivalentRatio'||k==='simplifyRatio'||k==='ratioForms'){const g=gcd(a,b);return choiceQ(`Write ${a*scale}:${b*scale} in simplest form.`,`${a/g}:${b/g}`,[`${a}:${b}`,`${a*2}:${b}`,`${a}:${b*2}`]);}
    return numeric(`The ratio of red to blue counters is ${a}:${b}. If there are ${a*scale} red counters, how many blue counters are there?`,b*scale);
  }

  // Section 5 — pre-algebra.
  function preAlgebraProblem(t,k,s,r,tier){const a=ri(r,2,7+tier),x=ri(r,2,12+tier*3),b=ri(r,1,12),c=a*x+b,m=s%6;
    if(k==='realProperties'){const data=[['a+b=b+a','commutative'],['(a+b)+c=a+(b+c)','associative'],['a(b+c)=ab+ac','distributive'],['a+0=a','additive identity']];const [eq,ans]=pick(r,data);return choiceQ(`Which property of real numbers is shown by ${eq}?`,ans,data.map(v=>v[1]).filter(v=>v!==ans));}
    if(k==='variables'||k==='expression'||k==='wordExpression'||k==='evaluateExpression'||k==='likeTerms'||k==='distributive'||k==='simplifyExpression'){if(k==='wordExpression')return choiceQ(`Which expression means “${a} more than ${b} times x”?`,`${b}x+${a}`,[`${a}x+${b}`,`${b}(x+${a})`,`${a}x−${b}`]);if(k==='distributive')return numeric(`Expand ${a}(${b}+x) when x=${x}.`,a*(b+x));if(k==='likeTerms')return numeric(`Simplify ${a}x+${b}x−${x}x. Give the coefficient of x.`,a+b-x);return numeric(`Evaluate ${a}x+${b} when x=${x}.`,a*x+b);}
    if(k.includes('Inequality')||k==='inequalities'||k==='graphInequality'){const boundary=ri(r,-8,12);return numeric(`Solve the inequality x+${b} ${m%2===0?'>':'<'} ${boundary+b}. Give the boundary value.`,boundary);}
    if(k==='coordinateBasics'){const x0=ri(r,-8,8),y0=ri(r,-8,8);return choiceQ(`Which quadrant contains (${x0||2},${y0||-3})?`,quadrant(x0||2,y0||-3),['I','II','III','IV'].filter(q=>q!==quadrant(x0||2,y0||-3)));}
    if(k==='patterns'){const step=ri(r,2,9),start=ri(r,1,20);return numeric(`Find the next term: ${start}, ${start+step}, ${start+2*step}, ${start+3*step}, ___.`,start+4*step);}
    if(k==='functionsTable')return numeric(`For f(x)=${a}x+${b}, find f(${x}).`,a*x+b);
    if(k==='oneStep')return numeric(`Solve ${a}x=${a*x}.`,x);
    if(k==='twoStep')return numeric(`Solve ${a}x+${b}=${c}.`,x);
    if(k==='bothSides')return numeric(`Solve ${a}x+${b}=${a-1}x+${b+x}.`,x);
    return numeric(`Solve ${a}(x+${b})=${a*(x+b)}.`,x);
  }
  function quadrant(x,y){return x>0?(y>0?'I':'IV'):(y>0?'II':'III');}

  // Section 6 — algebraic expressions, polynomials, equations, and functions.
  function algebraProblem(t,k,s,r,tier){const a=ri(r,1,6+tier),b=ri(r,1,9),x=ri(r,-5,8),root1=ri(r,-5,5),root2=ri(r,-5,5),m=s%6;
    if(k==='polyClass'){const count=ri(r,1,3),expr=count===1?`${a}x²`:count===2?`${a}x²+${b}x`:`${a}x²+${b}x+${Math.abs(x)}`;const ans=['monomial','binomial','trinomial'][count-1];return choiceQ(`How is the polynomial ${expr} classified by number of terms?`,ans,['monomial','binomial','trinomial'].filter(v=>v!==ans));}
    if(k==='factorGcf'){const g=ri(r,2,8),p=ri(r,1,6),q=ri(r,1,8);return numeric(`Factor ${g*p}x+${g*q} and give the GCF.`,g);}
    if(k==='factorTrinomial'||k==='quadratic'){const sum=root1+root2,prod=root1*root2;return m%2===0?numeric(`Solve x² ${sum>=0?'− '+Math.abs(sum):'+ '+Math.abs(sum)}x ${prod<0?'− '+Math.abs(prod):'+ '+prod}=0. Give the larger root.`,Math.max(root1,root2)):numeric(`A monic quadratic has roots ${root1} and ${root2}. What is its constant term?`,prod);}
    if(k==='factorSquares'){const n=ri(r,2,12);return numeric(`For x²−${n*n}=0, give the positive solution.`,n);}
    if(k==='factorCubes'){const n=ri(r,2,8);return numeric(`Find the real solution of x³−${n**3}=0.`,n);}
    if(k==='linearEquation')return numeric(`Solve ${a}x+${b}=${a*x+b}.`,x);
    if(k==='linearInequality')return numeric(`Solve ${a}x+${b}≤${a*x+b}. Give the boundary value.`,x);
    if(k==='linearSystems'){const y0=ri(r,-6,6),m1=ri(r,1,4),m2=ri(r,1,4),b1=y0-m1*x,b2=y0+m2*x;return numeric(`The lines y=${m1}x${b1<0?'− '+Math.abs(b1):'+ '+b1} and y=−${m2}x${b2<0?'− '+Math.abs(b2):'+ '+b2} intersect at x=${x}. What is the y-coordinate of the intersection?`,y0);}
    if(k==='functionNotation'||k==='evaluateAlgebra'||k==='algebraNotation')return numeric(`If f(x)=${a}x²+${b}, find f(${x}).`,a*x*x+b);
    if(k==='rationalExpressions'){const n=ri(r,1,9),d=ri(r,1,9);return numeric(`Evaluate (x²−${n*n})/(x−${n}) at x=${n+1}.`,( (n+1)**2-n*n )/((n+1)-n));}
    if(k==='polyAddSubtract')return numeric(`If P(x)=${a}x²+${b}x and Q(x)=${x}x²−${a}x, find the coefficient of x² in P+Q.`,a+x);
    if(k==='polyMultiply'){const q=ri(r,1,6);return numeric(`Find the leading coefficient of (${a}x+${b})(${q}x+1).`,a*q);}
    if(k==='polyDivide')return numeric(`Divide ${a*x}x²+${b*x}x by ${x}x. Give the coefficient of x.`,a);
    if(k==='specialProducts')return numeric(`Find the constant term in (x+${a})(x+${b}).`,a*b);
    if(k==='inequalitySystems')return numeric(`The system includes x>${x} and x≤${x+ri(r,1,5)}. What is the smallest integer solution?`,x+1);
    if(k==='combineTerms'||k==='simplifyAlgebra')return numeric(`Simplify ${a}x+${b}x−${x}x. Give the coefficient of x.`,a+b-x);
    return numeric(`Evaluate ${a}x+${b} when x=${x}.`,a*x+b);
  }

  // Section 7 — statistics and data interpretation.
  function statsProblem(t,k,s,r,tier){const n=ri(r,5,9),data=Array.from({length:n},()=>ri(r,1,20+10*tier)).sort((a,b)=>a-b),sum=data.reduce((a,b)=>a+b,0),mean=sum/n;
    if(k==='populationSample')return choiceQ(`A researcher surveys 40 of the 500 students at a school. What is 500 called?`,'population',['sample','variable','frequency']);
    if(k==='dataTypes'||k==='qualQuant')return choiceQ(`Which type of data is a student's favorite subject?`,'qualitative',['quantitative','continuous','discrete']);
    if(k==='dataCollection')return choiceQ(`Which method directly asks participants questions?`,'survey',['experiment','simulation','census']);
    if(k==='frequency'||k==='groupedData'){const val=pick(r,data),freq=data.filter(x=>x===val).length;return numeric(`In the data set ${data.join(', ')}, what is the frequency of ${val}?`,freq);}
    if(k==='mean'||k==='statisticsIntro'||k==='interpretStats')return numeric(`Find the mean of ${data.join(', ')}.`,mean);
    if(k==='median'||k==='stemLeaf'||k==='dotPlot')return numeric(`Find the median of ${data.join(', ')}.`,data[Math.floor(data.length/2)]);
    if(k==='mode'){const val=ri(r,2,20);const sample=[val,val,val];while(sample.length<8){const q=ri(r,1,25);if(q!==val&&!sample.includes(q))sample.push(q);}return numeric(`Find the mode of ${sample.join(', ')}.`,val);}
    if(k==='range')return numeric(`Find the range of ${data.join(', ')}.`,data[data.length-1]-data[0]);
    if(k==='quartiles'){const values=Array.from({length:8},()=>ri(r,1,30)).sort((a,b)=>a-b);const q1=(values[1]+values[2])/2,q3=(values[5]+values[6])/2;return numeric(`For the sorted data ${values.join(', ')}, find the interquartile range using the median-of-halves method.`,q3-q1);}
    if(k==='variance'){const variance=data.reduce((acc,v)=>acc+(v-mean)**2,0)/data.length;return numeric(`Find the population variance of ${data.join(', ')}.`,variance);}
    if(k==='barGraph'||k==='lineGraph'||k==='pieChart'||k==='histogram') {
      const vals=[ri(r,3,15),ri(r,3,15),ri(r,3,15),ri(r,3,15)], labels=['A','B','C','D'], total=vals.reduce((a,b)=>a+b,0), max=Math.max(...vals);
      let chart='';
      if(k==='pieChart'){
        let start=-Math.PI/2; const colors=['#55d6a3','#67a7ff','#f5c15b','#e879a8'];
        const slices=vals.map((v,i)=>{const end=start+2*Math.PI*v/total,cx=180,cy=100,radius=72,x1=cx+radius*Math.cos(start),y1=cy+radius*Math.sin(start),x2=cx+radius*Math.cos(end),y2=cy+radius*Math.sin(end),large=end-start>Math.PI?1:0,path=`<path d="M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z" fill="${colors[i]}" stroke="currentColor" stroke-width="1"/>`;start=end;return path;}).join('');
        chart=slices+labels.map((l,i)=>`<text x="${55+i*82}" y="194" fill="currentColor" text-anchor="middle">${l}: ${vals[i]}</text>`).join('');
      } else if(k==='lineGraph'){
        const pts=vals.map((v,i)=>[48+i*88,165-v*8]);
        chart=`<path d="M 35 165 H 390" stroke="currentColor"/>`+`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#55d6a3" stroke-width="3"/>`+pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#55d6a3"/><text x="${p[0]}" y="190" fill="currentColor" text-anchor="middle">${labels[i]}</text>`).join('');
      } else {
        const width=k==='histogram'?62:42,gap=k==='histogram'?0:22,startX=k==='histogram'?55:50;
        chart=`<path d="M 30 170 H 390" stroke="currentColor"/>`+vals.map((v,i)=>`<rect x="${startX+i*(width+gap)}" y="${170-v*8}" width="${width}" height="${v*8}" fill="#55d6a3" stroke="currentColor" stroke-width=".5"/><text x="${startX+width/2+i*(width+gap)}" y="190" fill="currentColor" text-anchor="middle">${labels[i]}</text>`).join('');
      }
      const prompt=k==='pieChart'?`A pie chart represents ${total} responses. Category A has ${vals[0]} responses. What is its central angle in degrees?`:k==='lineGraph'?`The line graph records values A=${vals[0]}, B=${vals[1]}, C=${vals[2]}, D=${vals[3]}. How much did the value change from A to D?`:k==='histogram'?`The histogram has class frequencies ${vals.join(', ')}. Find the total frequency.`:`The bar graph shows frequencies A=${vals[0]}, B=${vals[1]}, C=${vals[2]}, D=${vals[3]}. What is the highest frequency?`;
      const answer=k==='pieChart'?360*vals[0]/total:k==='lineGraph'?vals[3]-vals[0]:k==='histogram'?total:max;
      return numeric(prompt,answer,{visual:svg(chart,k==='pieChart'?'Pie chart':k==='lineGraph'?'Line graph':k==='histogram'?'Histogram':'Bar graph','0 0 420 210')});
    }
    if(k==='stemLeaf'){const values=data.slice(0,7).sort((a,b)=>a-b),stem=Math.floor(values[0]/10),leaves=values.map(v=>v%10).join(' | ');return numeric(`A stem-and-leaf display has stem ${stem} and leaves ${leaves}. How many data values are shown?`,values.length,{visual:svg(`<text x="125" y="80" fill="currentColor" text-anchor="middle">Stem</text><text x="245" y="80" fill="currentColor" text-anchor="middle">Leaves</text><path d="M180 42V150" stroke="currentColor" stroke-width="2"/><text x="125" y="120" fill="currentColor" text-anchor="middle">${stem}</text><text x="245" y="120" fill="currentColor" text-anchor="middle">${leaves}</text>`,'Stem-and-leaf plot')});}
    if(k==='dotPlot'){const counts=[ri(r,1,4),ri(r,1,4),ri(r,1,4),ri(r,1,4)],maxCount=Math.max(...counts);const marks=counts.map((v,i)=>Array.from({length:v},(_,j)=>`<circle cx="${70+i*70}" cy="${150-j*22}" r="6" fill="#55d6a3"/>`).join('')).join('');return numeric(`A dot plot has frequencies ${counts.join(', ')} for values 1, 2, 3, and 4. How many data points are plotted?`,counts.reduce((a,b)=>a+b,0),{visual:svg(`${marks}<path d="M35 160H330" stroke="currentColor"/>${[1,2,3,4].map((v,i)=>`<text x="${70+i*70}" y="185" fill="currentColor" text-anchor="middle">${v}</text>`).join('')}`,'Dot plot')});}
    return numeric(`How many values are in this data set: ${data.join(', ')}?`,data.length);
  }

  // Section 8 — probability and counting.
  function probabilityProblem(t,k,s,r,tier){const red=ri(r,2,8),blue=ri(r,2,8),green=ri(r,1,6),total=red+blue+green;
    if(k==='experiment'||k==='probIntro')return choiceQ(`Which is a random experiment?`,'Rolling a fair die',['Measuring a desk with a ruler','Counting the days in a week','Solving 2+2']);
    if(k==='sampleSpace')return numeric(`How many outcomes are in the sample space when two fair coins are tossed?`,4);
    if(k==='events')return choiceQ(`When rolling a fair six-sided die, which set represents an even-number event?`,'{2, 4, 6}',['{1, 3, 5}','{1, 2, 3}','{4, 5, 6}']);
    if(k==='probScale')return numeric(`Express a probability of 0.35 as a percentage.`,35);
    if(k==='complement')return numeric(`If P(A)=0.${red}, find P(not A) as a decimal.`,1-red/10);
    if(k==='mutuallyExclusive')return choiceQ(`On one die roll, are the events “roll an even number” and “roll an odd number” mutually exclusive?`,'Yes',['No']);
    if(k==='nonMutuallyExclusive')return numeric(`For a die, P(even)=1/2, P(>3)=1/2, and P(even and >3)=1/3. Find P(even or >3).`,1/2+1/2-1/3);
    if(k==='independent')return numeric(`A fair coin and a fair die are used. Find P(heads and a 6).`,1/2*1/6);
    if(k==='dependent')return numeric(`A bag has ${red} red and ${blue} blue marbles. Two are drawn without replacement. Find P(both red).`,red/total*(red-1)/(total-1));
    if(k==='compound'||k==='multiplicationRule'||k==='treeDiagram')return numeric(`A bag has ${red} red and ${blue} blue counters. Find P(red then blue) without replacement.`,red/total*blue/(total-1));
    if(k==='conditional')return numeric(`There are ${red} red and ${blue} blue counters. Given that a selected counter is not blue, what is the probability it is red?`,1);
    if(k==='permutation'){const n=ri(r,5,9),rr=ri(r,2,4);let v=1;for(let i=0;i<rr;i++)v*=n-i;return numeric(`How many ordered arrangements of ${rr} selected objects can be made from ${n} distinct objects?`,v);}
    if(k==='combination'){const n=ri(r,6,12),rr=ri(r,2,4);let v=1;for(let i=1;i<=rr;i++)v=v*(n-rr+i)/i;return numeric(`How many ways can ${rr} people be chosen from ${n} people?`,Math.round(v));}
    if(k==='experimentalProb')return numeric(`A coin lands heads 18 times in 30 trials. What is the experimental probability of heads as a percentage?`,60);
    return numeric(`A bag has ${red} red, ${blue} blue, and ${green} green counters. Find P(red).`,red/total);
  }

  // Section 9 — coordinate geometry.
  function coordinateProblem(t,k,s,r,tier){const x1=ri(r,-8,8),y1=ri(r,-8,8),x2=ri(r,-8,8),y2=ri(r,-8,8),dx=x2-x1,dy=y2-y1;
    if(k==='quadrants'||k==='coordinatePlane'||k==='cartesian')return choiceQ(`Which quadrant contains (${x1||2},${y1||-2})?`,quadrant(x1||2,y1||-2),['I','II','III','IV'].filter(q=>q!==quadrant(x1||2,y1||-2)));
    if(k==='plotPoints')return numeric(`A point has x-coordinate ${x1} and y-coordinate ${y1}. What is the x-coordinate?`,x1);
    if(k==='axes')return choiceQ(`Which coordinate is always zero for a point on the x-axis?`,'y-coordinate',['x-coordinate']);
    if(k==='distance'){return numeric(`Find the distance between (${x1},${y1}) and (${x2},${y2}).`,Math.sqrt(dx*dx+dy*dy));}
    if(k==='pointLineDistance'){const px=ri(r,-5,5),lineY=ri(r,-5,5),dist=ri(r,1,8);return numeric(`Find the perpendicular distance from P(${px},${lineY+dist}) to the horizontal line y=${lineY}.`,dist); }
    if(k==='midpoint')return s%2===0?numeric(`Find the x-coordinate of the midpoint of (${x1},${y1}) and (${x2},${y2}).`,(x1+x2)/2):numeric(`Find the y-coordinate of the midpoint of (${x1},${y1}) and (${x2},${y2}).`,(y1+y2)/2);
    if(k==='slope'||k==='slopeTwoPoints'||k==='slopeGraph'||k==='parallelSlopes'||k==='perpendicularSlopes'||k==='lineThroughPoints'||k==='slopeIntercept'||k==='pointSlope') {const xA=ri(r,-8,4),m=ri(r,-5,5)||2,b=ri(r,-7,7),yA=m*xA+b;if(k==='perpendicularSlopes')return numeric(`A line has slope ${m}. What is the slope of a perpendicular line?`,-1/m);if(k==='parallelSlopes')return numeric(`A line has slope ${m}. What is the slope of any parallel line?`,m);if(k==='slopeIntercept')return numeric(`For y=${m}x+${b}, what is the y-intercept?`,b);if(k==='pointSlope')return numeric(`A line has slope ${m} and passes through (${xA},${yA}). Find y when x=${xA+1}.`,yA+m);if(k==='lineThroughPoints')return numeric(`Find the y-intercept of the line through (${xA},${yA}) and (${xA+2},${yA+2*m}).`,b);return numeric(`Find the slope through (${xA},${yA}) and (${xA+2},${yA+2*m}).`,m);}
    if(k==='standardLine'){const A=ri(r,1,5),B=ri(r,1,5),C=ri(r,2,20);return numeric(`For ${A}x+${B}y=${C}, find the x-intercept.`,C/A);}
    if(k==='graphLine'){const m=ri(r,-4,4)||2,b=ri(r,-5,5);const visual=svg(`${gridSvg()}<path d="M${178-5*30} ${103-(m*(-5)+b)*17} L${178+5*30} ${103-(m*5+b)*17}" stroke="#55d6a3" stroke-width="3" fill="none"/>`,'Linear function graph');return numeric(`For the line y=${m}x+${b}, find y when x=2.`,2*m+b,{visual});}
    if(k==='circleEquation')return numeric(`A circle is centered at the origin and has radius ${Math.abs(x1)+1}. What is r² in its equation?`,(Math.abs(x1)+1)**2);
    return numeric(`Find the midpoint y-coordinate of (${x1},${y1}) and (${x2},${y2}).`,(y1+y2)/2);
  }

  // Section 10 — trigonometry.
  function trigProblem(t,k,s,r,tier){const angle=pick(r,[30,45,60]),n=ri(r,2,12),m=s%5;
    if(k==='degToRad')return choiceQ(`Convert ${angle}° to radians.`,angle===30?'π/6':angle===45?'π/4':'π/3',['π/2','π/6','π/4','π/3'].filter(v=>v!==(angle===30?'π/6':angle===45?'π/4':'π/3')));
    if(k==='radToDeg')return numeric(`Convert ${angle===30?'π/6':angle===45?'π/4':'π/3'} radians to degrees.`,angle);
    if(k==='degreeAngle')return numeric(`An angle measures ${angle}°. What is its complementary angle?`,90-angle);
    if(k==='radianAngle')return choiceQ(`Which radian measure is equivalent to 180°?`,'π',['π/2','2π','π/4']);
    if(k==='rightTrig'){const vals=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);return numeric(`A right triangle has opposite side ${vals[0]} and hypotenuse ${vals[2]}. Find sin θ.`,vals[0]/vals[2]);}
    if(k==='unitCircle'||k==='specialValues'||k==='sine'||k==='cosine'||k==='tangent'){const fn=k==='cosine'?'cos':k==='tangent'?'tan':'sin';const lookup={30:{sin:.5,cos:Math.sqrt(3)/2,tan:1/Math.sqrt(3)},45:{sin:Math.sqrt(2)/2,cos:Math.sqrt(2)/2,tan:1},60:{sin:Math.sqrt(3)/2,cos:.5,tan:Math.sqrt(3)}};return numeric(`Evaluate ${fn}(${angle}°). Give a decimal to 3 significant figures.`,Number(lookup[angle][fn].toPrecision(3)));}
    if(k==='missingSide')return numeric(`A right triangle has an angle of ${angle}° and hypotenuse ${2*n}. Find the side opposite the angle. Give 3 decimal places.`,round(2*n*Math.sin(angle*Math.PI/180),3));
    if(k==='missingAngle')return numeric(`In a right triangle, the opposite side is ${n} and the hypotenuse is ${2*n}. Find the angle in degrees.`,30);
    if(k==='elevationDepression')return numeric(`A person stands ${n*10} m from a tower. The angle of elevation is 45°. Find the tower's height in metres.`,n*10);
    if(k==='special3060')return numeric(`In a 30°–60°–90° triangle, the shortest side is ${n}. Find the hypotenuse.`,2*n);
    if(k==='special4545')return numeric(`In a 45°–45°–90° triangle, each leg is ${n}. Find the hypotenuse.`,n*Math.sqrt(2));
    if(k==='reciprocalTrig')return numeric(`If sin θ=1/${n}, what is csc θ?`,n);
    if(k==='trigIdentity'){const value=ri(r,1,9)/10;return numeric(`If sin²θ=${value.toFixed(1)}, find cos²θ.`,1-value);}
    if(k==='trigEquation')return numeric(`Solve sin θ=1 for θ in degrees on 0°≤θ≤90°.`,90);
    if(k==='trigGraphs')return numeric(`What is the period, in degrees, of y=sin x?`,360);
    return numeric(`Evaluate sin(30°) as a decimal.`,.5);
  }

  // Section 11 — precalculus and functions.
  function precalcProblem(t,k,s,r,tier){const a=ri(r,1,5),b=ri(r,-6,6),x=ri(r,-4,5),n=ri(r,2,8);
    if(k==='domainRange')return numeric(`For f(x)=√(x−${b<0?`(${b})`:b}), what is the smallest allowed integer x?`,b);
    if(k==='relationsFunctions')return choiceQ(`A relation assigns each input exactly one output. Is it a function?`,'Yes',['No']);
    if(k==='composite')return numeric(`Let f(x)=${a}x+${b} and g(x)=x². Find f(g(${x})).`,a*x*x+b);
    if(k==='inverseFunction')return numeric(`If f(x)=${a}x+${b}, find f⁻¹(${a*x+b}).`,x);
    if(k==='polynomialFunction'||k==='polynomialGraph')return numeric(`For f(x)=${a}x²+${b}, find f(${x}).`,a*x*x+b);
    if(k==='rationalFunction'||k==='rationalGraph')return numeric(`For f(x)=1/(x−${b}), find f(${b+1}).`,1);
    if(k==='radicalFunction')return numeric(`Evaluate √${n*n}.`,n);
    if(k==='exponential'||k==='logarithmic'||k==='expLogEquation'){const base=ri(r,2,5);if(k==='exponential')return numeric(`Evaluate ${base}^${n}.`,base**n);if(k==='logarithmic')return numeric(`Evaluate log base ${base} of ${base**n}.`,n);return numeric(`Solve ${base}^x=${base**n}.`,n);}
    if(k==='functionTransform')return numeric(`The graph y=f(x) is shifted up ${n} units. If f(0)=${b}, what is the new y-value at x=0?`,b+n);
    if(k==='sequences'||k==='arithmeticSequence')return numeric(`An arithmetic sequence begins at ${a} with common difference ${b}. Find its ${ordinal(n)} term.`,a+(n-1)*b);
    if(k==='geometricSequence')return numeric(`A geometric sequence begins at ${a} with common ratio ${b||2}. Find its ${ordinal(n)} term.`,a*(b||2)**(n-1));
    if(k==='binomial')return numeric(`Find the coefficient of x in (1+x)^${n}.`,n);
    if(k==='limitsIntro'||k==='calculusIntro')return numeric(`Evaluate limₓ→${x} (${a}x+${b}).`,a*x+b);
    return numeric(`For f(x)=${a}x+${b}, calculate f(${x}).`,a*x+b);
  }

  // Section 12 — Calculus I.
  function calculus1Problem(t,k,s,r,tier){const a=ri(r,1,5),b=ri(r,1,5),x=ri(r,-3,4),c=ri(r,-4,5);
    if(k==='calculusIntro')return numeric(`A function changes from f(${x})=${a*x+c} to f(${x+1})=${a*(x+1)+c} over an input change of 1. Find the average rate of change.`,a);
    if(k==='functionReview')return numeric(`For f(x)=${a}x²${signed(b)}x${signed(c)}, evaluate f(${x}).`,a*x*x+b*x+c);
    if(k==='ivt')return choiceQ(`If a function is continuous on [a,b], which theorem guarantees it takes every value between f(a) and f(b)?`,'Intermediate Value Theorem',['Mean Value Theorem','Fundamental Theorem of Calculus','Rolle’s Theorem']);
    if(k==='oneSidedLimits')return numeric(`Evaluate the left-hand limit as x approaches ${x}⁻ of ${a}x+${b}.`,a*x+b);
    if(k==='continuity')return choiceQ(`Is the polynomial function f(x)=${a}x²+${b}x+${c} continuous at x=${x}?`,'Yes',['No']);
    if(k==='limits'||k==='limitsAlgebra'||k==='limitsGraph')return numeric(`Evaluate the limit as x approaches ${x} of ${a}x+${b}.`,a*x+b);
    if(k==='infiniteLimits')return numeric(`For f(x)=1/(x−${x}), what x-value is the vertical asymptote?`,x);
    if(k==='limitsInfinity')return numeric(`For f(x)=(${a}x²+${b})/x², find the limit as x approaches infinity.`,a);
    if(k==='derivativeDefinition'){const at=Math.abs(x)+1;return numeric(`Use the limit definition to find f′(${at}) for f(x)=x²: lim h→0 [(((${at}+h)²−${at}²)/h)].`,2*at);}
    if(k==='derivativeIntro'||k==='differentiationRules'||k==='powerRule')return numeric(`For f(x)=${a}x^${b}, find f′(${x}).`,a*b*x**(b-1));
    if(k==='productRule')return numeric(`For f(x)=x²(${a}x+${b}), find f′(1).`,3*a+2*b);
    if(k==='quotientRule')return numeric(`For f(x)=(${a}x+${b})/x, find f′(1).`,-b);
    if(k==='chainRule')return numeric(`For f(x)=(${a}x+${b})², find f′(0).`,2*a*b);
    if(k==='implicit')return numeric(`For x²+y²=${a*a+b*b}, find dy/dx at (x,y)=(${a},${b}).`,-a/b);
    if(k==='derivativeApplications')return numeric(`A particle has position s(t)=${a}t²+${b}t. Find its velocity at t=${x+4}.`,2*a*(x+4)+b);
    if(k==='antiderivative')return numeric(`Evaluate the definite integral of ${a}x from 0 to ${b}.`,a*b*b/2);
    return numeric(`Differentiate f(x)=${a}x²+${b}x and evaluate at x=${x}.`,2*a*x+b);
  }

  // Section 13 — Calculus II.
  function calculus2Problem(t,k,s,r,tier){const a=ri(r,1,5),b=ri(r,1,5),n=ri(r,2,6),lo=ri(r,0,3),hi=lo+n;
    if(k==='antiderivativeReview')return numeric(`An antiderivative F satisfies F′(x)=${a} and F(0)=0. Find F(${n}).`,a*n);
    if(k==='definiteIntegral')return numeric(`Evaluate ∫ from 0 to ${n} of ${a}x² dx.`,a*n**3/3);
    if(k==='ftc')return numeric(`If F′(x)=${a}x², evaluate ∫₀^${n} F′(x) dx using the Fundamental Theorem of Calculus, given F(x)=(${a}/3)x³.`,a*n**3/3);
    if(k==='areaUnderCurve')return numeric(`Find the area under y=${a}x from x=0 to x=${n}.`,a*n*n/2);
    if(k==='uSubstitution')return numeric(`Evaluate ∫ 2x(x²+${b})³ dx from x=0 to x=1.`,((1+b)**4-b**4)/4);
    if(k==='integrationByParts')return numeric(`Use integration by parts to evaluate ∫₀¹ x eˣ dx.`,1);
    if(k==='trigIntegrals')return numeric(`Evaluate ∫₀^{π/2} ${a}sin(x) dx.`,a);
    if(k==='trigSubstitution')return numeric(`Using x=${a+2}sin(θ), express the radical √((${a+2})²−x²) as a multiple of cos(θ). Give the coefficient.`,a+2);
    if(k==='partialFractions')return numeric(`For 1/((x−1)(x−2)), what is the coefficient A in A/(x−1)+B/(x−2)?`,-1);
    if(k==='improperIntegrals')return choiceQ(`Does ∫₁^∞ 1/x² dx converge?`,'Yes',['No']);
    if(k==='numericalIntegration'){const width=ri(r,2,6);return numeric(`Use Simpson’s 1/3 rule with two equal subintervals on [0,${width}] for f(x)=x².`,width**3/3);}
    if(k==='areaBetween')return numeric(`Find the area between y=2x and y=x from x=0 to x=${n}.`,n*n/2);
    if(k==='diskWasher')return numeric(`Rotate the line y=${a} about the x-axis from x=0 to x=${b}. Using the disk method, give the coefficient of π in the volume.`,a*a*b);
    if(k==='shellMethod')return numeric(`A cylindrical shell has radius ${a} and height ${b}. Give its volume coefficient of 2π.`,a*b);
    if(k==='arcLength')return numeric(`A curve is a quarter-circle of radius ${a}. Find its arc length coefficient of π.`,a/2);
    if(k==='surfaceRevolution')return numeric(`A cylinder has radius ${a} and height ${b}. Give the coefficient of π in its lateral surface area.`,2*a*b);
    if(k==='sequenceConvergence')return numeric(`Does the sequence aₙ=1/n approach what value as n→∞?`,0);
    if(k==='seriesConvergence')return choiceQ(`Does the geometric series with first term 1 and common ratio 1/2 converge?`,'Yes',['No']);
    if(k==='powerTaylor')return numeric(`What is the coefficient of x² in the Taylor series of eˣ at x=0?`,.5);
    if(k==='parametricPolar')return numeric(`For x=3cos t and y=3sin t, find x²+y².`,9);
    return numeric(`Evaluate ∫₀^${hi} ${a} dx.`,a*hi);
  }

  // Section 14 — Calculus III and vector calculus.
  function calculus3Problem(t,k,s,r,tier){const a=ri(r,1,5),b=ri(r,1,5),c=ri(r,1,5),x=ri(r,-3,4),y=ri(r,-3,4),z=ri(r,-3,4);
    if(k==='vectors2d3d')return numeric(`Find the magnitude of vector (${a},${b},0).`,Math.sqrt(a*a+b*b));
    if(k==='vectorOperations')return numeric(`Let u=(${a},${b},${c}) and v=(${x},${y},${z}). Find the first component of u+v.`,a+x);
    if(k==='dotProduct')return numeric(`Find the dot product of (${a},${b},${c}) and (${x},${y},${z}).`,a*x+b*y+c*z);
    if(k==='crossProduct')return numeric(`For vectors (1,0,0) and (0,${a},0), what is the z-component of their cross product?`,a);
    if(k==='linesPlanes3d')return numeric(`A point moves from (0,0,0) by vector (${a},${b},${c}). Find its final z-coordinate.`,c);
    if(k==='vectorFunctions'||k==='parametricCurves')return numeric(`For r(t)=(${a}t,${b}t²,${c}t), find the z-component at t=2.`,2*c);
    if(k==='multivariableLimits')return numeric(`Evaluate f(x,y)=${a}x+${b}y at (${x},${y}).`,a*x+b*y);
    if(k==='partialDerivatives')return numeric(`For f(x,y)=${a}x²+${b}xy+${c}y², find ∂f/∂x at (${x},${y}).`,2*a*x+b*y);
    if(k==='higherPartials')return numeric(`For f(x,y)=${a}x³+${b}x²y+${c}y², find ∂²f/∂x² at x=${x}, y=${y}.`,6*a*x+2*b*y);
    if(k==='multiChainRule'){const t0=a;return numeric(`If z=x²y, x=t, and y=t+1, find dz/dt at t=${t0}.`,3*t0*t0+2*t0);}
    if(k==='directionalDerivatives'){const u=3,v=4,mag=5;return numeric(`For f(x,y)=${a}x+${b}y, find the directional derivative in unit direction (3/5,4/5).`,(3*a+4*b)/5);}
    if(k==='gradient')return numeric(`For f(x,y)=${a}x²+${b}y², find the magnitude of ∇f at (${x},${y}).`,Math.sqrt((2*a*x)**2+(2*b*y)**2));
    if(k==='tangentPlanes'){const x0=a,y0=b,x1=a+1,y1=b+1;const z0=x0*x0+y0*y0,z1=z0+2*x0*(x1-x0)+2*y0*(y1-y0);return numeric(`For z=x²+y², use the tangent plane at (${x0},${y0}) to approximate z when x=${x1} and y=${y1}.`,z1);}
    if(k==='optimization')return numeric(`For f(x,y)=−x²−y²+${a}x+${b}y, find the x-coordinate of its maximum.`,a/2);
    if(k==='doubleIntegrals')return numeric(`Evaluate ∬ 1 dA over the rectangle 0≤x≤${a}, 0≤y≤${b}.`,a*b);
    if(k==='tripleIntegrals')return numeric(`Find the volume of the box 0≤x≤${a}, 0≤y≤${b}, 0≤z≤${c}.`,a*b*c);
    if(k==='coordinateChanges')return numeric(`Convert the polar point (r,θ)=(${a},0) to its x-coordinate.`,a);
    if(k==='vectorFieldsIntegrals')return numeric(`For F=(x,y), compute the divergence ∂P/∂x+∂Q/∂y.`,2);
    if(k==='vectorTheorems')return choiceQ(`Which theorem relates a line integral around a positively oriented simple closed curve to a double integral over the enclosed region?`,'Green’s theorem',['Stokes’ theorem','Divergence theorem','Intermediate Value Theorem']);
    return numeric(`Evaluate f(x,y)=${a}x+${b}y at (${x},${y}).`,a*x+b*y);
  }

  function challengeProblem(topic,k,s,r,tier){
    const section=topic.sectionNumber, n=ri(r,2,12), a=ri(r,2,9), b=ri(r,2,9), c=ri(r,2,9), x=ri(r,2,9), y=ri(r,2,9);
    const tag=`Puzzle challenge · ${topic.name}: `;
    if(section===1){
      if(k==='count'){const groups=ri(r,3,8),each=ri(r,4,12),extra=ri(r,1,groups-1);return numeric(`${tag}There are ${groups} boxes with ${each} counters each. After ${extra} counters are removed, how many remain?`,groups*each-extra);}
      if(k==='place'){const tens=ri(r,2,8),ones=ri(r,1,9),num=tens*10+ones;return numeric(`${tag}A two-digit number has ${tens} tens. Its ones digit is ${ones}. What is the number?`,num);}
      if(k==='compare'){const values=Array.from({length:4},()=>ri(r,20,99)).sort((u,v)=>u-v);return numeric(`${tag}Four numbers are ${values.join(', ')}. Find the difference between the greatest and least.`,values[3]-values[0]);}
      if(k==='numberline'){const step=ri(r,2,7),missing=ri(r,3,8),end=ri(r,5,15);return numeric(`${tag}A number line starts at ${end} and moves backward by ${step} each tick. What value is at the ${missing}th tick, counting the starting tick as 1?`,end-(missing-1)*step);}
      if(k==='parity')return choiceQ(`${tag}The sum of three consecutive integers is odd. Which statement must be true?`,'The first and third have the same parity',['All three are even','All three are odd','The first and third have different parity']);
      if(k==='round'){const value=ri(r,245,985),lower=Math.floor(value/100)*100,upper=lower+100;return choiceQ(`${tag}A number rounds to ${lower+100} to the nearest hundred. Which could be the number?`,String(value>=lower+50?value:lower+50),[String(lower+10),String(lower+20),String(lower+30)]);}
      if(['add','subtract'].includes(k)){const smaller=ri(r,12,70),difference=ri(r,8,45),total=2*smaller+difference;return numeric(`${tag}Two amounts total ${total}. The larger amount is ${difference} more than the smaller. Find the smaller amount.`,smaller);}
      if(k==='multiply'||k==='divide'){const rows=ri(r,4,12),cols=ri(r,3,10),broken=ri(r,1,rows-1);return numeric(`${tag}A hall has ${rows} rows of ${cols} seats. If ${broken} full rows are closed, how many seats remain available?`,(rows-broken)*cols);}
      if(k==='pemdas')return numeric(`${tag}Evaluate ${a}×(${b}+${c})−${a}×${b}.`,a*c);
      if(k==='factors'){const n0=ri(r,24,60),d0=Array.from({length:n0},(_,i)=>i+1).filter(v=>n0%v===0);return numeric(`${tag}How many factor pairs does ${n0} have?`,Math.ceil(d0.length/2));}
      if(k==='gcf'){const common=ri(r,3,9),m1=ri(r,2,6),m2=ri(r,2,6);return numeric(`${tag}Two ribbons are ${common*m1} cm and ${common*m2} cm long. What is the longest equal length that can measure both without a remainder?`,gcd(common*m1,common*m2));}
      if(k==='lcm'){const base=ri(r,2,8),m1=ri(r,2,6),m2=ri(r,2,6);return numeric(`${tag}Two alarms sound every ${base*m1} minutes and every ${base*m2} minutes. If they sound together now, after how many minutes will they next sound together?`,lcm(base*m1,base*m2));}
      if(k==='prime')return choiceQ(`${tag}Which number is prime?`,'29',['21','27','33']);
      if(k==='divisibility')return choiceQ(`${tag}Which digit can replace □ so that 4□2 is divisible by 3?`,'0',['1','2','4']);
      if(k==='integers')return numeric(`${tag}A lift starts on floor ${-a}, rises ${b} floors, then descends ${c} floors. Which floor is it on?`,-a+b-c);
      if(k==='absolute')return numeric(`${tag}A point is ${a} units left of zero and moves ${b} units right. How far is it from zero now?`,Math.abs(-a+b));
      if(k==='exponents')return numeric(`${tag}Simplify 2³×2²÷2. Give the numerical value.`,32);
      if(k==='properties')return choiceQ(`${tag}Which equation shows the commutative property of addition?`,'a+b=b+a',['(a+b)+c=a+(b+c)','a(b+c)=ab+ac','a+0=a']);
      return null;
    }
    if(section===2){
      if(k==='mixedToImproper'){const den=ri(r,3,9),whole=ri(r,2,5),num=ri(r,1,den-1),top=whole*den+num;return numeric(`${tag}Convert ${whole} ${num}/${den} to an improper fraction. Give the numerator.`,top);}
      if(k==='improperToMixed'){const den=ri(r,3,9),whole=ri(r,2,5),num=ri(r,1,den-1),top=whole*den+num;return numeric(`${tag}Convert ${top}/${den} to a mixed number. Give the whole-number part.`,whole);}
      if(k==='mixed'){const den=ri(r,3,9),whole=ri(r,2,5),num=ri(r,1,den-1);return numeric(`${tag}A recipe needs ${whole} ${num}/${den} cups of flour. How many improper-fraction numerator units is this?`,whole*den+num);}
      if(k==='equivalent'){const den=ri(r,3,12),num=ri(r,1,den-1),factor=ri(r,2,6);return numeric(`${tag}A fraction is ${num}/${den}. Both numerator and denominator are multiplied by ${factor}. What is the equivalent numerator?`,num*factor);}
      if(k==='simplifyFraction'){const den=ri(r,3,12),num=ri(r,1,den-1),factor=ri(r,2,6),top=num*factor,bottom=den*factor;return numeric(`${tag}Simplify ${top}/${bottom}. What is the denominator in lowest terms?`,den/gcd(num,den));}
      if(k==='compareFraction'){const d1=ri(r,3,9),d2=ri(r,3,9),n1=ri(r,1,d1-1),n2=ri(r,1,d2-1);return choiceQ(`${tag}Which is larger: ${n1}/${d1} or ${n2}/${d2}?`,n1/d1>=n2/d2?`${n1}/${d1}`:`${n2}/${d2}`,[`${n1}/${d1}`,`${n2}/${d2}`].filter(v=>v!==(n1/d1>=n2/d2?`${n1}/${d1}`:`${n2}/${d2}`)));}
      if(['fractionAdd','fractionSubtract','fractionMultiply','fractionDivide'].includes(k)){const den=ri(r,2,8),n1=ri(r,1,den-1),n2=ri(r,1,den-1);if(k==='fractionAdd')return numeric(`${tag}A tank is ${n1}/${den} full. Then ${n2}/${den} of its capacity is added. What fraction is it now?`,(n1+n2)/den);if(k==='fractionSubtract'){const larger=Math.max(n1,n2),smaller=Math.min(n1,n2);return numeric(`${tag}A tank is ${larger}/${den} full and ${smaller}/${den} of its capacity is used. What fraction remains?`,(larger-smaller)/den);}if(k==='fractionMultiply')return numeric(`${tag}Find ${n1}/${den} of ${n2}/${den}.`,(n1*n2)/(den*den));return numeric(`${tag}Divide ${n1}/${den} by ${n2}/${den}.`,n1/n2);}
      if(k==='decimalPlace'){const value=ri(r,100,9999)/1000;return numeric(`${tag}In ${value.toFixed(3)}, what is the digit in the hundredths place?`,Math.floor(value*100)%10);}
      if(k==='compareDecimal'){const left=ri(r,10,99)/10,right=ri(r,10,99)/10;return choiceQ(`${tag}Which decimal is smaller, ${left.toFixed(1)} or ${right.toFixed(1)}?`,String(Math.min(left,right).toFixed(1)),[left.toFixed(1),right.toFixed(1)].filter(v=>v!==Math.min(left,right).toFixed(1)));}
      if(k==='roundDecimal'){const value=ri(r,1000,9999)/1000;return numeric(`${tag}Round ${value.toFixed(3)} to the nearest hundredth.`,Math.round(value*100)/100);}
      if(k==='decimalSubtract'||k==='decimalMultiply'||k==='decimalDivide'||k==='decimal'){const left=ri(r,10,90)/10,right=ri(r,10,90)/10;if(k==='decimalSubtract'){const hi=Math.max(left,right),lo=Math.min(left,right);return numeric(`${tag}Subtract ${lo.toFixed(1)} from ${hi.toFixed(1)}.`,hi-lo);}if(k==='decimalMultiply')return numeric(`${tag}A rectangular label is ${left.toFixed(1)} cm by ${right.toFixed(1)} cm. Find its area.`,left*right);if(k==='decimalDivide'){const each=ri(r,2,9)/10,whole=ri(r,2,8);return numeric(`${tag}A ${ (each*whole).toFixed(2)} m ribbon is cut into pieces of ${each.toFixed(1)} m. How many equal pieces are made?`,whole);}return numeric(`${tag}Write ${left.toFixed(1)} as a fraction with denominator 10. Give the numerator.`,Math.round(left*10));}
      if(k==='conversion'){const pct=ri(r,10,90);return numeric(`${tag}A battery is ${pct}% charged. Express this as a decimal.`,pct/100);}
      return null;
    }
    if(section===3){
      if(['angleMeasure','angleRelationships','complementSupplement'].includes(k)){const angle=ri(r,25,75),ratio=ri(r,1,3);return numeric(`${tag}Two complementary angles are in the ratio 1:${ratio}. Find the larger angle.`,90*ratio/(ratio+1));}
      if(k==='angleType'){const angle=pick(r,[35,72,90,118,145,180]),kind0=angle<90?'acute':angle===90?'right':angle<180?'obtuse':'straight';return choiceQ(`${tag}An angle of ${angle}° is classified as what type?`,kind0,['acute','right','obtuse','straight'].filter(v=>v!==kind0));}
      if(k==='parallelPerpendicular'){const slope=pick(r,[2,3,4,-2,-3,-4]);return numeric(`${tag}A line has slope ${slope}. Find the slope of a perpendicular line.`, -1/slope);}
      if(k==='segmentsRays')return choiceQ(`${tag}A ray and a line segment differ because a ray has how many endpoints?`,'one',['zero','two','three']);
      if(k==='triangleClass'){const side=ri(r,3,12),type=pick(r,['equilateral','isosceles','scalene']),sides=type==='equilateral'?[side,side,side]:type==='isosceles'?[side,side,side+ri(r,1,4)]:[side,side+1,side+3];return choiceQ(`${tag}Classify a triangle with side lengths ${sides.join(', ')}.`,type,['equilateral','isosceles','scalene'].filter(v=>v!==type));}
      if(k==='triangleAngles'){const u=ri(r,35,75),v=ri(r,35,75);return numeric(`${tag}Two angles of a triangle are ${u}° and ${v}°. Find the third angle.`,180-u-v);}
      if(k==='area'){const length=ri(r,8,20),width=ri(r,3,7),cut=ri(r,1,width-1);return numeric(`${tag}A rectangle is ${length} cm long and ${width} cm wide. A strip ${cut} cm wide is removed along one side. What is the area left?`,length*(width-cut));}
      if(k==='perimeter'){const length=ri(r,8,20),width=ri(r,3,7),cut=ri(r,1,width-1);return numeric(`${tag}A rectangular garden is ${length} m by ${width} m. A rectangular extension adds ${cut} m to its width. Find the new perimeter.`,2*(length+width+cut));}
      if(k==='circles'){const radius=ri(r,3,12);return numeric(`${tag}A circular garden has radius ${radius} m. What is its circumference coefficient of π?`,2*radius);}
      if(k==='surfaceArea'){const l=ri(r,3,8),w=ri(r,3,8),h=ri(r,3,8);return numeric(`${tag}A rectangular box has dimensions ${l}, ${w}, and ${h} cm. Find its total surface area.`,2*(l*w+l*h+w*h));}
      if(k==='volume'){const l=ri(r,3,8),w=ri(r,3,8),h=ri(r,3,8);return numeric(`${tag}A tank measures ${l}×${w}×${h} cm. How many cubic centimetres can it hold?`,l*w*h);}
      if(k==='quadrilaterals'){const shape=pick(r,['square','rectangle','rhombus','trapezoid']);const clue={square:'four equal sides and four right angles',rectangle:'four right angles, with opposite sides equal',rhombus:'four equal sides, but not necessarily right angles',trapezoid:'exactly one pair of parallel sides'}[shape];return choiceQ(`${tag}Which quadrilateral has ${clue}?`,shape,['square','rectangle','rhombus','trapezoid'].filter(v=>v!==shape));}
      if(k==='parallelograms'){const angle=ri(r,35,145);return numeric(`${tag}A parallelogram has one angle of ${angle}°. Find the adjacent angle.`,180-angle);}
      if(k==='rectSquareRhombus'){const side=ri(r,4,12);return numeric(`${tag}A square has side ${side} cm. Give the coefficient of √2 in its diagonal.`,side);}
      if(k==='transformations'){const x0=ri(r,-6,6),y0=ri(r,-6,6);return choiceQ(`${tag}Point (${x0},${y0}) is reflected across the y-axis. What is its image?`,`(${-x0},${y0})`,[`(${x0},${-y0})`,`(${-x0},${-y0})`,`(${y0},${x0})`]);}
      if(k==='pointsLines'||k==='segmentsRays')return choiceQ(`${tag}Two distinct lines in the same plane that never meet are called what?`,'parallel',['perpendicular','intersecting','coincident']);
      return null;
    }
    if(section===4){
      if(k==='inverseVariation')return numeric(`${tag}Six workers finish a job in 10 days. At the same rate, how many days would 12 workers need?`,5);
      if(k==='directVariation')return numeric(`${tag}The cost varies directly with quantity. If 4 items cost ₱${a*4}, what do 7 items cost?`,a*7);
      if(k==='scaleDrawing'||k==='mapScale')return numeric(`${tag}A map scale is 1:1000. A road is 6.5 cm on the map. What is its real length in metres?`,65);
      if(k==='unitRate'||k==='rate'||k==='ratioApplication')return numeric(`${tag}${a} notebooks cost ₱${a*b}. What is the cost of ${a+2} notebooks at the same rate?`,(a+2)*b);
      if(k==='percent'||k==='percentChange')return numeric(`${tag}An item costs ₱${a*100}. It is discounted by 20%. What is the sale price?`,a*80);
      if(k==='proportion'||k==='solveProportion'||k==='ratioTable')return numeric(`${tag}A recipe for 4 people uses ${a} cups of rice. How many cups are needed for 10 people?`,a*2.5);
      return null;
    }
    if(section===5){
      if(k==='patterns'){const first=ri(r,2,8),diff=ri(r,2,6),term=ri(r,5,9);return numeric(`${tag}An arithmetic pattern starts at ${first} and increases by ${diff}. Find term ${term}.`,first+(term-1)*diff);}
      if(k==='coordinateBasics')return choiceQ(`${tag}A point moves 3 units right and 4 units up from (0,0). What is its distance from the origin?`,'5 units',['6 units','7 units','4 units']);
      if(k.includes('Inequality')||k==='inequalities'||k==='graphInequality'){const bound=ri(r,3,12);return numeric(`${tag}Solve 2x+3>${2*bound+3}. Give the smallest integer solution.`,bound+1);}
      if(k==='functionsTable'||k==='evaluateExpression')return numeric(`${tag}A machine doubles its input then adds 5. What output does it give for input ${a}?`,2*a+5);
      if(k==='wordExpression'||k==='expression'||k==='variables')return choiceQ(`${tag}A number is tripled, then 7 is subtracted. Which expression represents the result?`,'3x−7',['3(x−7)','x−21','7−3x']);
      return null;
    }
    if(section===6){
      if(k==='quadratic'||k==='factorTrinomial'){const r1=ri(r,-5,5),r2=ri(r,-5,5),sum=r1+r2,prod=r1*r2;return numeric(`${tag}A monic quadratic has roots ${r1} and ${r2}. Find the coefficient of x.`, -sum);}
      if(k==='linearSystems'){const x0=ri(r,-4,4),y0=ri(r,-5,5),m1=ri(r,1,4),m2=ri(r,1,4);return numeric(`${tag}The lines y=${m1}x+${y0-m1*x0} and y=${-m2}x+${y0+m2*x0} intersect at x=${x0}. Find y.`,y0);}
      if(k==='rationalExpressions'){const n0=ri(r,2,8);return numeric(`${tag}Simplify (x²−${n0*n0})/(x−${n0}) for x≠${n0}. Find its value at x=${n0+2}.`,2*n0+2);}
      if(k==='polyMultiply')return numeric(`${tag}Find the coefficient of x in (x+${a})(x+${b}).`,a+b);
      if(k==='factorGcf'){const g=ri(r,2,9);return numeric(`${tag}Factor ${g*3}x+${g*5}. What is the greatest common factor?`,g);}
      if(k==='factorSquares'||k==='factorCubes'){const v=ri(r,2,8);return numeric(`${tag}Solve x²−${v*v}=0. Give the positive root.`,v);}
      if(k==='inequalitySystems'||k==='linearInequality')return numeric(`${tag}A number satisfies x> ${a} and x<${a+5}. What is the smallest integer it can be?`,a+1);
      return null;
    }
    if(section===7){
      if(k==='mean'||k==='statisticsIntro'||k==='interpretStats'){const mean0=ri(r,8,15),missing=ri(r,2,20),knownTotal=mean0*5-missing;return numeric(`${tag}Five quiz scores have a mean of ${mean0}. Four of the scores total ${knownTotal}. What is the fifth score?`,missing);}
      if(k==='median'||k==='quartiles'){const v=Array.from({length:7},()=>ri(r,1,30)).sort((u,v)=>u-v);return numeric(`${tag}The sorted data are ${v.join(', ')}. Find the median.`,v[3]);}
      if(k==='mode'){const m0=ri(r,2,12);let other1=ri(r,13,20),other2=ri(r,21,28);const vals=[m0,m0,m0,other1,other2];return numeric(`${tag}Find the mode of ${vals.join(', ')}.`,m0);}
      if(k==='range')return numeric(`${tag}The smallest value is ${a} and the largest is ${a+b}. Find the range.`,b);
      if(k==='frequency'||k==='groupedData')return numeric(`${tag}A frequency table has counts 4, 7, ${a}, and 3. Find the total frequency.`,14+a);
      if(['barGraph','lineGraph','pieChart','histogram','stemLeaf','dotPlot'].includes(k)){const vals=[a,b,c];return numeric(`${tag}Three categories have frequencies ${vals.join(', ')}. What is the total frequency?`,a+b+c);}
      return null;
    }
    if(section===8){
      if(k==='permutation'||k==='combination'){const choose=3,total=6;let answer=1;if(k==='permutation')answer=total*(total-1)*(total-2);else answer=total*(total-1)*(total-2)/6;return numeric(`${tag}Choose ${choose} people from ${total}. How many groups are possible${k==='permutation'?' if order matters':' if order does not matter'}?`,answer);}
      if(k==='dependent'||k==='compound'||k==='multiplicationRule'||k==='treeDiagram')return numeric(`${tag}A bag has 3 red and 2 blue counters. Two are drawn without replacement. Find P(two red).`,3/10);
      if(k==='conditional')return numeric(`${tag}A class has 8 girls and 6 boys. Of the girls, 3 wear glasses; of the boys, 2 wear glasses. Given that a student wears glasses, what is the probability the student is a girl?`,3/5);
      if(k==='complement')return numeric(`${tag}The probability of rain is 0.3. What is the probability it does not rain?`,0.7);
      if(k==='independent')return numeric(`${tag}A fair coin is tossed twice. Find P(two heads).`,0.25);
      if(k==='mutuallyExclusive'||k==='nonMutuallyExclusive')return choiceQ(`${tag}On one die roll, can the events “roll an even number” and “roll a 6” happen together?`,'Yes',['No']);
      return null;
    }
    if(section===9){
      if(k==='distance'||k==='coordinateRelations'){const dx=ri(r,3,9),dy=ri(r,4,8);return numeric(`${tag}A point moves ${dx} units horizontally and ${dy} units vertically. Find its distance from the start.`,Math.sqrt(dx*dx+dy*dy));}
      if(k==='midpoint'){const x0=ri(r,-6,6),y0=ri(r,-6,6),x1=ri(r,-6,6),y1=ri(r,-6,6);return numeric(`${tag}The midpoint of (x,${y0}) and (${x1},${y1}) has x-coordinate ${x0}. Find x.`,2*x0-x1);}
      if(k==='lineThroughPoints'){const m0=ri(r,-4,4)||2,b0=ri(r,-5,5),x1=ri(r,-4,2),x2=x1+ri(r,1,4);return numeric(`${tag}Find the y-intercept of the line through (${x1},${m0*x1+b0}) and (${x2},${m0*x2+b0}).`,b0);}
      if(k.includes('slope')||k==='graphLine'){const m0=ri(r,-4,4)||2,b0=ri(r,-5,5);return numeric(`${tag}A line has equation y=${m0}x+${b0}. Find y when x=${a}.`,m0*a+b0);}
      if(k==='circleEquation')return numeric(`${tag}A circle has equation x²+y²=${a*a}. Find its radius.`,a);
      return null;
    }
    if(section===10){
      if(k==='missingAngle'||k==='missingSide'||k==='rightTrig'){const tri=pick(r,[[3,4,5],[5,12,13],[8,15,17]]);return numeric(`${tag}A right triangle has legs ${tri[0]} and ${tri[1]}, and hypotenuse ${tri[2]}. Find the cosine of the angle adjacent to the first leg.`,tri[0]/tri[2]);}
      if(k==='special3060')return numeric(`${tag}In a 30°–60°–90° triangle, the shortest side is ${a}. Find the longer leg.`,a*Math.sqrt(3));
      if(k==='special4545')return numeric(`${tag}A 45°–45°–90° triangle has hypotenuse ${2*a}. Find one leg.`,a*Math.sqrt(2));
      if(k==='unitCircle'||k==='specialValues'||k==='trigIdentity')return numeric(`${tag}Evaluate sin²(θ)+cos²(θ).`,1);
      if(k==='reciprocalTrig')return numeric(`${tag}If sin θ=3/5, find csc θ.`,5/3);
      if(k==='trigEquation')return numeric(`${tag}Solve sin θ=1/2 for 0°≤θ≤90°.`,30);
      if(k==='elevationDepression')return numeric(`${tag}A person stands ${a*5} m from a building and sees its top at 45°. Find the building height, ignoring eye height.`,a*5);
      if(k==='trigIdentity')return numeric(`${tag}If cos²(θ)=0.36, find sin²(θ).`,0.64);
      if(k==='trigGraphs')return numeric(`${tag}What is the period in degrees of y=sin(2x)?`,180);
      if(k==='degToRad'||k==='radToDeg')return numeric(`${tag}Convert 90° to radians. Give the coefficient of π.`,0.5);
      return null;
    }
    if(section===11){
      if(k==='composite')return numeric(`${tag}Let f(x)=2x+1 and g(x)=x². Find f(g(3)).`,19);
      if(k==='inverseFunction')return numeric(`${tag}If f(x)=3x−2, find f⁻¹(10).`,4);
      if(k==='domainRange'||k==='radicalFunction')return numeric(`${tag}For f(x)=√(x−4), what is the smallest integer in its domain?`,4);
      if(k==='rationalFunction'||k==='rationalGraph')return numeric(`${tag}For f(x)=1/(x−2), what x-value is excluded from the domain?`,2);
      if(k==='exponential'||k==='logarithmic'||k==='expLogEquation')return numeric(`${tag}Solve 2^x=32.`,5);
      if(k==='arithmeticSequence'||k==='sequences')return numeric(`${tag}A sequence starts 4, 9, 14, ... Find its 20th term.`,99);
      if(k==='geometricSequence')return numeric(`${tag}A geometric sequence starts 3, 6, 12, ... Find its 5th term.`,48);
      if(k==='binomial')return numeric(`${tag}Find the coefficient of x² in (1+x)^5.`,10);
      if(k==='limitsIntro'||k==='calculusIntro')return numeric(`${tag}Evaluate lim as x→2 of (x²+3x).`,10);
      return null;
    }
    if(section===12){
      if(k==='productRule')return numeric(`${tag}For f(x)=x²eˣ, find f′(1) in terms of e. Give its coefficient of e.`,3);
      if(k==='quotientRule')return numeric(`${tag}For f(x)=1/x, find f′(2).`,-0.25);
      if(k==='chainRule')return numeric(`${tag}For f(x)=(3x+1)², find f′(1).`,24);
      if(k==='implicit')return numeric(`${tag}For x²+y²=25, find dy/dx at (3,4).`,-0.75);
      if(k==='derivativeDefinition'){const at=ri(r,1,5);return numeric(`${tag}Using the limit definition, evaluate lim as h→0 [(((${at}+h)²−${at}²)/h)].`,2*at);}
      if(k==='derivativeApplications'){const t0=ri(r,2,6),v0=ri(r,1,5);return numeric(`${tag}A particle's position is s(t)=${v0}t². Find its velocity at t=${t0}.`,2*v0*t0);}
      if(k==='derivativeApplications'||k==='derivativeIntro'||k==='powerRule'){const power=ri(r,2,5),at=ri(r,1,4);return numeric(`${tag}For f(x)=x^${power}, find f′(${at}).`,power*at**(power-1));}
      if(k==='antiderivative')return numeric(`${tag}Evaluate ∫₀² 3x² dx.`,8);
      if(k==='infiniteLimits')return numeric(`${tag}Find the vertical asymptote of f(x)=1/(x−${a}).`,a);
      if(k==='limitsInfinity')return numeric(`${tag}Evaluate lim as x→∞ of (4x²+1)/(x²+3).`,4);
      if(k==='ivt')return choiceQ(`${tag}A continuous function has f(1)=2 and f(5)=10. Must it take the value 6 somewhere between 1 and 5?`,'Yes',['No']);
      return null;
    }
    if(section===13){
      if(k==='integrationByParts')return numeric(`${tag}Evaluate ∫₀¹ x eˣ dx.`,1);
      if(k==='uSubstitution')return numeric(`${tag}Evaluate ∫₀¹ 2x(x²+1)³ dx.`,3.75);
      if(k==='trigIntegrals')return numeric(`${tag}Evaluate ∫₀^{π/2} 3sin(x) dx.`,3);
      if(k==='partialFractions')return numeric(`${tag}Decompose 1/((x−1)(x−2)) as A/(x−1)+B/(x−2). Find A.`, -1);
      if(k==='improperIntegrals')return choiceQ(`${tag}Does ∫₁^∞ 1/x^p dx converge when p=2?`,'Yes',['No']);
      if(k==='numericalIntegration')return numeric(`${tag}Use the trapezoidal rule with one interval on [0,2] for f(x)=x².`,4);
      if(k==='areaBetween')return numeric(`${tag}Find the area between y=x and y=0 from x=0 to x=4.`,8);
      if(k==='diskWasher')return numeric(`${tag}Rotate y=2 about the x-axis from x=0 to x=3. Give the volume coefficient of π.`,12);
      if(k==='shellMethod')return numeric(`${tag}A shell has radius 2 and height 5. Give the volume coefficient of 2π.`,10);
      if(k==='arcLength')return numeric(`${tag}Find the length of the line segment from (0,0) to (3,4).`,5);
      if(k==='sequenceConvergence')return numeric(`${tag}Find lim as n→∞ of (3n+1)/(n+2).`,3);
      if(k==='seriesConvergence')return choiceQ(`${tag}Does the geometric series with ratio −1/3 converge?`,'Yes',['No']);
      if(k==='powerTaylor')return numeric(`${tag}What is the coefficient of x³ in the Maclaurin series for eˣ?`,1/6);
      return null;
    }
    if(section===14){
      if(k==='dotProduct')return numeric(`${tag}Vectors u=(1,2,0) and v=(2,1,0) are given. Find u·v.`,4);
      if(k==='crossProduct')return numeric(`${tag}Find the magnitude of (1,0,0)×(0,3,0).`,3);
      if(k==='partialDerivatives')return numeric(`${tag}For f(x,y)=x²y+3xy², find ∂f/∂x at (2,1).`,7);
      if(k==='higherPartials')return numeric(`${tag}For f(x,y)=x³y², find ∂²f/∂x² at (2,1).`,12);
      if(k==='multiChainRule')return numeric(`${tag}If z=x²y, x=t, and y=t², find dz/dt at t=1.`,4);
      if(k==='directionalDerivatives')return numeric(`${tag}For f(x,y)=3x+4y, find the directional derivative in the unit direction (3/5,4/5).`,5);
      if(k==='gradient')return numeric(`${tag}For f(x,y)=x²+y², find the magnitude of the gradient at (3,4).`,10);
      if(k==='tangentPlanes')return numeric(`${tag}For z=x²+y², find the z-coordinate on the tangent plane at (1,2) when x=1 and y=3.`,9);
      if(k==='optimization')return numeric(`${tag}For f(x)=−x²+6x, find the x-coordinate of its maximum.`,3);
      if(k==='doubleIntegrals')return numeric(`${tag}Evaluate ∬1 dA over 0≤x≤2 and 0≤y≤3.`,6);
      if(k==='tripleIntegrals')return numeric(`${tag}Find the volume of the box with side lengths 2, 3, and 4.`,24);
      if(k==='coordinateChanges')return numeric(`${tag}Convert polar coordinates (r,θ)=(5,π/2) to y-coordinate.`,5);
      if(k==='vectorFieldsIntegrals')return numeric(`${tag}For F=(2x,3y,4z), find the divergence.`,9);
      if(k==='vectorTheorems'){const items=[['A line integral around a plane curve to a double integral over its region','Green’s theorem'],['A line integral around a boundary curve to a surface integral of curl','Stokes’ theorem'],['Flux through a closed surface to a triple integral of divergence','Divergence theorem']];const [clue,ans]=pick(r,items);return choiceQ(`${tag}Which theorem relates ${clue}?`,ans,items.map(v=>v[1]).filter(v=>v!==ans));}
      return null;
    }
    return numeric(`${tag}Calculate ${a}+${b}.`,a+b);
  }

  function makeBase(topic, templateIndex, rng, level) {
    const kind = getKind(topic), section = topic.sectionNumber, tier = templateIndex >= 15 ? 1 : 0, mode = templateIndex % 15;
    const core = () => {
      if(section===1) return numberProblem(topic,kind,mode,rng,tier);
      if(section===2) return fractionProblem(topic,kind,mode,rng,tier);
      if(section===3) return geometryProblem(topic,kind,mode,rng,tier);
      if(section===4) return ratioProblem(topic,kind,mode,rng,tier);
      if(section===5) return preAlgebraProblem(topic,kind,mode,rng,tier);
      if(section===6) return algebraProblem(topic,kind,mode,rng,tier);
      if(section===7) return statsProblem(topic,kind,mode,rng,tier);
      if(section===8) return probabilityProblem(topic,kind,mode,rng,tier);
      if(section===9) return coordinateProblem(topic,kind,mode,rng,tier);
      if(section===10) return trigProblem(topic,kind,mode,rng,tier);
      if(section===11) return precalcProblem(topic,kind,mode,rng,tier);
      if(section===12) return calculus1Problem(topic,kind,mode,rng,tier);
      if(section===13) return calculus2Problem(topic,kind,mode,rng,tier);
      return calculus3Problem(topic,kind,mode,rng,tier);
    };
    let result;
    if(templateIndex>=12){
      result=challengeProblem(topic,kind,templateIndex-12,rng,tier);
      if(!result){ result=core(); result.question=`Challenge version · ${result.question}`; }
    } else result=core();
    return {
      id: `${topic.id}-template-${String(templateIndex+1).padStart(2,'0')}`,
      generator: `${topic.id}-template-${String(templateIndex+1).padStart(2,'0')}`,
      templateName: templateNames[templateIndex],
      question: result.question,
      answer: result.answer,
      category: topic.name,
      topicId: topic.id,
      curriculumTopicId: topic.id,
      topicName: topic.name,
      sectionNumber: topic.sectionNumber,
      sectionName: topic.sectionName || catalog.sections[topic.sectionNumber-1]?.name,
      level: level || 1,
      context: result.context || `Generated with the ${topic.name} algorithm pack.`,
      challenge: templateIndex >= 12,
      templateIndex: templateIndex + 1,
      options: result.options,
      visual: result.visual,
      answerDisplay: result.answerDisplay,
      answerType: result.answerType || (result.options ? 'choice' : 'numeric')
    };
  }

  function findTopic(id){for(const s of catalog.sections||[]) { const t=(s.topics||[]).find(x=>x.id===id); if(t)return {...t,sectionNumber:s.number,sectionName:s.name}; } return null;}
  for(const section of catalog.sections||[]) for(const sourceTopic of section.topics||[]) {
    const topic={...sourceTopic,sectionNumber:section.number,sectionName:section.name};
    const target=Math.max(15,Math.min(30,Number(topic.templateTarget)||15));
    const templates=Array.from({length:target},(_,i)=>({
      id:`${topic.id}-template-${String(i+1).padStart(2,'0')}`,
      name:templateNames[i],
      challenge:i>=12,
      make:(rng,options={})=>makeBase(topic,i,rng,options.level||topic.sectionNumber)
    }));
    packs.set(topic.id,templates);
  }

  function validate(q){
    if(!q||typeof q.question!=='string'||!q.question.trim())return {valid:false,reason:'Missing question text.'};
    if(q.answer===undefined||q.answer===null||q.answer==='')return {valid:false,reason:'Missing answer.'};
    if(Array.isArray(q.options)){const opts=q.options.map(String);if(new Set(opts).size!==opts.length)return {valid:false,reason:'Duplicate answer choices.'};if(!opts.includes(String(q.answer)))return {valid:false,reason:'Correct choice is not included.'};}
    if(typeof q.answer==='number'&&!Number.isFinite(q.answer))return {valid:false,reason:'Non-finite answer.'};
    return {valid:true,reason:''};
  }
  function generateFromTemplate(topicId,templateId,options={}){
    const template=(packs.get(topicId)||[]).find(x=>x.id===templateId);
    if(!template)throw new Error(`Unknown template ${templateId} for ${topicId}`);
    const q=template.make(makeRng(options.seed),options);
    const check=validate(q);if(!check.valid)throw new Error(`${templateId}: ${check.reason}`);
    return q;
  }
  function generate(topicId,options={}){
    const pack=packs.get(topicId)||[];if(!pack.length)throw new Error(`No topic pack for ${topicId}`);
    let deck=decks.get(topicId)||[];
    if(!deck.length)deck=shuffle(Math.random,pack.map(x=>x.id));
    const id=deck.pop();decks.set(topicId,deck);
    const q=generateFromTemplate(topicId,id,options);
    q.templateCycleRemaining=deck.length;
    return q;
  }
  function templatesFor(id){return (packs.get(id)||[]).map(t=>({id:t.id,name:t.name,challenge:t.challenge}));}
  function coverage(){let implementedTopics=0,implementedTemplates=0,plannedTemplates=0;for(const s of catalog.sections||[])for(const t of s.topics||[]){const count=(packs.get(t.id)||[]).length;plannedTemplates+=t.templateTarget||15;if(count)implementedTopics++;implementedTemplates+=count;}return {topicCount:catalog.topicCount||280,implementedTopics,implementedTemplates,plannedTemplates};}
  const api={catalog,generate,generateFromTemplate,templatesFor,validate,coverage,hasPack:id=>(packs.get(id)||[]).length>=15,registerPack(id,list){const t=findTopic(id);if(!t)throw new Error(`Unknown topic ${id}`);if(!Array.isArray(list)||list.length!==t.templateTarget)throw new Error(`Expected ${t.templateTarget} templates`);packs.set(id,list.slice());},templateNames:templateNames.slice()};
  root.MathIbaBAOQuestionEngine=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
