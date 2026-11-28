/* MathIbaBAO visual mathematics engine — lightweight, offline SVG rendering. */
(function (root) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 420, H = 300, PAD = 38;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const fmt = value => {
    const n = Math.abs(value) < 1e-8 ? 0 : value;
    return Number(n.toFixed(2)).toString();
  };
  const svgOpen = (viewBox = `0 0 ${W} ${H}`, label = 'Mathematical diagram') => `<svg xmlns="${NS}" viewBox="${viewBox}" role="img" aria-label="${esc(label)}" focusable="false">`;
  const wrap = (caption, svg, type) => `<div class="visual-math-card" data-visual-type="${esc(type)}">${caption ? `<div class="visual-math-caption">${esc(caption)}</div>` : ''}${svg}</div>`;

  function evaluate(fn, x) {
    const kind = fn.kind || 'polynomial';
    const a = finite(fn.a, 1), b = finite(fn.b, 0), c = finite(fn.c, 0), d = finite(fn.d, 0);
    switch (kind) {
      case 'line': return a * x + b;
      case 'quadratic': return a * x * x + b * x + c;
      case 'cubic': return a * x * x * x + b * x * x + c * x + d;
      case 'polynomial': return (fn.coefficients || [0, 1]).reduce((sum, coefficient, index) => sum + finite(coefficient) * Math.pow(x, index), 0);
      case 'sine': return a * Math.sin(b * x + c) + d;
      case 'cosine': return a * Math.cos(b * x + c) + d;
      case 'absolute': return a * Math.abs(x - b) + c;
      case 'exponential': return a * Math.pow(b || 2, x) + c;
      case 'logarithmic': return x > 0 ? a * Math.log(x) / Math.log(b || Math.E) + c : NaN;
      case 'square-root': return x >= b ? a * Math.sqrt(x - b) + c : NaN;
      case 'reciprocal': return Math.abs(x - b) < 1e-7 ? NaN : a / (x - b) + c;
      default: return NaN;
    }
  }

  function graph(spec = {}) {
    const xMin = finite(spec.xMin, -5), xMax = finite(spec.xMax, 5);
    const yMin = finite(spec.yMin, -5), yMax = finite(spec.yMax, 5);
    if (!(xMax > xMin && yMax > yMin)) throw new Error('Graph bounds must have increasing minimum and maximum values.');
    const width = W, height = H, pad = PAD;
    const plotW = width - 2 * pad, plotH = height - 2 * pad;
    const sx = x => pad + (x - xMin) / (xMax - xMin) * plotW;
    const sy = y => height - pad - (y - yMin) / (yMax - yMin) * plotH;
    const xStep = finite(spec.xStep, (xMax - xMin) <= 12 ? 1 : 2);
    const yStep = finite(spec.yStep, (yMax - yMin) <= 12 ? 1 : 2);
    const parts = [svgOpen(`0 0 ${width} ${height}`, spec.ariaLabel || 'Coordinate graph')];
    parts.push('<rect x="0" y="0" width="420" height="300" rx="12" class="vm-bg"/>');
    for (let x = Math.ceil(xMin / xStep) * xStep, count = 0; x <= xMax + 1e-8 && count < 80; x += xStep, count++) {
      const px = sx(x);
      parts.push(`<line x1="${px}" y1="${pad}" x2="${px}" y2="${height-pad}" class="vm-grid"/>`);
      const xTickY = sy(0) >= pad && sy(0) <= height-pad ? Math.min(height-8, sy(0)+15) : height-pad+17;
      if (Math.abs(x) > 1e-8) parts.push(`<text x="${px}" y="${xTickY}" class="vm-tick" text-anchor="middle">${esc(fmt(x))}</text>`);
    }
    for (let y = Math.ceil(yMin / yStep) * yStep, count = 0; y <= yMax + 1e-8 && count < 80; y += yStep, count++) {
      const py = sy(y);
      parts.push(`<line x1="${pad}" y1="${py}" x2="${width-pad}" y2="${py}" class="vm-grid"/>`);
      if (Math.abs(y) > 1e-8) parts.push(`<text x="${Math.max(10, sx(0)-8)}" y="${py+4}" class="vm-tick" text-anchor="end">${esc(fmt(y))}</text>`);
    }
    if (xMin <= 0 && xMax >= 0) parts.push(`<line x1="${sx(0)}" y1="${pad}" x2="${sx(0)}" y2="${height-pad}" class="vm-axis"/>`);
    if (yMin <= 0 && yMax >= 0) parts.push(`<line x1="${pad}" y1="${sy(0)}" x2="${width-pad}" y2="${sy(0)}" class="vm-axis"/>`);
    parts.push(`<text x="${width-15}" y="${clamp(sy(0)+19, 15, height-6)}" class="vm-axis-label">${esc(spec.xLabel || 'x')}</text><text x="${clamp(sx(0)+9, 8, width-22)}" y="15" class="vm-axis-label">${esc(spec.yLabel || 'y')}</text>`);

    (spec.shadedAreas || []).forEach(area => {
      const fn = area.function || {};
      const from = clamp(finite(area.from, xMin), xMin, xMax), to = clamp(finite(area.to, xMax), xMin, xMax);
      const baseline = finite(area.baseline, 0), samples = 90;
      const top = [];
      for (let i=0;i<=samples;i++) { const x=from+(to-from)*i/samples, y=evaluate(fn,x); if (Number.isFinite(y)) top.push([sx(x), sy(clamp(y,yMin,yMax))]); }
      if (top.length > 1) {
        const d = `M${sx(from)},${sy(baseline)} ` + top.map(([x,y])=>`L${x},${y}`).join(' ') + ` L${sx(to)},${sy(baseline)} Z`;
        parts.push(`<path d="${d}" class="vm-area"/>`);
      }
    });

    (spec.functions || []).forEach((fn, index) => {
      const samples = 220, points = [];
      for (let i=0;i<=samples;i++) {
        const x=xMin+(xMax-xMin)*i/samples, y=evaluate(fn,x);
        if (Number.isFinite(y) && y >= yMin-0.1*(yMax-yMin) && y <= yMax+0.1*(yMax-yMin)) points.push([sx(x),sy(y)]);
        else points.push(null);
      }
      let path = '', drawing = false;
      points.forEach(point => { if (!point) { drawing = false; return; } path += `${drawing?'L':'M'}${point[0].toFixed(2)},${point[1].toFixed(2)} `; drawing = true; });
      parts.push(`<path d="${path}" class="vm-function vm-function-${index%5}"/>`);
      if (fn.label) parts.push(`<text x="${width-pad-5}" y="${pad+16+index*15}" class="vm-legend" text-anchor="end">${esc(fn.label)}</text>`);
    });
    (spec.segments || []).forEach(segment => {
      const [a,b] = segment.points || [];
      if (!a || !b) return;
      parts.push(`<line x1="${sx(a[0])}" y1="${sy(a[1])}" x2="${sx(b[0])}" y2="${sy(b[1])}" class="vm-segment"/>`);
    });
    (spec.points || []).forEach(point => {
      const x = finite(point.x), y = finite(point.y);
      parts.push(`<circle cx="${sx(x)}" cy="${sy(y)}" r="5" class="vm-point"/>`);
      if (point.label) { const placeRight = x <= (xMin+xMax)/2; const labelX = clamp(sx(x) + (placeRight ? 8 : -8), 10, width-10); parts.push(`<text x="${labelX}" y="${clamp(sy(y)-9, 13, height-8)}" class="vm-point-label" text-anchor="${placeRight?'start':'end'}">${esc(point.label)}</text>`); }
    });
    parts.push('</svg>');
    return wrap(spec.caption, parts.join(''), 'graph');
  }

  function geometry(spec = {}) {
    const parts = [svgOpen('0 0 420 280', spec.ariaLabel || 'Geometry diagram'), '<rect width="420" height="280" rx="12" class="vm-bg"/>'];
    (spec.shapes || []).forEach(shape => {
      const type = shape.type || 'polygon';
      if (type === 'polygon' || type === 'polyline') {
        const pts = (shape.points || []).map(p => `${finite(p[0])},${finite(p[1])}`).join(' ');
        parts.push(`<${type} points="${pts}" class="${type === 'polygon' ? 'vm-shape' : 'vm-segment'}"/>`);
      } else if (type === 'rect') {
        parts.push(`<rect x="${finite(shape.x,80)}" y="${finite(shape.y,55)}" width="${finite(shape.width,180)}" height="${finite(shape.height,110)}" rx="${finite(shape.rx,2)}" class="vm-shape"/>`);
      } else if (type === 'circle') {
        parts.push(`<circle cx="${finite(shape.cx,210)}" cy="${finite(shape.cy,140)}" r="${finite(shape.r,70)}" class="vm-shape"/>`);
      } else if (type === 'line') {
        parts.push(`<line x1="${finite(shape.x1)}" y1="${finite(shape.y1)}" x2="${finite(shape.x2)}" y2="${finite(shape.y2)}" class="vm-segment"/>`);
      }
      (shape.labels || []).forEach(label => {
        parts.push(`<text x="${finite(label.x)}" y="${finite(label.y)}" class="vm-label" text-anchor="${esc(label.anchor || 'middle')}">${esc(label.text)}</text>`);
      });
      if (shape.radiusLine) {
        const r = shape.radiusLine;
        parts.push(`<line x1="${finite(r.x1,210)}" y1="${finite(r.y1,140)}" x2="${finite(r.x2,280)}" y2="${finite(r.y2,140)}" class="vm-measure"/>`);
        if (r.label) parts.push(`<text x="${finite(r.labelX,250)}" y="${finite(r.labelY,130)}" class="vm-label">${esc(r.label)}</text>`);
      }
    });
    (spec.angles || []).forEach(angle => {
      const cx=finite(angle.cx), cy=finite(angle.cy), r=finite(angle.r,22), start=finite(angle.startDeg), end=finite(angle.endDeg);
      const point = deg => [cx+r*Math.cos(deg*Math.PI/180), cy-r*Math.sin(deg*Math.PI/180)];
      const a=point(start), b=point(end), sweep=end-start, large=Math.abs(sweep)>180?1:0;
      parts.push(`<path d="M${a[0]},${a[1]} A${r},${r} 0 ${large} 0 ${b[0]},${b[1]}" class="vm-angle"/>`);
      const mid=point((start+end)/2);
      if (angle.label) parts.push(`<text x="${mid[0]}" y="${mid[1]-5}" class="vm-label" text-anchor="middle">${esc(angle.label)}</text>`);
    });
    (spec.dimensions || []).forEach(dim => {
      const [a,b] = dim.points || [];
      if (!a || !b) return;
      parts.push(`<line x1="${finite(a[0])}" y1="${finite(a[1])}" x2="${finite(b[0])}" y2="${finite(b[1])}" class="vm-measure"/>`);
      if (dim.label) parts.push(`<text x="${finite(dim.labelX,(a[0]+b[0])/2)}" y="${finite(dim.labelY,(a[1]+b[1])/2-8)}" class="vm-label">${esc(dim.label)}</text>`);
    });
    parts.push('</svg>');
    return wrap(spec.caption, parts.join(''), 'geometry');
  }

  function numberLine(spec = {}) {
    const min=finite(spec.min,-5), max=finite(spec.max,5), step=finite(spec.step,1), y=90;
    if (!(max>min && step>0)) throw new Error('Number line requires increasing bounds and a positive step.');
    const x=v=>32+(v-min)/(max-min)*356;
    const parts=[svgOpen('0 0 420 140',spec.ariaLabel||'Number line'),'<rect width="420" height="140" rx="12" class="vm-bg"/>',`<line x1="32" y1="${y}" x2="388" y2="${y}" class="vm-axis"/>`];
    for(let v=Math.ceil(min/step)*step,count=0;v<=max+1e-8&&count<100;v+=step,count++){
      parts.push(`<line x1="${x(v)}" y1="${y-8}" x2="${x(v)}" y2="${y+8}" class="vm-axis"/><text x="${x(v)}" y="${y+28}" class="vm-tick" text-anchor="middle">${esc(fmt(v))}</text>`);
    }
    (spec.intervals||[]).forEach(interval=>{
      const a=x(finite(interval.from,min)),b=x(finite(interval.to,max));
      parts.push(`<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" class="vm-interval"/>`);
      if (interval.leftRay) parts.push(`<path d="M${a+10},${y-6} L${a},${y} L${a+10},${y+6}" class="vm-ray-arrow"/>`);
      else parts.push(`<circle cx="${a}" cy="${y}" r="5" class="${interval.openStart?'vm-open-point':'vm-point'}"/>`);
      if (interval.rightRay) parts.push(`<path d="M${b-10},${y-6} L${b},${y} L${b-10},${y+6}" class="vm-ray-arrow"/>`);
      else parts.push(`<circle cx="${b}" cy="${y}" r="5" class="${interval.openEnd?'vm-open-point':'vm-point'}"/>`);
    });
    (spec.points||[]).forEach(point=>parts.push(`<circle cx="${x(finite(point.value))}" cy="${y}" r="6" class="vm-point"/><text x="${x(finite(point.value))}" y="${y-14}" class="vm-point-label" text-anchor="middle">${esc(point.label||fmt(finite(point.value)))}</text>`));
    parts.push('</svg>');
    return wrap(spec.caption,parts.join(''),'number-line');
  }

  function barChart(spec = {}) {
    const values=spec.values||[], labels=spec.labels||values.map((_,i)=>String(i+1));
    const max=Math.max(1,...values.map(v=>finite(v))), base=228, top=38, plotH=base-top;
    const barW=Math.min(40,250/Math.max(1,values.length)-8), gap=(340-values.length*barW)/Math.max(1,values.length);
    const parts=[svgOpen('0 0 420 270',spec.ariaLabel||'Bar chart'),'<rect width="420" height="270" rx="12" class="vm-bg"/>',`<line x1="42" y1="${base}" x2="390" y2="${base}" class="vm-axis"/>`];
    values.forEach((value,i)=>{
      const x=48+gap/2+i*(barW+gap),h=finite(value)/max*plotH;
      parts.push(`<rect x="${x}" y="${base-h}" width="${barW}" height="${h}" rx="4" class="vm-bar"/><text x="${x+barW/2}" y="${base-h-8}" class="vm-tick" text-anchor="middle">${esc(value)}</text><text x="${x+barW/2}" y="${base+20}" class="vm-tick" text-anchor="middle">${esc(labels[i]??i+1)}</text>`);
    });
    parts.push('</svg>');
    return wrap(spec.caption,parts.join(''),'bar-chart');
  }

  function scatter(spec = {}) {
    return graph({ ...spec, points: spec.points || [], caption: spec.caption || 'Scatter plot' }).replace('data-visual-type="graph"', 'data-visual-type="scatter"');
  }



  function histogram(spec = {}) {
    const frequencies=spec.frequencies||[], labels=spec.labels||frequencies.map((_,i)=>String(i+1));
    const max=Math.max(1,...frequencies.map(v=>finite(v))), x0=48, x1=390, base=230, top=38, slot=(x1-x0)/Math.max(1,frequencies.length), plotH=base-top;
    const parts=[svgOpen('0 0 420 270',spec.ariaLabel||'Histogram'),'<rect width="420" height="270" rx="12" class="vm-bg"/>',`<line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" class="vm-axis"/>`];
    frequencies.forEach((frequency,index)=>{
      const h=finite(frequency)/max*plotH, x=x0+index*slot+1.2, width=Math.max(1,slot-2.4);
      parts.push(`<rect x="${x}" y="${base-h}" width="${width}" height="${h}" class="vm-hist-bar"/><text x="${x+width/2}" y="${base-h-7}" class="vm-tick" text-anchor="middle">${esc(frequency)}</text><text x="${x+width/2}" y="${base+20}" class="vm-tick" text-anchor="middle">${esc(labels[index]??index+1)}</text>`);
    });
    parts.push('</svg>');
    return wrap(spec.caption||'Histogram · adjacent bars represent continuous class intervals',parts.join(''),'histogram');
  }

  function boxPlot(spec = {}) {
    const five = spec.fiveNumberSummary || {};
    const min = finite(five.min, 0), q1 = finite(five.q1, 2), median = finite(five.median, 4), q3 = finite(five.q3, 6), max = finite(five.max, 8);
    if (!(min <= q1 && q1 <= median && median <= q3 && q3 <= max)) throw new Error('Box plot values must be in increasing order.');
    const low = finite(spec.min, min), high = finite(spec.max, max);
    const x = value => 42 + (value-low)/(high-low)*336, y = 128;
    const parts=[svgOpen('0 0 420 210',spec.ariaLabel||'Box-and-whisker plot'),'<rect width="420" height="210" rx="12" class="vm-bg"/>',`<line x1="${x(min)}" y1="${y}" x2="${x(max)}" y2="${y}" class="vm-whisker"/><line x1="${x(min)}" y1="${y-15}" x2="${x(min)}" y2="${y+15}" class="vm-whisker"/><line x1="${x(max)}" y1="${y-15}" x2="${x(max)}" y2="${y+15}" class="vm-whisker"/><rect x="${x(q1)}" y="${y-35}" width="${Math.max(1,x(q3)-x(q1))}" height="70" rx="4" class="vm-boxplot-box"/><line x1="${x(median)}" y1="${y-35}" x2="${x(median)}" y2="${y+35}" class="vm-boxplot-median"/>`];
    const values=[['min',min],['Q1',q1],['Median',median],['Q3',q3],['max',max]];
    values.forEach(([label,value])=>parts.push(`<text x="${x(value)}" y="${y+62}" class="vm-tick" text-anchor="middle">${esc(label)} · ${esc(fmt(value))}</text>`));
    parts.push('</svg>');
    return wrap(spec.caption||'Box-and-whisker plot · five-number summary',parts.join(''),'box-plot');
  }

  function unitCircle(spec = {}) {
    const angle=finite(spec.angleDeg,45), rad=angle*Math.PI/180, cx=210,cy=145,r=100,px=cx+r*Math.cos(rad),py=cy-r*Math.sin(rad),mid=rad/2,angleX=cx+46*Math.cos(mid),angleY=cy-46*Math.sin(mid);
    const parts=[svgOpen('0 0 420 290',spec.ariaLabel||'Unit circle'),'<rect width="420" height="290" rx="12" class="vm-bg"/>',`<line x1="60" y1="${cy}" x2="360" y2="${cy}" class="vm-axis"/><line x1="${cx}" y1="25" x2="${cx}" y2="265" class="vm-axis"/><circle cx="${cx}" cy="${cy}" r="${r}" class="vm-circle"/><line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" class="vm-radius"/><path d="M${cx+30},${cy} A30,30 0 0 0 ${cx+30*Math.cos(rad)},${cy-30*Math.sin(rad)}" class="vm-angle"/><circle cx="${px}" cy="${py}" r="6" class="vm-point"/><text x="${px+10}" y="${py-10}" class="vm-point-label">(${fmt(Math.cos(rad))}, ${fmt(Math.sin(rad))})</text><text x="${cx+12}" y="${cy-12}" class="vm-tick">0</text><text x="365" y="${cy+18}" class="vm-axis-label">x</text><text x="${cx+10}" y="22" class="vm-axis-label">y</text><text x="${angleX}" y="${angleY}" class="vm-label" text-anchor="middle">${esc(angle)}°</text>`,'</svg>'];
    return wrap(spec.caption || 'Unit circle · degree measure',parts.join(''),'unit-circle');
  }

  function solid(spec = {}) {
    const kind=spec.kind||'cuboid';
    let drawing='';
    if(kind==='cube'||kind==='cuboid') drawing='<polygon points="95,105 205,55 315,105 205,155" class="vm-solid-top"/><polygon points="95,105 205,155 205,250 95,200" class="vm-shape"/><polygon points="205,155 315,105 315,200 205,250" class="vm-solid-side"/><line x1="205" y1="55" x2="205" y2="155" class="vm-hidden-edge"/>';
    else if(kind==='cylinder') drawing='<ellipse cx="210" cy="72" rx="92" ry="28" class="vm-solid-top"/><path d="M118 72 V211 A92 28 0 0 0 302 211 V72" class="vm-shape"/><path d="M118 211 A92 28 0 0 0 302 211" class="vm-hidden-edge"/>';
    else if(kind==='cone') drawing='<path d="M210 42 L112 220 A98 28 0 0 0 308 220 Z" class="vm-shape"/><ellipse cx="210" cy="220" rx="98" ry="28" class="vm-hidden-edge"/>';
    else drawing='<circle cx="210" cy="145" r="95" class="vm-shape"/><path d="M115 145 C145 90 275 90 305 145 C275 200 145 200 115 145" class="vm-hidden-edge"/>';
    const parts=[svgOpen('0 0 420 290',spec.ariaLabel||`${kind} three-dimensional solid`),'<rect width="420" height="290" rx="12" class="vm-bg"/>',drawing];
    (spec.labels||[]).forEach(label=>parts.push(`<text x="${finite(label.x)}" y="${finite(label.y)}" class="vm-label" text-anchor="${esc(label.anchor||'middle')}">${esc(label.text)}</text>`));
    parts.push('</svg>');
    return wrap(spec.caption,parts.join(''),'solid');
  }


  function surface3d(spec = {}) {
    const kind=spec.kind||'paraboloid', min=finite(spec.min,-2.5), max=finite(spec.max,2.5), a=finite(spec.a,1), b=finite(spec.b,0), c=finite(spec.c,1), d=finite(spec.d,0);
    const zValue=(x,y)=>{
      if(kind==='saddle') return a*(x*x-y*y)+d;
      if(kind==='plane') return a*x+b*y+d;
      if(kind==='cross-term') return a*x*x+b*x*y+c*y*y+d;
      return a*(x*x+y*y)+d;
    };
    let maxAbs=1;
    for(let i=0;i<=20;i++) for(let j=0;j<=20;j++) { const x=min+(max-min)*i/20, y=min+(max-min)*j/20; maxAbs=Math.max(maxAbs,Math.abs(zValue(x,y))); }
    const zScale=82/maxAbs;
    const project=(x,y,z)=>[210+(x-y)*44,160+(x+y)*22-z*zScale];
    const parts=[svgOpen('0 0 420 310',spec.ariaLabel||'Three-dimensional mathematical surface'),'<rect width="420" height="310" rx="12" class="vm-bg"/>'];
    const steps=12;
    for(let i=0;i<=steps;i++){
      const fixed=min+(max-min)*i/steps, alongX=[], alongY=[];
      for(let j=0;j<=steps;j++){
        const variable=min+(max-min)*j/steps;
        alongX.push(project(fixed,variable,zValue(fixed,variable)));
        alongY.push(project(variable,fixed,zValue(variable,fixed)));
      }
      const pointsX=alongX.map(point=>point.map(fmt).join(',')).join(' '), pointsY=alongY.map(point=>point.map(fmt).join(',')).join(' ');
      parts.push(`<polyline points="${pointsX}" class="vm-surface-line"/><polyline points="${pointsY}" class="vm-surface-line vm-surface-line-alt"/>`);
    }
    const origin=project(0,0,0), xAxis=project(max,0,0), yAxis=project(0,max,0), zAxis=project(0,0,maxAbs*.8);
    parts.push(`<line x1="${origin[0]}" y1="${origin[1]}" x2="${xAxis[0]}" y2="${xAxis[1]}" class="vm-axis3d"/><line x1="${origin[0]}" y1="${origin[1]}" x2="${yAxis[0]}" y2="${yAxis[1]}" class="vm-axis3d"/><line x1="${origin[0]}" y1="${origin[1]}" x2="${zAxis[0]}" y2="${zAxis[1]}" class="vm-axis3d"/><text x="${xAxis[0]+7}" y="${xAxis[1]+4}" class="vm-axis-label">x</text><text x="${yAxis[0]-12}" y="${yAxis[1]+4}" class="vm-axis-label">y</text><text x="${zAxis[0]+8}" y="${zAxis[1]}" class="vm-axis-label">z</text>`);
    parts.push('</svg>');
    return wrap(spec.caption||'3D surface · wireframe view',parts.join(''),'surface-3d');
  }

  function render(spec) {
    if (!spec || typeof spec !== 'object') return '';
    switch(spec.type) {
      case 'graph': return graph(spec);
      case 'geometry': return geometry(spec);
      case 'number-line': return numberLine(spec);
      case 'bar-chart': return barChart(spec);
      case 'histogram': return histogram(spec);
      case 'scatter': return scatter(spec);
      case 'box-plot': return boxPlot(spec);
      case 'unit-circle': return unitCircle(spec);
      case 'solid': return solid(spec);
      case 'surface-3d': return surface3d(spec);
      default: return '';
    }
  }

  function projectGraphPoint(x, y, bounds = {}) {
    const xMin=finite(bounds.xMin,-5), xMax=finite(bounds.xMax,5), yMin=finite(bounds.yMin,-5), yMax=finite(bounds.yMax,5);
    return { x:PAD+(x-xMin)/(xMax-xMin)*(W-2*PAD), y:H-PAD-(y-yMin)/(yMax-yMin)*(H-2*PAD) };
  }

  function graphToPoint(svg, clientX, clientY) {
    const point=svg.createSVGPoint(); point.x=clientX; point.y=clientY;
    const matrix=svg.getScreenCTM();
    if (!matrix) throw new Error('The graph is not currently measurable.');
    const local=point.matrixTransform(matrix.inverse());
    const minX=finite(svg.dataset.xmin,-5), maxX=finite(svg.dataset.xmax,5), minY=finite(svg.dataset.ymin,-5), maxY=finite(svg.dataset.ymax,5);
    return { x:minX+(local.x-PAD)/(W-2*PAD)*(maxX-minX), y:minY+((H-PAD)-local.y)/(H-2*PAD)*(maxY-minY), svgX:local.x, svgY:local.y };
  }

  // Check a user's two plotted points against y = mx + b. Returns diagnostics
  // as well as the boolean result so the UI and automated tests share one rule.
  function checkLine(points, target, tolerance = 1e-8) {
    if (!Array.isArray(points) || points.length !== 2 || !target) {
      return { valid: false, correct: false, reason: 'two-points-required' };
    }
    const [p1, p2] = points;
    if (![p1?.x, p1?.y, p2?.x, p2?.y, target.m, target.b].every(Number.isFinite)) {
      return { valid: false, correct: false, reason: 'non-finite-coordinate' };
    }
    const dx = p2.x - p1.x;
    if (Math.abs(dx) <= tolerance) {
      return { valid: false, correct: false, reason: 'vertical-line' };
    }
    const slope = (p2.y - p1.y) / dx;
    const intercept = p1.y - slope * p1.x;
    return {
      valid: true,
      correct: Math.abs(slope - target.m) <= tolerance && Math.abs(intercept - target.b) <= tolerance,
      slope,
      intercept
    };
  }

  root.MathIbaBAOVisuals = { render, graph, geometry, numberLine, barChart, histogram, scatter, boxPlot, unitCircle, solid, surface3d, evaluate, graphToPoint, projectGraphPoint, checkLine, dimensions:{width:W,height:H,pad:PAD} };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.MathIbaBAOVisuals;
})(typeof globalThis !== 'undefined' ? globalThis : window);
