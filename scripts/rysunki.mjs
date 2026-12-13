/**
 * Generator ilustracji (public/rysunki/*.svg) w stylu szkicownika:
 * niebieski/pomarańczowy ołówek pod spodem, na wierzchu nierówny cienkopis i kreskowanie w cieniach.
 * Uruchom: pnpm rysunki. Do zwykłej pracy ze stroną NIE jest potrzebny.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/rysunki/", import.meta.url);
mkdirSync(OUT, { recursive: true });
const INK = "#1d1916", BLUE = "#5aa9d8", ORANGE = "#e88a3c", PAPER = "#fffdf9", RED = "#d9442f";

function drawing(name, w, h, seed, paint, { x0 = 0, y0 = 0, stretch = false } = {}) {
  let a = seed;
  const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const j = (n) => (rnd() - 0.5) * 2 * n;
  const out = [];
  const n1 = (v) => String(Math.round(v * 10) / 10);
  const P = (pts, z) => "M" + pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L") + (z ? "Z" : "");

  // krzywa Catmulla-Roma przez punkty (albo proste odcinki)
  function sample(pts, { closed = false, sharp = false } = {}) {
    const res = [], n = pts.length, seg = closed ? n : n - 1;
    const at = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < seg; i++) {
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const steps = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 7));
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        res.push([0, 1].map((d) => sharp ? p1[d] + (p2[d] - p1[d]) * t
          : 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t ** 3)));
      }
    }
    res.push(closed ? res[0] : pts[n - 1]);
    return res;
  }

  // kreska cienkopisem: zmienna grubość, lekkie drżenie ręki, zwężone końce
  function ink(pts, width = 3.4, o = {}) {
    const s = sample(pts, o), L = [], R = [], ph = rnd() * 9, m = s.length - 1;
    s.forEach((p, i) => {
      const q = s[Math.min(m, i + 1)], r = s[Math.max(0, i - 1)];
      let dx = q[0] - r[0], dy = q[1] - r[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const end = o.closed ? 1 : Math.min(1, 0.45 + Math.min(i, m - i) / 4);
      const hw = (width / 2) * end * (1 + 0.28 * Math.sin(i * 0.31 + ph) + j(0.1));
      const x = p[0] + 0.7 * Math.sin(i * 0.53 + ph), y = p[1] + 0.7 * Math.cos(i * 0.47 + ph);
      L.push([x - dy * hw, y + dx * hw]); R.push([x + dy * hw, y - dx * hw]);
    });
    out.push(`<path fill="${o.color || INK}" d="${P([...L, ...R.reverse()], 1)}"/>`);
  }
  // szkic ołówkiem pod spodem: dwa rozjechane przejścia
  function pencil(pts, o = {}) {
    for (let k = 0; k < 2; k++) {
      const dx = j(3.5), dy = j(3.5);
      const s = sample(pts.map((p) => [p[0] + dx + j(2), p[1] + dy + j(2)]), o);
      out.push(`<path fill="none" stroke="${o.pencil || BLUE}" stroke-opacity=".5" stroke-width="${n1(3.5 + rnd() * 3)}" stroke-linecap="round" d="${P(s.filter((_, i) => i % 2 === 0 || i === s.length - 1))}"/>`);
    }
  }
  const fill = (pts, color = PAPER, o = {}) => out.push(`<path fill="${color}" d="${P(sample(pts, { closed: true, ...o }), 1)}"/>`);

  // kreskowanie wielokąta liniami pod kątem
  function hatch(pts, { angle = 60, gap = 6, w = 1.7, color = INK, cross = false, sharp = false, opacity = 1 } = {}) {
    const poly = sample(pts, { closed: true, sharp }), t = angle * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    const r = poly.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
    const ys = r.map((p) => p[1]); let d = "";
    for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap * (0.8 + rnd() * 0.4)) {
      const xs = [];
      for (let i = 0; i < r.length - 1; i++) { const [A, B] = [r[i], r[i + 1]]; if ((A[1] > y) !== (B[1] > y)) xs.push(A[0] + (y - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x1 = xs[i] + j(2), x2 = xs[i + 1] + j(2), y2 = y + j(1.2);
        if (x2 - x1 < 2) continue;
        d += P([[x1 * c - y * s, x1 * s + y * c], [x2 * c - y2 * s, x2 * s + y2 * c]]);
      }
    }
    out.push(`<path fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${opacity < 1 ? ` stroke-opacity="${opacity}"` : ""} d="${d}"/>`);
    if (cross) hatch(pts, { angle: angle + 72, gap: gap * 1.15, w, color, sharp, opacity });
  }
  // kształt = szkic + papier + kontur
  function shape(pts, { width = 3.6, sharp = false, color = PAPER, pencil: pc = BLUE, sketch = true } = {}) {
    if (sketch) pencil(pts, { closed: true, sharp, pencil: pc });
    fill(pts, color, { sharp }); ink(pts, width, { closed: true, sharp });
  }
  const shade = (pts, color = BLUE, o = {}) => hatch(pts, { angle: 25, gap: 5, w: 4.5, color, opacity: 0.4, ...o });
  const oval = (x, y, rx, ry = rx, n = 10, rot = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, a = Math.cos(t) * rx, b = Math.sin(t) * ry; return [x + a * Math.cos(rot) - b * Math.sin(rot), y + a * Math.sin(rot) + b * Math.cos(rot)]; });
  const at = (x, y, k, pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);

  paint({ ink, pencil, fill, hatch, shape, shade, oval, at, rnd, j });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${w} ${h}" width="${w}" height="${h}"${stretch ? ' preserveAspectRatio="none"' : ""}>${out.join("")}</svg>\n`;
  writeFileSync(new URL(name + ".svg", OUT), svg);
  console.log(name.padEnd(12), (svg.length / 1024).toFixed(0) + " KB");
}

const sharp = true;
const LETTER = {
  F: [[0, 0], [30, 0], [29, 13], [14, 13], [14, 22], [26, 22], [25, 34], [14, 34], [13, 56], [0, 56]],
  T: [[0, 0], [38, 0], [38, 13], [26, 13], [25, 56], [12, 56], [12, 13], [0, 13]],
  3: [[2, 4], [34, 0], [38, 14], [28, 26], [39, 40], [32, 58], [2, 60], [1, 47], [22, 45], [24, 35], [10, 33], [10, 22], [22, 20], [22, 13], [3, 16]],
};
function balloon(d, x, y, r, pc, tail) {
  const b = [[x, y - r * 1.15], [x + r * 0.8, y - r * 0.75], [x + r, y], [x + r * 0.55, y + r * 0.85], [x, y + r * 1.25], [x - r * 0.55, y + r * 0.85], [x - r, y], [x - r * 0.8, y - r * 0.75]];
  d.ink([[x, y + r * 1.35], ...tail], 2);
  d.shape(b, { pencil: pc });
  d.shade([[x + r * 0.3, y - r * 0.9], [x + r * 0.9, y - r * 0.3], [x + r * 0.85, y + r * 0.35], [x + r * 0.1, y + r * 1.1], [x + r * 0.35, y + r * 0.2]], pc);
  d.hatch([[x + r * 0.72, y - r * 0.55], [x + r * 0.97, y], [x + r * 0.5, y + r * 0.85], [x + r * 0.1, y + r * 1.15], [x + r * 0.55, y + r * 0.35]], { angle: 40, gap: 5 });
  d.ink([[x - r * 0.6, y - r * 0.1], [x - r * 0.5, y - r * 0.55], [x - r * 0.2, y - r * 0.8]], 2.6);
  d.shape([[x, y + r * 1.2], [x + 8, y + r * 1.2 + 11], [x - 7, y + r * 1.2 + 12]], { sharp, width: 2.6, sketch: false });
}
// wielki okrągły but + nogawka
function leg(d, x, top, floor, k, dir, pc) {
  const pants = [[x - 17 * k, top], [x + 19 * k, top], [x + 17 * k, floor - 44 * k], [x - 16 * k, floor - 42 * k]];
  d.shape(pants, { sharp, pencil: pc });
  d.hatch([[x + 6 * k, top], [x + 19 * k, top], [x + 17 * k, floor - 44 * k], [x + 9 * k, floor - 44 * k]], { sharp, angle: 35, gap: 5, cross: true });
  const f = (a, b) => [x + a * dir * k, floor + b * k];
  d.shape([f(-19, -52), f(19, -54), f(20, -36), f(44, -38), f(62, -20), f(58, 0), f(30, 6), f(-16, 4), f(-21, -22)], { pencil: pc });
  d.ink([f(-18, -42), f(2, -39), f(19, -43)], 2.6);
  d.ink([f(20, -35), f(16, -18), f(24, -2)], 2.6);
  d.hatch([f(34, -8), f(60, -18), f(57, 0), f(30, 5), f(-14, 3), f(-12, -4)], { angle: 50, gap: 4.5, cross: true });
}

/* ---------- fotobudka ---------- */
drawing("budka", 600, 810, 7, (d) => {
  balloon(d, 62, -66, 46, ORANGE, [[74, 70], [82, 174]]);
  balloon(d, -16, 6, 38, BLUE, [[10, 110], [80, 176]]);
  balloon(d, 132, -22, 32, BLUE, [[112, 60], [84, 174]]);
  const front = [[70, 176], [392, 168], [396, 628], [66, 632]];
  const side = [[392, 168], [462, 196], [464, 596], [396, 628]];
  d.shape(side, { sharp }); d.shade(side, BLUE, { sharp }); d.hatch(side, { sharp, angle: 58, gap: 8, cross: true });
  d.shape(front, { sharp, width: 4.4 });
  // szyld
  const sign = [[96, 84], [356, 74], [362, 166], [92, 176]];
  d.shape(sign, { sharp, width: 4.4, pencil: ORANGE });
  d.hatch([[340, 76], [356, 74], [362, 166], [98, 176], [98, 166], [346, 156]], { sharp, angle: 45, gap: 5 });
  [[0, "F"], [1, "O"], [2, "T"], [3, "O"]].forEach(([i, c]) => {
    const x = 122 + i * 54, y = 98 - i * 2;
    if (c === "O") {
      d.shape(d.oval(x + 20, y + 28, 23, 29), { pencil: ORANGE, color: RED }); d.shape(d.oval(x + 20, y + 28, 9, 14), { sketch: false, width: 2.6 });
    } else d.shape(d.at(x, y, 1, LETTER[c]), { sharp, pencil: ORANGE, color: RED });
  });
  // lampa błyskowa
  d.shape([[196, 78], [200, 48], [250, 46], [256, 76]], { sharp }); d.hatch([[232, 47], [250, 46], [256, 76], [236, 77]], { sharp, angle: 55, gap: 5, cross: true });
  [[[178, 44], [154, 34]], [[198, 32], [186, 10]], [[226, 30], [227, 4]], [[254, 32], [268, 10]], [[272, 46], [298, 36]]].forEach((l) => { d.pencil(l, { pencil: ORANGE }); d.ink(l, 3.2); });
  // wejście
  const door = [[96, 206], [300, 201], [302, 630], [94, 631]];
  d.fill(door, "#2a3942", { sharp }); d.hatch(door, { sharp, angle: 48, gap: 6, cross: true }); d.ink(door, 4, { closed: true, sharp });
  leg(d, 150, 440, 636, 1.1, -1, BLUE); leg(d, 206, 440, 640, 1.1, 1, BLUE);
  leg(d, 268, 450, 634, 0.66, 1, ORANGE);
  // zasłonka
  const hem = [[304, 462], [286, 474], [268, 458], [246, 478], [222, 462], [198, 482], [172, 464], [148, 482], [122, 466], [92, 478]];
  const cur = [[94, 216], [302, 212], ...hem];
  d.shape(cur, { sharp, pencil: BLUE, width: 4 });
  [[118, 160, 122], [150, 172, 172], [196, 198, 222], [246, 232, 268]].forEach(([a, m, b], i) => {
    d.ink([[a, 222], [(a + b) / 2 + 3, 330], [b, 462]], 3);
    d.hatch([[a, 226], [(a + b) / 2 + 3, 330], [b, 460], [b + 20, 468], [(a + b) / 2 + 19, 330], [a + 8, 226]], { angle: 30, gap: 5.5 });
    d.shade([[a, 226], [(a + b) / 2, 330], [b, 460], [b - 22, 474], [(a + b) / 2 - 14, 330]], BLUE);
  });
  d.ink([[84, 213], [314, 208]], 8); [84, 314].forEach((x) => d.shape(d.oval(x, x < 100 ? 213 : 208, 8), { sketch: false, width: 2.8 }));
  // panel: obiektyw + wzór zdjęć + szczelina
  d.shape(d.oval(350, 236, 25), {}); d.shape(d.oval(350, 236, 13), { color: INK, sketch: false }); d.fill(d.oval(345, 231, 4), PAPER);
  d.hatch([[365, 218], [375, 236], [364, 256], [350, 261], [360, 246], [364, 232]], { angle: 40, gap: 4 });
  const strip = [[328, 286], [374, 284], [376, 428], [330, 430]];
  d.shape(strip, { sharp, color: INK });
  [0, 1, 2].forEach((i) => {
    const y = 293 + i * 45; d.fill([[335, y], [368, y - 1], [369, y + 37], [336, y + 38]], ["#f6c9a8", "#cfe3ff", "#ffe48a"][i], { sharp });
    d.ink(d.oval(352, y + 18, 10, 12), 2.2, { closed: true }); d.fill(d.oval(348, y + 16, 1.6), INK); d.fill(d.oval(356, y + 16, 1.6), INK);
    d.ink([[347, y + 22], [352, y + 25], [357, y + 21]], 1.8);
  });
  d.ink([[326, 466], [380, 464]], 9); d.shape([[338, 468], [368, 467], [370, 520], [340, 522]], { sharp, width: 2.8, pencil: ORANGE });
  d.ink([[340, 494], [369, 493]], 2); d.hatch([[358, 468], [368, 467], [370, 520], [360, 521]], { sharp, angle: 40, gap: 5 });
  [[334, 566], [352, 590], [370, 560]].forEach(([x, y]) => d.ink([[x - 6, y], [x + 5, y - 2]], 2.4));
  // podłoga
  d.ink([[6, 644], [60, 640]], 3); d.ink([[400, 634], [470, 606], [546, 608]], 3);
  d.hatch([[290, 648], [404, 634], [474, 602], [534, 612], [440, 650], [330, 660]], { angle: 8, gap: 6 });
  [[20, 260], [-10, 400], [490, 130], [400, 30], [16, 540]].forEach(([x, y], i) => star(d, x, y, i % 2 ? 9 : 13, i % 2 ? ORANGE : BLUE));
}, { x0: -66, y0: -128 });
function star(d, x, y, r, pc) {
  const p = Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; });
  d.shape(p, { sharp, width: 2.4, pencil: pc });
}

/* ---------- tort ---------- */
drawing("tort", 440, 420, 21, (d) => {
  d.shape(d.oval(220, 366, 196, 30, 14), {}); d.hatch([[250, 392], [380, 384], [414, 364], [400, 350], [340, 372], [250, 380]], { angle: 20, gap: 5, cross: true });
  const tier = (x1, x2, top, bot, ry, pc) => {
    const m = (x1 + x2) / 2, w = x2 - x1;
    const body = [[x1, top], [x1 + 2, bot], [x1 + w * 0.2, bot + ry * 0.75], [m, bot + ry], [x2 - w * 0.2, bot + ry * 0.75], [x2 - 2, bot], [x2, top]];
    d.pencil(body, { sharp, pencil: pc }); d.fill(body, PAPER, { sharp }); d.ink(body, 4);
    d.shade([[x2 - w * 0.3, top], [x2, top], [x2 - 2, bot], [x2 - w * 0.2, bot + ry * 0.7], [x2 - w * 0.36, bot + ry * 0.9]], pc, { sharp });
    d.hatch([[x2 - w * 0.17, top + 8], [x2, top], [x2 - 2, bot], [x2 - w * 0.22, bot + ry * 0.75]], { sharp, angle: 55, gap: 6, cross: true });
    const n = Math.round(w / 30), dr = [];
    for (let i = 0; i <= n; i++) { const x = x1 + w * i / n, c = Math.sqrt(Math.max(0, 1 - ((x - m) / (w / 2)) ** 2)) * ry; dr.push([x, top + c + (i % 2 ? 34 + d.j(9) : 12)]); }
    const ice = [...dr, ...d.oval(m, top, w / 2, ry, 16).filter((p) => p[1] <= top + 1).sort((a, b) => b[0] - a[0])];
    d.shape(ice, { pencil: pc }); d.ink(d.oval(m, top, w / 2 - 12, ry - 7, 14).slice(0, 8), 2.2);
  };
  tier(62, 378, 252, 340, 30, BLUE); tier(116, 324, 158, 226, 22, ORANGE);
  // świeczki „30"
  const c3 = d.at(140, 66, 1.25, LETTER[3]);
  d.ink([[168, 138], [168, 160]], 6); d.ink([[262, 138], [262, 160]], 6);
  d.shape(c3, { sharp, color: RED, pencil: ORANGE, width: 4 });
  d.shape(d.oval(262, 103, 32, 38), { color: RED, pencil: ORANGE, width: 4 }); d.shape(d.oval(262, 103, 12, 18), { sketch: false });
  d.hatch([[280, 74], [293, 100], [284, 132], [264, 140], [272, 118], [277, 100]], { angle: 50, gap: 4.5 });
  [[166, 40], [262, 38]].forEach(([x, y]) => {
    d.ink([[x, y + 26], [x + 1, y + 14]], 3);
    d.shape([[x, y - 28], [x + 13, y - 2], [x + 8, y + 14], [x - 8, y + 14], [x - 13, y - 2]], { color: "#ffd15c", pencil: ORANGE, width: 3 });
    d.ink([[x, y + 10], [x - 4, y], [x + 1, y - 9]], 2);
  });
  [[96, 318], [150, 338], [212, 330], [268, 344], [160, 222], [222, 226]].forEach(([x, y]) => star(d, x, y, 8, ORANGE));
  star(d, 48, 120, 14, BLUE); star(d, 392, 150, 16, ORANGE); star(d, 30, 250, 9, ORANGE); star(d, 408, 60, 9, BLUE);
});

/* ---------- goście do „kadru" ---------- */
function bust(d, { pc, k = 1, floor = 260, x = 100, shirt, top }) {
  const f = (a, b) => [x + a * k, floor + (b - 260) * k], F = (arr) => arr.map((p) => f(...p));
  const body = F([[-82, 264], [-74, 214], [-50, 192], [-22, 180], [22, 180], [50, 190], [76, 214], [84, 264]]);
  d.shape(body, { pencil: pc }); d.shade(F([[28, 188], [52, 192], [76, 216], [84, 264], [40, 264]]), pc);
  d.hatch(F([[46, 192], [74, 214], [84, 264], [58, 264], [60, 226]]), { angle: 55, gap: 5.5, cross: true });
  d.shape(F([[-20, 148], [20, 148], [22, 184], [0, 198], [-22, 184]]), { pencil: pc }); d.hatch(F([[-19, 160], [20, 156], [22, 182], [8, 190], [2, 172]]), { angle: 35, gap: 4.5, cross: true });
  d.ink(F([[-28, 180], [-12, 196], [2, 202], [16, 196], [28, 180]]), 3.4);
  if (shirt) shirt(f, F);
  [[-1, -52], [1, 52]].forEach(([s, e]) => { d.shape(F([[e, 92], [e + s * 14, 88], [e + s * 15, 108], [e + s * 2, 118]]), { pencil: pc, width: 3 }); d.ink(F([[e + s * 4, 99], [e + s * 9, 102]]), 2); });
  const head = F([[0, 38], [38, 50], [53, 86], [50, 122], [32, 152], [2, 164], [-30, 152], [-49, 122], [-53, 86], [-38, 50]]);
  d.shape(head, { pencil: pc, width: 4 });
  d.hatch(F([[51, 96], [50, 122], [32, 152], [10, 162], [30, 138], [40, 118]]), { angle: 50, gap: 4.5, cross: true });
  top(f, F);
}
const eye = (d, f, x, y, r = 4.2) => d.fill(d.oval(...f(x, y), r, r * 1.2), INK);
const nose = (d, F) => { d.ink(F([[0, 92], [-9, 114], [4, 116]]), 3); d.hatch(F([[4, 94], [12, 112], [5, 115], [1, 104]]), { angle: 50, gap: 4 }); };
function hat(d, F, cx, by, pc, tilt = 0) {
  const t = F([[cx - 27, by], [cx + tilt, by - 66], [cx + 29, by - 2], [cx, by + 7]]);
  d.shape(t, { sharp, pencil: pc, color: RED }); d.hatch([t[1], t[2], t[3]], { sharp, angle: 60, gap: 5 });
  d.ink(F([[cx - 18 + tilt * 0.3, by - 22], [cx + 2, by - 17], [cx + 20, by - 24]]), 2.6);
  d.shape(F([[0, -11], [7, -5], [12, 2], [4, 9], [-5, 10], [-11, 1], [-6, -6]].map(([a, b]) => [cx + tilt + a, by - 68 + b])), { sharp, color: "#ffd15c", pencil: ORANGE, width: 2.8 });
}

drawing("gosc", 200, 260, 3, (d) => bust(d, {
  pc: BLUE,
  shirt: (f, F) => { d.shape(d.at(...f(-21, 214), 0.62, LETTER[3]), { sharp, width: 2.4, pencil: ORANGE }); d.shape(d.oval(...f(16, 232), 11, 18), { width: 2.4, pencil: ORANGE }); d.ink(d.oval(...f(16, 232), 3.5, 8), 2, { closed: true }); },
  top: (f, F) => {
    const hair = F([[-58, 88], [-66, 66], [-56, 62], [-62, 40], [-44, 40], [-40, 20], [-22, 28], [-8, 10], [8, 26], [28, 14], [32, 32], [54, 34], [50, 50], [64, 66], [53, 86], [44, 66], [30, 70], [20, 58], [2, 72], [-12, 60], [-28, 72], [-42, 64]]);
    d.shape(hair, { sharp, pencil: BLUE }); d.shade(hair, BLUE, { sharp }); d.hatch(F([[30, 24], [54, 36], [50, 50], [63, 66], [53, 84], [44, 64], [32, 60]]), { sharp, angle: 55, gap: 4.5 });
    [[-22, 1], [22, 1]].forEach(([x]) => { const g = F([[x - 18, 82], [x + 17, 82], [x + 14, 104], [x - 13, 105]]); d.shape(g, { sharp, color: "#cfe6f5", width: 4 }); eye(d, f, x + 1, 93); });
    d.ink(F([[-5, 86], [4, 86]]), 4); d.ink(F([[-52, 84], [-40, 84]]), 3); d.ink(F([[39, 84], [52, 84]]), 3);
    nose(d, F); d.ink(F([[-24, 128], [-6, 138], [14, 136], [28, 124]]), 3.4); d.ink(F([[-27, 125], [-22, 131]]), 2.6); d.ink(F([[-4, 146], [10, 145]]), 2.4);
  },
}));
drawing("partner", 200, 260, 11, (d) => {
  const back = [[100, 24], [146, 40], [168, 86], [166, 150], [180, 214], [160, 206], [152, 226], [100, 190], [50, 226], [42, 204], [20, 214], [34, 150], [32, 86], [54, 40]].map(([a, b]) => [100 + (a - 100) * 0.85, 260 + (b - 260) * 0.85]);
  d.shape(back, { pencil: ORANGE }); d.shade(back, ORANGE); d.hatch([[143, 98], [158, 116], [156, 166], [166, 218], [151, 212], [144, 228], [134, 200], [144, 158]], { angle: 70, gap: 5, cross: true });
  bust(d, {
    pc: ORANGE, k: 0.85,
    shirt: (f, F) => star(d, ...f(0, 232), 17, BLUE),
    top: (f, F) => {
      const fr = F([[-56, 98], [-58, 66], [-36, 38], [0, 30], [38, 40], [58, 68], [56, 100], [46, 78], [22, 56], [6, 48], [-14, 66], [-40, 78]]);
      d.shape(fr, { sharp: false, pencil: ORANGE }); d.shade(fr, ORANGE); d.ink(F([[4, 46], [-18, 50], [-40, 68]]), 2); d.ink(F([[12, 46], [34, 52], [48, 70]]), 2);
      [-21, 22].forEach((x) => { eye(d, f, x, 96, 4.8); d.ink(F([[x - 12, 82], [x, 77], [x + 11, 81]]), 3.4); d.ink(F([[x - 9, 92], [x, 87], [x + 10, 91]]), 2.4); });
      nose(d, F); d.shape(F([[-22, 126], [0, 131], [24, 125], [16, 143], [0, 148], [-14, 142]]), { width: 3, color: INK, sketch: false }); d.fill(F([[-17, 129], [0, 133], [19, 128], [15, 135], [0, 138], [-12, 135]]), PAPER);
      hat(d, F, -14, 44, BLUE, -10);
    },
  });
});
const kid = (name, seed, pc, top) => drawing(name, 200, 260, seed, (d) => bust(d, { pc, k: 0.78, top: (f, F) => top(d, f, F, pc) }));
const teeth = (d, F) => { d.ink(F([[-26, 124], [-8, 134], [12, 134], [28, 122]]), 3.2); d.shape(F([[-6, 135], [2, 136], [2, 149], [-6, 148]]), { sharp, width: 2.4, sketch: false }); d.shape(F([[3, 136], [11, 135], [11, 147], [3, 149]]), { sharp, width: 2.4, sketch: false }); };
kid("dziecko-1", 31, BLUE, (d, f, F, pc) => {
  const h = F([[-58, 84], [-60, 50], [-34, 22], [-6, 14], [0, 2], [8, 14], [38, 22], [60, 50], [58, 84], [48, 66], [36, 74], [26, 62], [14, 74], [0, 62], [-14, 76], [-26, 64], [-40, 74]]);
  d.shape(h, { sharp, pencil: pc }); d.shade(h, pc, { sharp }); d.hatch(F([[32, 22], [60, 50], [58, 82], [46, 62], [44, 44]]), { angle: 55, gap: 5 });
  [-22, 22].forEach((x) => { d.shape(d.oval(...f(x, 96), 12.5, 13), { width: 4, color: "#cfe6f5", sketch: false }); eye(d, f, x, 96, 3.6); }); d.ink(F([[-5, 94], [5, 94]]), 3.6);
  d.ink(F([[-4, 112], [3, 116], [8, 111]]), 2.8); teeth(d, F);
});
kid("dziecko-2", 41, ORANGE, (d, f, F, pc) => {
  [[-1], [1]].forEach(([s]) => { const p = F([[s * 48, 50], [s * 70, 34], [s * 92, 48], [s * 88, 70], [s * 98, 90], [s * 78, 86], [s * 66, 96], [s * 62, 72]]); d.shape(p, { sharp, pencil: pc }); d.shade(p, pc, { sharp }); d.shape(d.oval(...f(s * 55, 56), 6), { color: RED, width: 2.6, sketch: false }); });
  const h = F([[-54, 84], [-54, 54], [-30, 32], [0, 26], [32, 32], [55, 54], [54, 84], [40, 66], [0, 62], [-40, 66]]);
  d.shape(h, { pencil: pc }); d.shade(h, pc); [-24, 0, 24].forEach((x) => d.ink(F([[x * 0.6, 32], [x, 60]]), 2.2));
  [-21, 21].forEach((x) => { eye(d, f, x, 98, 5); d.ink(F([[x - 9, 84], [x, 80], [x + 9, 84]]), 2.8); });
  d.ink(F([[-5, 110], [2, 115], [7, 110]]), 2.6); d.ink(F([[-20, 126], [0, 138], [22, 125]]), 3.4); [[-34, 116], [-29, 121], [34, 115]].forEach((p) => d.fill(d.oval(...f(...p), 1.7), INK));
});
kid("dziecko-3", 53, BLUE, (d, f, F, pc) => {
  const h = F([[-56, 88], [-54, 56], [0, 40], [54, 56], [56, 88], [44, 70], [0, 74], [-44, 70]]);
  d.shape(h, { sharp, pencil: pc }); d.hatch(h, { sharp, angle: 80, gap: 5 });
  eye(d, f, -21, 98, 5); d.ink(F([[12, 98], [21, 94], [31, 99]]), 3.4); d.ink(F([[-30, 84], [-12, 82]]), 4);
  nose(d, F); teeth(d, F); hat(d, F, 6, 52, ORANGE, 8);
});

/* ---------- drobiazgi ---------- */
drawing("podkreslenie", 420, 34, 61, (d) => { d.pencil([[8, 20], [120, 10], [260, 14], [412, 8]], { pencil: ORANGE }); d.ink([[6, 17], [130, 10], [270, 13], [414, 7]], 5, { color: RED }); d.ink([[60, 27], [200, 20], [350, 21]], 3.4, { color: RED }); }, { stretch: true });
drawing("spirala", 44, 58, 71, (d) => { d.fill(d.oval(22, 44, 7, 6), "#3a302a"); d.ink([[19, 44], [12, 26], [15, 8], [22, 3], [28, 9], [27, 28], [23, 43]], 4); d.ink([[23, 44], [17, 26], [19, 12], [23, 8]], 2.2, { color: "#8a7d72" }); });
