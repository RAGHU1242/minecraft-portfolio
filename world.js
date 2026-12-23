// The voxel world: a grid of blocks, turned into meshes with soft corner shading.
import * as T from 'three';
export const W = 104, H = 60, D = 104, C = 52, G = 20;
const grid = new Uint8Array(W * H * D);
const idx = (x, y, z) => x + W * (z + D * y);
const inside = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D;
export const get = (x, y, z) => inside(x, y, z) ? grid[idx(x, y, z)] : 0;
export const put = (x, y, z, v) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (inside(x, y, z)) grid[idx(x, y, z)] = v; };
export const B = { turf: 1, soil: 2, rock: 3, honey: 4, clay: 5, plank: 6, flame: 7, blush: 8, bark: 9, path: 10, lamp: 11, teal: 12, cream: 13, navy: 14, sun: 15, leaf: 16, pad: 17, plum: 18, ghost: 99 };
const COL = { 1: 0x63bd6a, 2: 0xa8664a, 3: 0x8d86ad, 4: 0xf2c479, 5: 0xdf5f3b, 6: 0xc08048, 7: 0xff5533, 8: 0xff96a8, 9: 0x70432f, 10: 0xf7e2b8, 11: 0xffdf7a, 12: 0x1a9e9a, 13: 0xfff5e2, 14: 0x323b78, 15: 0xffc526, 16: 0x3c9c66, 17: 0x46f0d8, 18: 0x9b5cc9 };
export const colorOf = v => COL[v] || 0xffffff;
const glow = v => v === 11 || v === 17;
export const solid = (x, y, z) => get(x, y, z) !== 0;
const opaque = (x, y, z) => { const v = get(x, y, z); return v !== 0 && v !== 99; };
export const h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const sm = t => t * t * (3 - 2 * t);
function noise(x, z) { const i = Math.floor(x), j = Math.floor(z), u = sm(x - i), v = sm(z - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; }

export const isles = {
  plaza: [C, C, G], projects: [C, C - 35, G], skills: [C + 35, C, G], education: [C - 35, C, G], contact: [C, C + 35, G],
  open: [C - 27, C - 27, G + 9], trophies: [C + 27, C - 27, G + 10], bugs: [C + 27, C + 27, G + 7], blast: [C - 27, C + 27, G + 6],
};
function isle(cx, cz, r, ty, depth, bumps) {
  for (let x = cx - r - 2; x <= cx + r + 2; x++) for (let z = cz - r - 2; z <= cz + r + 2; z++) {
    const d = Math.hypot(x - cx, z - cz), e = r * (.86 + .16 * noise(x * .25 + 9, z * .25)); if (d >= e) continue;
    const t = 1 - d / e, bot = ty - 2 - Math.floor(depth * Math.pow(t, .65) + noise(x * .5, z * .5) * 2.5);
    let top = ty; if (bumps && d > e * .74 && Math.abs(x - cx) > 4 && Math.abs(z - cz) > 4) top += Math.floor(noise(x * .35, z * .35 + 40) * 2.8);
    for (let y = bot; y <= top; y++) put(x, y, z, y === top ? B.turf : y > ty - 3 ? B.soil : B.rock);
  }
}
const fill = (x0, y0, z0, x1, y1, z1, v) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, v); };
export const top = (x, z) => { for (let y = H - 1; y >= 0; y--) if (get(x, y, z)) return y; return -1; };
function tree(x, z, v, h = 5, r = 2.7) {
  const y = top(x, z); if (y < 0) return; fill(x, y + 1, z, x, y + h, z, B.bark);
  for (let a = -4; a <= 4; a++) for (let b = -2; b <= 3; b++) for (let c = -4; c <= 4; c++) if (Math.hypot(a, b * 1.5, c) < r + h2(x + a * 3 + b, z + c * 5) * .8 && !get(x + a, y + h + b, z + c)) put(x + a, y + h + b, z + c, v);
}
const FONT = { R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], G: ['01111', '10000', '10000', '10011', '10001', '10001', '01111'], H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'] };

export function generate() {
  grid.fill(0);
  isle(C, C, 17, G, 14, false);
  for (const k of ['projects', 'skills', 'education', 'contact']) isle(isles[k][0], isles[k][1], 15, G, 11, true);
  for (const k of ['open', 'trophies', 'bugs', 'blast']) isle(isles[k][0], isles[k][1], 12, isles[k][2], 6, false);
  // paths and bridges
  for (let i = -36; i <= 36; i++) for (let w = -1; w <= 1; w++) for (const [x, z] of [[C + i, C + w], [C + w, C + i]]) {
    const land = get(x, G, z); if (Math.abs(i) < 31) put(x, G, z, land ? B.path : B.plank);
  }
  for (const s of [-1, 1]) for (const d of [15, 19, 23]) for (const w of [-2, 2]) for (const [x, z] of [[C + s * d, C + w], [C + w, C + s * d]]) { fill(x, G, z, x, G + 1, z, B.bark); put(x, G + 2, z, B.lamp); }
  // plaza: four-tower gateway
  for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) if (Math.hypot(x, z) < 9.3) put(C + x, G, C + z, (x + z) & 1 ? B.path : B.honey);
  for (const a of [-5, 5]) for (const b of [-5, 5]) {
    const x = C + a, z = C + b;
    fill(x - 1, G + 1, z - 1, x + 1, G + 13, z + 1, B.honey);
    for (const y of [G + 5, G + 10]) fill(x - 1, y, z - 1, x + 1, y, z + 1, B.cream);
    for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { fill(x + p, G + 12, z + q, x + p, G + 13, z + q, 0); }
    fill(x - 1, G + 14, z - 1, x + 1, G + 14, z + 1, B.cream); put(x, G + 15, z, B.lamp); fill(x - 1, G + 16, z - 1, x + 1, G + 16, z + 1, B.teal); put(x, G + 17, z, B.teal); put(x, G + 18, z, B.sun);
  }
  fill(C - 5, G + 8, C - 5, C + 5, G + 8, C + 5, B.honey); fill(C - 4, G + 8, C - 4, C + 4, G + 8, C + 4, B.teal);
  for (let i = -4; i <= 4; i++) for (const s of [-5, 5]) for (const [x, z] of [[C + i, C + s], [C + s, C + i]]) {
    const a = Math.abs(i); fill(x, G + (a === 4 ? 1 : a === 3 ? 5 : a === 2 ? 6 : 7), z, x, G + 8, z, B.honey); put(x, G + 9, z, i & 1 ? B.cream : B.honey); if (a === 0) put(x, G + 7, z, B.sun);
  }
  for (const [x, z, v] of [[-11, -5, B.flame], [11, -6, B.blush], [-12, 5, B.blush], [12, 5, B.flame], [-5, 12, B.leaf], [5, -12, B.leaf]]) tree(C + x, C + z, v);
  // big breakable name in the sky
  [...'RAGHU'].forEach((ch, n) => FONT[ch].forEach((row, r) => [...row].forEach((b, c) => { if (b === '1') { const x = C - 14 + n * 6 + c, y = G + 28 - r; put(x, y, C - 13, [B.clay, B.sun, B.teal, B.blush, B.honey][n]); put(x, y, C - 14, B.navy); } })));
  // projects: market
  let [x, z] = isles.projects;
  fill(x - 11, G, z - 8, x + 11, G, z + 3, B.path); for (let a = -11; a <= 11; a++) for (let b = -8; b <= 3; b++) if ((a * 7 + b * 3) % 5 === 0) put(x + a, G, z + b, B.honey);
  for (const a of [-11, -5, 5, 11]) { fill(x + a, G + 1, z - 8, x + a, G + 5, z - 8, B.bark); put(x + a, G + 1, z + 4, B.bark); put(x + a, G + 2, z + 4, B.lamp); }
  for (let a = -12; a <= 12; a++) { const v = Math.floor((a + 12) / 2) & 1 ? B.cream : B.clay; put(x + a, G + 6, z - 8, v); put(x + a, G + 6, z - 7, v); put(x + a, G + 5, z - 6, v); put(x + a, G + 5, z - 5, v); if (a & 1) put(x + a, G + 4, z - 5, v); }
  for (const [a, b, v] of [[-9, 8, B.flame], [9, 8, B.blush], [-4, -11, B.leaf], [5, -11, B.flame]]) tree(x + a, z + b, v);
  // skills: crystal ridge
  [x, z] = isles.skills;
  for (let a = -13; a <= 13; a++) for (let b = -13; b <= 13; b++) { const d = Math.hypot(a, b); if (!get(x + a, G, z + b)) continue; if (d < 8.6) put(x + a, G, z + b, h2(a, b) > .3 ? B.rock : B.plum); else if (a > -6) { const h = Math.floor((d - 7.5) * 1.5 + noise(a * .4 + 7, b * .4) * 3); fill(x + a, G, z + b, x + a, G + h, z + b, B.rock); if (h2(a, b * 3) > .8) put(x + a, G + h, z + b, B.plum); if (h2(a * 5, b) > .95) put(x + a, G + h, z + b, B.lamp); } }
  tree(x - 9, z + 8, B.blush); tree(x - 9, z - 8, B.blush);
  // education: stairs
  [x, z] = isles.education;
  for (let a = -10; a <= 7; a++) { const h = Math.max(0, Math.min(7, Math.floor((8 - a) / 2))); for (let b = -5; b <= 5; b++) { fill(x + a, G, z + b, x + a, G + h - 1, z + b, B.honey); put(x + a, G + h, z + b, Math.abs(b) === 5 ? B.cream : Math.abs(b) < 2 ? B.cream : B.teal); } }
  for (const b of [-5, 5]) for (const a of [-10, -4, 2]) { const y = top(x + a, z + b); put(x + a, y + 1, z + b, B.cream); put(x + a, y + 2, z + b, B.lamp); }
  for (const [a, b, v] of [[4, 9, B.flame], [4, -9, B.leaf], [-3, 9, B.leaf], [-4, -9, B.flame]]) tree(x + a, z + b, v);
  // contact: launch pad
  [x, z] = isles.contact;
  for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const d = Math.hypot(a, b); if (d < 7.3) put(x + a, G, z + b, d > 6.2 ? B.clay : d > 4 ? B.cream : d > 3 ? B.navy : B.cream); }
  for (let y = 1; y <= 13; y++) { for (const [a, b] of [[4, -1], [6, -1], [4, 1], [6, 1]]) put(x + a, G + y, z + b, y % 4 === 0 ? B.cream : B.clay); if (y % 4 === 0) fill(x + 4, G + y, z - 1, x + 6, G + y, z + 1, B.clay); }
  fill(x + 2, G + 12, z, x + 4, G + 12, z, B.clay); put(x + 5, G + 14, z, B.lamp);
  for (const [a, b] of [[-9, 6], [-9, -7], [9, 7]]) tree(x + a, z + b, B.leaf);
  // open source: one big tree
  let ty; [x, z, ty] = isles.open; const tx = x - 3, tz = z - 3;
  fill(tx, ty + 1, tz, tx + 1, ty + 9, tz + 1, B.bark); for (const [a, b] of [[-1, 0], [2, 1], [0, 2], [1, -1]]) fill(tx + a, ty + 1, tz + b, tx + a, ty + 2, tz + b, B.bark);
  for (let a = -6; a <= 6; a++) for (let b = -3; b <= 4; b++) for (let c = -6; c <= 6; c++) if (Math.hypot(a, b * 1.5, c) < 5.2 + h2(a * 3 + b, c * 7) * .9 && !get(tx + a, ty + 11 + b, tz + c)) put(tx + a, ty + 11 + b, tz + c, h2(a + b * 9, c) > .75 ? B.blush : B.flame);
  // trophies floor
  [x, z, ty] = isles.trophies; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (Math.hypot(a, b) < 8) put(x + a, ty, z + b, (a + b) & 1 ? B.navy : B.cream);
  // bug arena
  [x, z, ty] = isles.bugs; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const d = Math.hypot(a, b); if (d < 8.6) put(x + a, ty, z + b, d > 7.6 ? B.clay : B.leaf); }
  // blast range
  [x, z, ty] = isles.blast; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (Math.hypot(a, b) < 8) put(x + a, ty, z + b, B.honey);
  const mix = [B.clay, B.sun, B.teal, B.blush, B.cream, B.navy]; for (let y = 1; y <= 9; y++) for (let a = -2; a <= 1; a++) for (let b = -1; b <= 2; b++) if (y < 8 || (a + b) & 1) put(x - 2 + a, ty + y, z + 2 + b, mix[(y + a + b + 9) % 6]);
}

const S = 26, chunks = [];
export const group = new T.Group();
export const mat = new T.MeshLambertMaterial({ vertexColors: true });
export const glowMat = new T.MeshBasicMaterial({ vertexColors: true });
const AO = [.5, .68, .85, 1], cc = new T.Color();
const N = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const Q = [[0, 0], [1, 0], [1, 1], [0, 1]];
function geo(cx, cz) {
  const out = [0, 1].map(() => ({ p: [], n: [], c: [], i: [] })), q = [0, 0, 0], e = [0, 0, 0];
  for (let y = 0; y < H; y++) for (let z = cz * S; z < cz * S + S; z++) for (let x = cx * S; x < cx * S + S; x++) {
    const v = grid[idx(x, y, z)]; if (!v || v === 99) continue; const o = out[glow(v) ? 1 : 0];
    for (let f = 0; f < 6; f++) {
      const n = N[f]; if (opaque(x + n[0], y + n[1], z + n[2])) continue;
      const d = f >> 1, u = (d + 1) % 3, w = (d + 2) % 3, base = o.p.length / 3, ao = [];
      cc.setHex(v === 1 && f !== 2 ? COL[2] : COL[v]); const tone = glow(v) ? 1 : .93 + h2(x * 3 + y * 17, z * 5 + y) * .12;
      for (let k = 0; k < 4; k++) {
        const uv = Q[(f & 1) ? 3 - k : k]; q[0] = x; q[1] = y; q[2] = z; if (!(f & 1)) q[d]++; q[u] += uv[0]; q[w] += uv[1];
        let a = 3;
        if (!glow(v)) { const du = uv[0] * 2 - 1, dw = uv[1] * 2 - 1; const at = (i, j) => { e[0] = x + n[0]; e[1] = y + n[1]; e[2] = z + n[2]; e[u] += i; e[w] += j; return opaque(e[0], e[1], e[2]) ? 1 : 0; }; const s1 = at(du, 0), s2 = at(0, dw); a = s1 && s2 ? 0 : 3 - s1 - s2 - at(du, dw); }
        ao.push(a); const m = AO[a] * tone; o.p.push(q[0], q[1], q[2]); o.n.push(n[0], n[1], n[2]); o.c.push(cc.r * m, cc.g * m, cc.b * m);
      }
      if (ao[0] + ao[2] > ao[1] + ao[3]) o.i.push(base, base + 1, base + 2, base, base + 2, base + 3); else o.i.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
    }
  }
  return out.map(o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); g.setIndex(o.i); return g; });
}
export function buildAll() {
  for (let z = 0; z < D / S; z++) for (let x = 0; x < W / S; x++) {
    const g = geo(x, z), k = x + z * (W / S);
    if (chunks[k]) chunks[k].forEach((m, i) => { m.geometry.dispose(); m.geometry = g[i]; });
    else { chunks[k] = [new T.Mesh(g[0], mat), new T.Mesh(g[1], glowMat)]; chunks[k][0].castShadow = chunks[k][0].receiveShadow = true; group.add(...chunks[k]); }
  }
}
const dirty = new Set();
export function edit(x, y, z, v) { put(x, y, z, v); for (const [a, b] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = Math.floor((x + a) / S), j = Math.floor((z + b) / S); if (i >= 0 && j >= 0 && i < W / S && j < D / S) dirty.add(i + j * (W / S)); } }
export function flush() { for (const k of dirty) { const g = geo(k % (W / S), Math.floor(k / (W / S))); chunks[k].forEach((m, i) => { m.geometry.dispose(); m.geometry = g[i]; }); } dirty.clear(); }
// walk a ray through the grid; returns the block hit and the empty cell before it
export function cast(o, d, max) {
  let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z); const s = [Math.sign(d.x), Math.sign(d.y), Math.sign(d.z)];
  const dl = [Math.abs(1 / d.x), Math.abs(1 / d.y), Math.abs(1 / d.z)];
  const t = [(s[0] > 0 ? x + 1 - o.x : o.x - x) * dl[0], (s[1] > 0 ? y + 1 - o.y : o.y - y) * dl[1], (s[2] > 0 ? z + 1 - o.z : o.z - z) * dl[2]];
  let px = x, py = y, pz = z, dist = 0;
  while (dist < max) { if (opaque(x, y, z)) return { x, y, z, px, py, pz, dist, v: get(x, y, z) }; px = x; py = y; pz = z; const a = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : (t[1] < t[2] ? 1 : 2); dist = t[a]; t[a] += dl[a]; if (a === 0) x += s[0]; else if (a === 1) y += s[1]; else z += s[2]; }
  return null;
}
