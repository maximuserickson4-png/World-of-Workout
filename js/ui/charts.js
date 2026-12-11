// Shared single-series line chart (SVG). Tap/click a point → #chart-readout (handled in main.js).
// points: [{ date, value, label }] oldest → newest

const W = 360;
const H = 190;
const PAD = { top: 14, right: 14, bottom: 26, left: 40 };

function niceStep(range) {
  const raw = range / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, raw))));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

export function renderLineChart(points, { unit = '', empty = 'No data yet.', ariaLabel = 'Chart', readoutId = 'chart-readout', minSpan = 20 } = {}) {
  if (!points.length) return `<div class="text-sm text-dim">${empty}</div>`;
  const vals = points.map((p) => p.value);
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  if (hi - lo < minSpan) { lo -= minSpan / 2; hi += minSpan / 2; }
  const step = niceStep(hi - lo);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;

  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const x = (i) => PAD.left + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v) => PAD.top + ih - ((v - lo) / (hi - lo)) * ih;
  const fmtDate = (p) => new Date(p.date || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' });

  const grid = [];
  for (let v = lo; v <= hi + 0.001; v += step) {
    grid.push(`<line x1="${PAD.left}" x2="${W - PAD.right}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(255,255,255,0.07)" stroke-width="1" />
      <text x="${PAD.left - 6}" y="${y(v) + 3.5}" text-anchor="end" font-size="10" fill="var(--text-dim)">${Math.round(v * 10) / 10}</text>`);
  }
  const first = points[0];
  const last = points[points.length - 1];
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const marks = points.map((p, i) => `
    <g data-chart-pt="${fmtDate(p)}: ${String(p.label || `${p.value} ${unit}`).replace(/"/g, '')}" data-readout="${readoutId}" class="chart-pt" style="cursor:pointer">
      <circle cx="${x(i)}" cy="${y(p.value)}" r="13" fill="transparent" />
      <circle class="chart-dot" cx="${x(i)}" cy="${y(p.value)}" r="4" fill="var(--gold-bright)" stroke="var(--bg-panel)" stroke-width="2" />
    </g>`).join('');
  const change = Math.round((last.value - first.value) * 10) / 10;

  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${ariaLabel}: ${first.value} to ${last.value} ${unit}" style="display:block;max-width:560px">
      ${grid.join('')}
      <text x="${PAD.left}" y="${H - 6}" font-size="10" fill="var(--text-dim)">${fmtDate(first)}</text>
      ${points.length > 1 ? `<text x="${W - PAD.right}" y="${H - 6}" text-anchor="end" font-size="10" fill="var(--text-dim)">${fmtDate(last)}</text>` : ''}
      <path d="${path}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${marks}
      <text x="${x(points.length - 1) - 9}" y="${Math.max(10, y(last.value) - 9)}" text-anchor="end" font-size="11" font-weight="700" fill="var(--text-main)">${last.value}</text>
    </svg>
    <div id="${readoutId}" class="text-xs text-muted mt-1" aria-live="polite">Tap a point for details.</div>
    <div class="text-xs text-dim mt-1">${points.length} entr${points.length > 1 ? 'ies' : 'y'} · Change: <strong class="${change >= 0 ? 'text-emerald' : 'text-crimson'}">${change >= 0 ? '▲ +' : '▼ '}${change} ${unit}</strong></div>
  `;
}
