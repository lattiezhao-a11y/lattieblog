/**
 * Regenerates the co-located figure for the "Information Geometry of Softmax Attention" essay:
 *   node scripts/render-simplex-figure.mjs
 *
 * Traces tempered-softmax paths on the 2-simplex and renders them with @resvg/resvg-js.
 * Every τ label is laid out with a leader line and checked for clearance against the
 * triangle edges, so labels never touch or overlap the simplex boundary.
 */
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const OUT = path.resolve('src/content/essays/geometry-of-attention/softmax-simplex-paths.png');
const W = 960;
const H = 600;
const FONT_SIZE = 18;
const CHAR_W = 0.62 * FONT_SIZE; // conservative DejaVu Serif advance
const CLEARANCE = 14; // minimum px between any τ label box and a triangle edge

const C = {
  paper: '#faf8f3',
  fill: '#f3efe6',
  ink: '#1e1b18',
  soft: '#4e473f',
  muted: '#7b7267',
  crimson: '#9e2a2b',
};

const V = { e1: [480, 70], e2: [150, 540], e3: [810, 540] };
const EDGES = [
  [V.e1, V.e2],
  [V.e2, V.e3],
  [V.e3, V.e1],
];

function softmax(scores, tau) {
  const max = Math.max(...scores);
  const ex = scores.map((s) => Math.exp((s - max) / tau));
  const z = ex.reduce((a, b) => a + b, 0);
  return ex.map((e) => e / z);
}

const toXY = ([p1, p2, p3]) => [
  p1 * V.e1[0] + p2 * V.e2[0] + p3 * V.e3[0],
  p1 * V.e1[1] + p2 * V.e2[1] + p3 * V.e3[1],
];

function pathPoints(scores) {
  const pts = [];
  // τ sweeps log-uniformly from 12 down to 0.12.
  for (let i = 0; i <= 160; i++) {
    const tau = 12 * Math.pow(0.01, i / 160);
    pts.push(toXY(softmax(scores, tau)));
  }
  return pts;
}

function segDist([px, py], [[ax, ay], [bx, by]]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function segmentsIntersect([a, b], [c, d]) {
  const cross = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

function pointInTriangle([x, y]) {
  const [[x1, y1], [x2, y2], [x3, y3]] = [V.e1, V.e2, V.e3];
  const d = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
  const a = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / d;
  const b = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / d;
  return a > 0 && b > 0 && 1 - a - b > 0;
}

/** Throws if a label box comes within CLEARANCE px of, or crosses, any triangle edge. */
function assertClear(text, box) {
  const corners = [
    [box.x0, box.y0],
    [box.x1, box.y0],
    [box.x1, box.y1],
    [box.x0, box.y1],
  ];
  const sides = corners.map((c, i) => [c, corners[(i + 1) % 4]]);
  for (const edge of EDGES) {
    if (sides.some((side) => segmentsIntersect(side, edge))) {
      throw new Error(`Label "${text}" crosses a simplex edge`);
    }
    // Edge-to-box distance: check box corners against the edge and edge endpoints against the box.
    const gap = Math.min(
      ...corners.map((c) => segDist(c, edge)),
      ...edge.map(([x, y]) => {
        const dx = Math.max(box.x0 - x, 0, x - box.x1);
        const dy = Math.max(box.y0 - y, 0, y - box.y1);
        return Math.hypot(dx, dy);
      }),
    );
    if (gap < CLEARANCE) {
      throw new Error(`Label "${text}" is only ${gap.toFixed(1)}px from a simplex edge`);
    }
  }
  if (pointInTriangle(corners[0])) throw new Error(`Label "${text}" sits inside the simplex`);
}

const LABELED_TAUS = [2, 1, 0.5, 0.25];

const LABEL_GAP = 26; // horizontal offset from the nearest triangle edge to the label box
const ROW_SPACING = 30;

/** x of the left (e₁–e₂) or right (e₁–e₃) triangle edge at height y. */
function edgeX(side, y) {
  const [ex, ey] = side === 'left' ? V.e2 : V.e3;
  const t = (y - V.e1[1]) / (ey - V.e1[1]);
  return V.e1[0] + Math.min(1, Math.max(0, t)) * (ex - V.e1[0]);
}

/**
 * Lays out a path's τ labels outside the triangle on the given side, each offset from the
 * nearest edge by LABEL_GAP and joined to its marker by a thin leader line. Rows follow the
 * markers' heights but keep ROW_SPACING apart so labels never collide with each other.
 */
function labelLayout(scores, side) {
  const markers = LABELED_TAUS.map((tau) => ({ tau, xy: toXY(softmax(scores, tau)) }));
  const rows = [];
  // Place from the bottom marker upward so the spacing pushes labels away from the base.
  const order = [...markers.keys()].sort((a, b) => markers[b].xy[1] - markers[a].xy[1]);
  let prev = Infinity;
  for (const i of order) {
    const y = Math.min(markers[i].xy[1] + 6, prev - ROW_SPACING);
    rows[i] = y;
    prev = y;
  }

  return markers.map(({ tau, xy: [px, py] }, i) => {
    const text = `τ=${tau}`;
    const width = text.length * CHAR_W;
    const ly = rows[i];
    const top = ly - FONT_SIZE * 0.8;
    const bottom = ly + FONT_SIZE * 0.3;
    const x0 =
      side === 'left'
        ? Math.min(edgeX('left', top), edgeX('left', bottom)) - LABEL_GAP - width
        : Math.max(edgeX('right', top), edgeX('right', bottom)) + LABEL_GAP;
    const box = { x0: x0 - 3, x1: x0 + width + 3, y0: top, y1: bottom };
    assertClear(text, box);
    if (box.x0 < 8 || box.x1 > W - 8) throw new Error(`Label "${text}" leaves the canvas`);
    const anchorX = side === 'left' ? box.x1 + 2 : box.x0 - 2;
    return { tau, px, py, text, x: x0, y: ly, anchor: [anchorX, ly - FONT_SIZE * 0.3] };
  });
}

const RED = [1.15, 0.4, 0];
const GRAY = [0.25, 0, 0.95];

const redLabels = labelLayout(RED, 'left');
const grayLabels = labelLayout(GRAY, 'right');

const polyline = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const uniform = toXY([1 / 3, 1 / 3, 1 / 3]);

function renderLabels(labels, color) {
  return labels
    .map(
      (l) => `
  <line x1="${l.px.toFixed(1)}" y1="${l.py.toFixed(1)}" x2="${l.anchor[0].toFixed(1)}" y2="${l.anchor[1].toFixed(1)}" stroke="${C.muted}" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.8"/>
  <circle cx="${l.px.toFixed(1)}" cy="${l.py.toFixed(1)}" r="5.5" fill="${color}"/>
  <text x="${l.x.toFixed(1)}" y="${l.y}" fill="${C.soft}">${l.text}</text>`,
    )
    .join('');
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <polygon points="${polyline([V.e1, V.e2, V.e3])}" fill="${C.fill}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
  <g font-family="DejaVu Serif, serif" font-size="${FONT_SIZE}">
    <polyline points="${polyline(pathPoints(RED))}" fill="none" stroke="${C.crimson}" stroke-width="3.5" stroke-linecap="round"/>
    <polyline points="${polyline(pathPoints(GRAY))}" fill="none" stroke="${C.muted}" stroke-width="3.5" stroke-linecap="round"/>
    ${renderLabels(redLabels, C.crimson)}
    ${renderLabels(grayLabels, C.muted)}
    <circle cx="${uniform[0].toFixed(1)}" cy="${uniform[1].toFixed(1)}" r="7" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.2"/>
    <text x="${(uniform[0] - 16).toFixed(1)}" y="${(uniform[1] + 6).toFixed(1)}" fill="${C.ink}" text-anchor="end">uniform u (τ → ∞)</text>
    <text x="${V.e1[0]}" y="${V.e1[1] - 20}" text-anchor="middle" font-size="22" fill="${C.ink}">e₁</text>
    <text x="${V.e2[0] - 6}" y="${V.e2[1] + 34}" text-anchor="middle" font-size="22" fill="${C.ink}">e₂</text>
    <text x="${V.e3[0] + 6}" y="${V.e3[1] + 34}" text-anchor="middle" font-size="22" fill="${C.ink}">e₃</text>
  </g>
</svg>`;

const png = new Resvg(svg, {
  fitTo: { mode: 'width', value: W },
  font: { loadSystemFonts: true, defaultFontFamily: 'DejaVu Serif' },
}).render();
fs.writeFileSync(OUT, png.asPng());
console.log(`Wrote ${path.relative(process.cwd(), OUT)} (${png.width}x${png.height})`);
