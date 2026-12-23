import * as T from 'three';
import * as V from './world.js';
import * as A from './audio.js';
import { me, projects, skills, education, openSource, trophies, certs, leadership } from './data.js';
const { B, C, G, isles } = V, $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch = matchMedia('(pointer:coarse)').matches; if (touch) document.body.classList.add('touch');
const v3 = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), clamp = T.MathUtils.clamp;

/* ---------- words: panels and quick view ---------- */
const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`, tags = a => `<ul class="tags">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const ext = (h, t, c = '') => `<a class="${c}" href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${t}</a>`;
const panel = $('#panel');
function show(html) { panel.innerHTML = `<button class="x" aria-label="Close">×</button>${html}`; panel.hidden = false; panel.scrollTop = 0; panel.querySelector('.x').onclick = hide; }
function hide() { panel.hidden = true; }
const projectHtml = p => `<h2>${p.t}</h2><p class="k">${p.k}</p><p>${p.d}</p>${ul(p.b)}${tags(p.s)}<div class="row">${p.l ? ext(p.l, 'Open live app', 'btn') : ''}${p.g ? ext(p.g, 'See the code', 'btn alt') : ''}</div>`;
const contactHtml = `<h2>Say hello</h2><p class="k">${me.place}</p><p>I'm looking for a place where I can grow, learn from experienced engineers and work on real projects.</p>`;
const linksHtml = `<div class="row">${ext('resume.pdf', 'Resume', 'btn')}${me.links.map(l => ext(l[1], l[0], 'btn alt')).join('')}</div>`;
$('#quick').innerHTML = `<header><h1>${me.name}</h1><p>${me.about}</p><div class="row"><button id="back">Go to the world</button>${ext('resume.pdf', 'Resume', 'btn')}${me.links.map(l => ext(l[1], l[0], 'btn')).join('')}</div></header>
<section><h2>Projects</h2><div class="grid">${projects.map(p => `<div><h3>${p.t}</h3><span class="k">${p.k}</span><p>${p.d}</p>${p.l ? ext(p.l, 'Live app') : ''}${p.g ? ext(p.g, 'Code') : ''}</div>`).join('')}</div></section>
<section class="sun"><h2>Skills</h2><div class="grid">${skills.map(s => `<div><h3>${s.t}</h3><p>${s.s.join(', ')}</p></div>`).join('')}</div></section>
<section><h2>Open source</h2><div class="grid">${openSource.map(o => `<div><h3>${o.t}</h3><span class="k">${o.k}</span>${ul(o.b)}</div>`).join('')}</div></section>
<section class="sun"><h2>Education</h2><div class="grid">${[...education].reverse().map(e => `<div><h3>${e.t}</h3><span class="k">${e.y}</span><p>${e.q}, ${e.g}</p></div>`).join('')}</div></section>
<section><h2>Awards and certificates</h2><div class="grid">${trophies.map(t => `<div><h3>${t.t}</h3><span class="k">${t.k}</span><p>${t.d}</p></div>`).join('')}<div><h3>Certificates</h3>${ul(certs)}</div><div><h3>Student club</h3><p>${leadership}</p></div></div></section>`;
let quick = false;
function setQuick(on) { quick = on; $('#quick').hidden = !on; if (on) $('#quick').scrollTop = 0; }
$('#facts').onclick = $('#bQuick').onclick = () => setQuick(true);
$('#back').onclick = () => { setQuick(false); if (!playing) enter(); };
function toast(t) { const p = document.createElement('p'); p.textContent = t; $('#toast').append(p); while ($('#toast').children.length > 2) $('#toast').firstChild.remove(); setTimeout(() => p.remove(), 4200); }

/* ---------- scene ---------- */
let gl; try { gl = new T.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { setQuick(true); $('#back').remove(); throw e; }
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, .1, 420); scene.fog = new T.Fog(0xffffff, 70, 210);
const hemi = new T.HemisphereLight(0xffffff, 0x9a6a8a, 1), sun = new T.DirectionalLight(0xffffff, 1);
sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 160 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
scene.add(hemi, sun, sun.target, V.group);
const lamps = [[C, G + 6, C], [C, G + 4, C - 38], [C + 35, G + 6, C], [C - 35, G + 8, C], [C + 3, G + 9, C + 36], [C - 27, G + 15, C - 26]].map(p => { const l = new T.PointLight(0xffb35c, 0, 26, 1.4); l.position.set(...p); scene.add(l); return l; });
const skyU = { top: { value: new T.Color() }, low: { value: new T.Color() }, sunDir: { value: v3(.5, .35, -.75).normalize() }, sunCol: { value: new T.Color() } };
const sky = new T.Mesh(new T.SphereGeometry(380, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 top,low,sunDir,sunCol;void main(){vec3 n=normalize(d);float s=dot(n,sunDir);vec3 c=mix(low,top,smoothstep(-.12,.62,n.y));c+=sunCol*(smoothstep(.985,.988,s)*.9+pow(max(s,0.),18.)*.35);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); scene.add(sky);
const starG = new T.BufferGeometry(); starG.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 700 }, () => { const p = v3(rnd(-1, 1), rnd(-.1, 1), rnd(-1, 1)).normalize().multiplyScalar(340); return [p.x, p.y, p.z]; }).flat(), 3));
const stars = new T.Points(starG, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);
const cube = new T.BoxGeometry(1, 1, 1), M = {}, m4 = new T.Matrix4(), tmp = v3(0, 0, 0), qt = new T.Quaternion(), col = new T.Color();
const clouds = new T.InstancedMesh(cube, new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .25, transparent: true, opacity: .9 }), 150); clouds.frustumCulled = false;
const puffs = []; for (let i = 0; i < 30; i++) { const a = rnd(0, 6.3), r = rnd(50, 150), y = i % 3 ? rnd(-14, 2) : rnd(44, 66); for (let k = 0; k < 5; k++) puffs.push([C + Math.cos(a) * r + rnd(-8, 8), y + rnd(-1, 1), C + Math.sin(a) * r + rnd(-4, 4), rnd(6, 15), rnd(2, 4), rnd(5, 9)]); } scene.add(clouds);
const lam = (c, e = 0) => M[c + '-' + e] ??= new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
function box(p, w, h, d, c, x = 0, y = 0, z = 0, e = 0) { const m = new T.Mesh(cube, lam(c, e)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
const grp = (x, y, z, p = scene) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
function label(text, size = .5, dark = false) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 44px Figtree,system-ui,sans-serif'; x.font = f; c.width = Math.ceil(x.measureText(text).width) + 44; c.height = 70;
  x.font = f; x.fillStyle = dark ? '#2a1f3d' : '#fff5e2'; x.beginPath(); x.roundRect(0, 0, c.width, 70, 20); x.fill(); x.fillStyle = dark ? '#fff5e2' : '#2a1f3d'; x.textBaseline = 'middle'; x.fillText(text, 22, 37);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, fog: false, transparent: true })); s.scale.set(size * c.width / 70, size, 1); return s;
}

/* ---------- little cubes that fly: debris, confetti, fireworks ---------- */
const MAX = 900, bits = new T.InstancedMesh(cube, new T.MeshBasicMaterial(), MAX), pool = []; bits.frustumCulled = false; bits.setColorAt(0, col.set(1, 1, 1)); scene.add(bits); let head = 0;
for (let i = 0; i < MAX; i++) { pool.push({ p: v3(0, -99, 0), v: v3(0, 0, 0), l: 0, m: 1, s: 0, g: 0 }); bits.setMatrixAt(i, m4.makeScale(0, 0, 0)); }
function bit(p, v, c, s = .2, l = 1, g = 18) { const o = pool[head]; o.p.copy(p); o.v.copy(v); o.l = o.m = l; o.s = s; o.g = g; bits.setColorAt(head, col.set(c)); bits.instanceColor.needsUpdate = true; head = (head + 1) % MAX; }
function burst(p, c, n = 14, sp = 4, s = .2, l = .9, g = 18) { for (let i = 0; i < n; i++) { const d = v3(rnd(-1, 1), rnd(-.4, 1), rnd(-1, 1)).normalize().multiplyScalar(sp * rnd(.5, 1)); bit(p, d, Array.isArray(c) ? c[i % c.length] : c, s * rnd(.6, 1.2), l * rnd(.7, 1.2), g); } }
const party = [0xffc526, 0xdf5f3b, 0x1fb8b2, 0xff96a8, 0xffffff, 0xa77bff];

/* ---------- world and things in it ---------- */
V.generate(); const things = [], fruits = [], mangoes = [], barrels = [], pads = [];
const ghost = (x, y, z) => V.put(x, y, z, B.ghost);
function thing(o) { o.g.userData.t = o; o.pos ??= o.g.position; o.r ??= 2.6; things.push(o); return o; }
const near = [];
function tag(text, x, y, z, size, r = 15, dark) { const s = label(text, size, dark); s.position.set(x, y, z); scene.add(s); near.push([s, r]); return s; }
// project chests
projects.forEach((p, i) => {
  const [cx, cz] = isles.projects, x = cx - 9 + (i % 7) * 3, z = i < 7 ? cz + 1 : cz - 5, g = grp(x + .5, G + 1, z + .5), c = [0xdf5f3b, 0x1a9e9a, 0xffb520, 0x7a59c9, 0xe8608a, 0x3c7fd0, 0x3c9c66][(i * 3) % 7];
  box(g, 1.1, .6, .85, c, 0, .3, 0); box(g, 1.16, .1, .9, 0xfff5e2, 0, .6, 0); const lid = grp(0, .65, -.42, g); box(lid, 1.12, .3, .88, c, 0, .15, .43); box(lid, .24, .3, .08, 0xffdf7a, 0, .02, .9, .4); const inn = box(g, .9, .06, .65, 0xffe9a0, 0, .62, 0, 1); inn.visible = false; ghost(x, G + 1, z);
  tag(p.t, x + .5, G + 2.55 + (i % 2) * .55, z + .5, .36, 15);
  thing({ g, zone: 'projects', name: p.t, verb: 'Open', tick: (o, dt) => { lid.rotation.x += ((o.open ? -1.9 : 0) - lid.rotation.x) * Math.min(1, dt * 9); inn.visible = !!o.open; }, act(o) { things.forEach(t => t.open = false); o.open = true; A.sfx('chest'); burst(v3(x + .5, G + 1.9, z + .5), [c, 0xffdf7a, 0xffffff], 26, 6, .14, 1.1); show(projectHtml(p)); } });
});
// skill crystals
skills.forEach((s, i) => {
  const [cx, cz] = isles.skills, a = (-75 + i * 30) * Math.PI / 180, x = Math.round(cx + Math.cos(a) * 6.4), z = Math.round(cz + Math.sin(a) * 6.4), g = grp(x + .5, G + 1, z + .5), mt = new T.MeshLambertMaterial({ color: s.c, emissive: s.c, emissiveIntensity: .45 }), sh = grp(0, 0, 0, g);
  for (const [w, h, X, Z, rx, rz] of [[.62, 2.3, 0, 0, .06, .05], [.42, 1.5, .5, .2, .1, -.4], [.4, 1.3, -.5, .1, 0, .45], [.34, 1, .05, .5, .5, 0], [.3, .8, -.1, -.5, -.5, 0]]) { const m = new T.Mesh(cube, mt); m.scale.set(w, h, w); m.position.set(X, h / 2 - .05, Z); m.rotation.set(rx, .6, rz); m.castShadow = true; sh.add(m); }
  ghost(x, G + 1, z); tag(s.t, x + .5, G + 3.8, z + .5, .5, 20, true); const words = s.s.map((w, k) => { const l = label(w, .42); l.visible = false; l.material.opacity = 0; g.add(l); return l; });
  thing({ g, zone: 'skills', name: s.t, verb: 'Smash', hp: 3, back: 0, t: i, tick(o, dt) { o.t += dt; mt.emissiveIntensity = .4 + Math.sin(o.t * 2) * .15; sh.scale.lerp(tmp.setScalar(o.back > 0 ? .001 : 1), Math.min(1, dt * 8)); if (o.back > 0) { o.back -= dt; if (o.back <= 0) o.hp = 3; } sh.position.x = (o.shake = Math.max(0, (o.shake || 0) - dt * 2)) * Math.sin(o.t * 60) * .3; words.forEach((l, k) => { const on = o.back > 0 ? Math.min(1, l.material.opacity + dt * 2.4) : 0; l.visible = on > 0; l.material.opacity = on; const an = o.t * .5 + k * 6.283 / words.length; l.position.set(Math.cos(an) * 1.7, .6 + k * .52 * on, Math.sin(an) * 1.7); }); },
    act(o) { if (o.back > 0) return show(`<h2>${s.t}</h2><p class="k">From my toolbox</p>${tags(s.s)}`); o.hp--; o.shake = .5; const p = v3(x + .5, G + 2, z + .5); burst(p, s.c, 12, 5, .16); A.sfx(o.hp ? 'hit' : 'crystal'); if (!o.hp) { o.back = 25; burst(p, [s.c, 0xffffff], 60, 9, .24, 1.3); show(`<h2>${s.t}</h2><p class="k">From my toolbox</p>${tags(s.s)}`); } } });
});
// education books
education.forEach((e, i) => {
  const [cx, cz] = isles.education, x = cx + [4, -1, -7][i], z = cz - 3, y = V.top(x, z) + 1, g = grp(x + .5, y, z + .5), c = [0xdf5f3b, 0xffb520, 0x323b78][i];
  box(g, .5, .9, .5, 0xfff5e2, 0, .45, 0); const bk = grp(0, 1.15, 0, g); bk.rotation.x = .5; const wings = [-1, 1].map(s => { const w = grp(0, 0, 0, bk); box(w, .95, .08, 1.2, c, s * .48, 0, 0); box(w, .86, .1, 1.08, 0xffffff, s * .44, .07, 0); return w; }); ghost(x, y, z); tag(e.y, x + .5, y + 2.5, z + .5, .5, 20, i === 2);
  thing({ g, zone: 'education', name: e.t, verb: 'Read', tick: (o, dt) => { o.a = (o.a || 0) + ((o.open ? .18 : .9) - (o.a || 0)) * Math.min(1, dt * 6); wings[0].rotation.z = -o.a; wings[1].rotation.z = o.a; }, act(o) { things.forEach(t => t.open = false); o.open = true; A.sfx('put'); burst(v3(x + .5, y + 1.6, z + .5), 0xffffff, 14, 4, .16); show(`<h2>${e.t}</h2><p class="k">${e.y}</p><p>${e.q}</p><p><b>${e.g}</b></p>${i === 2 ? `<h3>Certificates</h3>${ul(certs)}<p>${leadership}</p>` : ''}`); } });
});
// trophies
trophies.forEach((t, i) => {
  const [cx, cz, y0] = isles.trophies, a = (180 + 22 + i * 34) * Math.PI / 180, x = Math.round(cx + Math.cos(a) * 5.4), z = Math.round(cz + Math.sin(a) * 5.4), g = grp(x + .5, y0 + 1, z + .5), h = [1.5, .9, 1.2, .9, 1.2][i]; box(g, 1.1, h, 1.1, 0xdf5f3b, 0, h / 2, 0); box(g, 1.25, .16, 1.25, 0xfff5e2, 0, h, 0);
  const cup = grp(0, h + .1, 0, g), gold = 0xffc526; box(cup, .5, .12, .5, gold, 0, .08, 0, .25); box(cup, .16, .4, .16, gold, 0, .3, 0, .25); box(cup, .7, .55, .7, gold, 0, .75, 0, .25); box(cup, .85, .12, .85, gold, 0, 1.05, 0, .25); for (const s of [-1, 1]) { box(cup, .12, .4, .16, gold, s * .55, .78, 0, .25); box(cup, .2, .1, .16, gold, s * .43, .95, 0, .25); } ghost(x, y0 + 1, z);
  thing({ g, zone: 'trophies', name: t.t, verb: 'See', tick: (o, dt) => { o.sp = Math.max(.7, (o.sp || .7) - dt * 9); cup.rotation.y += dt * o.sp; }, act(o) { o.sp = 22; A.sfx('win'); burst(v3(x + .5, y0 + 4, z + .5), party, 60, 7, .16, 1.6, 9); show(`<h2>${t.t}</h2><p class="k">${t.k}</p><p>${t.d}</p>`); } });
});
// 29 fruits, one for every merged pull request
{ const [cx, cz, y0] = isles.open, tx = cx - 3, tz = cz - 3; for (let i = 0; i < 29; i++) { const a = i * 2.4, r = 1.6 + (i / 29) * 3.6; let y = y0 + 9; const x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r; for (let k = y0 + 5; k < y0 + 16; k++) if (V.get(Math.floor(x), k, Math.floor(z))) { y = k; break; } const g = grp(x, y - .3, z); box(g, .34, .34, .34, 0xffd23c, 0, 0, 0, .9); fruits.push({ g, y: y - .3, v: 0, down: 0 }); }
  const g = grp(tx + 1, y0 + 1, tz + 1); tag('29 merged pull requests', tx + 1, y0 + 4.6, tz + 3.4, .55, 26, true);
  thing({ g, r: 3.8, zone: 'open', name: 'the tree', verb: 'Shake', act() { A.sfx('fruit'); fruits.forEach((f, i) => { if (!f.down) { f.down = 7 + i * .1; f.v = -rnd(0, 2); f.wait = i * .05; } }); burst(v3(tx + 1, y0 + 11, tz + 1), [0xff5533, 0xff96a8], 60, 8, .25, 2, 5); show(`<h2>Open source</h2><p class="k">Every fruit on this tree is a pull request that got merged in GSSoC.</p>${openSource.map(o => `<h3>${o.t}</h3><p class="k">${o.k}</p>${ul(o.b)}`).join('')}${ext(me.links[2][1], 'GitHub', 'btn')}`); } }); }
// rocket
const [rx, rz] = isles.contact, rocket = grp(rx + .5, G + 1, rz + .5);
{ for (const [w, h, y, c] of [[2, 1, 1.2, 0x323b78], [2.3, 5, 4, 0xfff5e2], [2.34, .6, 5.4, 0xdf5f3b], [1.8, 1.2, 7.1, 0xdf5f3b], [1.2, 1, 8.1, 0xdf5f3b], [.5, .9, 9, 0xffc526]]) box(rocket, w, h, w, c, 0, y, 0); box(rocket, 1, 1, .1, 0x1fb8b2, 0, 4.4, 1.17, .5); for (const [x, z] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) box(rocket, x ? 1 : .3, 1.9, z ? 1 : .3, 0xdf5f3b, x, 1.1, z); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let y = 1; y < 8; y++) ghost(rx + a, G + y, rz + b); }
tag('Contact rocket', rx + .5, G + 11.4, rz + .5, .8, 34, true);
thing({ g: rocket, pos: v3(rx + .5, G + 1, rz + .5), r: 4.2, zone: 'contact', name: 'the rocket', verb: 'Board', act() { A.sfx('click'); show(contactHtml + '<button class="big" id="lift">Launch the rocket</button>' + linksHtml); $('#lift').onclick = launch; } });
// barrels
{ const [cx, cz, y0] = isles.blast; for (const [a, b] of [[-5, 2], [-2, 5], [1, 2], [-2, -1], [4, -3], [5, 3]]) { const g = grp(cx + a + .5, y0 + 1, cz + b + .5); box(g, .84, 1, .84, 0xdf5f3b, 0, .5, 0); box(g, .9, .14, .9, 0x2a1f3d, 0, .25, 0); box(g, .9, .14, .9, 0x2a1f3d, 0, .78, 0); const w = box(g, .1, .3, .1, 0xffc526, 0, 1.12, 0, .8); const o = thing({ g, zone: 'blast', name: 'the fuse', verb: 'Light', fuse: 0, gone: 0, act(o) { if (!o.fuse && !o.gone) { o.fuse = 1.5; toast('Run!'); } }, tick(o, dt) { if (o.gone > 0) { o.gone -= dt; if (o.gone <= 0) { o.gone = 0; g.visible = true; } } if (o.fuse > 0) { o.fuse -= dt; g.scale.setScalar(1 + Math.abs(Math.sin(o.fuse * 14)) * .16); if (Math.random() < .4) { bit(tmp.copy(g.position).add(v3(0, 1.3, 0)), v3(rnd(-1, 1), 3, rnd(-1, 1)), 0xffdf7a, .1, .5); A.sfx('fuse'); } if (o.fuse <= 0) { o.fuse = 0; o.gone = 12; g.visible = false; g.scale.setScalar(1); boom(g.position); } } }, off: o => o.gone > 0 || o.fuse > 0 }); barrels.push(o); } tag('Blast range', cx + .5, y0 + 5, cz - 5, .7, 30, true); }
// bug hunt bell
const bugs = []; { const [cx, cz, y0] = isles.bugs, g = grp(cx + 1.5, y0 + 1, cz + 1.5); box(g, 1.8, .2, 1.8, 0xfff5e2, 0, .1, 0); for (const s of [-1, 1]) box(g, .2, 2.2, .2, 0x70432f, s * .7, 1.2, 0); box(g, 1.8, .2, .3, 0x70432f, 0, 2.3, 0); const bell = grp(0, 2.2, 0, g); box(bell, .7, .6, .7, 0xffc526, 0, -.5, 0, .3); box(bell, .9, .14, .9, 0xffc526, 0, -.82, 0, .3); ghost(cx + 1, y0 + 1, cz + 1); tag('Bug hunt', cx + 1.5, y0 + 4.4, cz + 1.5, .7, 30, true);
  thing({ g, zone: 'bugs', name: 'the bug hunt', verb: 'Start', off: () => game, tick: (o, dt) => { o.s = Math.max(0, (o.s || 0) - dt); bell.rotation.z = Math.sin(o.s * 14) * o.s * .5; }, act(o) { o.s = 1.6; startGame(); } }); }
// jump pads
const landings = { open: [-3, 3], trophies: [0, 3], bugs: [-3, -3], blast: [4, -5] };
function pad(x, z, to, name) { const y = V.top(x, z); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) V.put(x + a, y, z + b, B.pad); pads.push({ x: x + 1, y: y + 1, z: z + 1, to }); if (name) tag(name, x + 1, y + 3.2, z + 1, .5, 22, true); }
for (const [k, sx, sz, n] of [['open', -1, -1, 'Open source'], ['trophies', 1, -1, 'Trophies'], ['bugs', 1, 1, 'Bug hunt'], ['blast', -1, 1, 'Blast range']]) { const [cx, cz, y] = isles[k], l = landings[k]; pad(C + sx * 9 - (sx < 0 ? 1 : 0), C + sz * 9 - (sz < 0 ? 1 : 0), v3(cx + l[0] + .5, y + 1, cz + l[1] + .5), n); pad(cx - sx * 6 - (sx > 0 ? 1 : 0), cz - sz * 6 - (sz > 0 ? 1 : 0), v3(C + .5, G + 1, C + 10.5)); }
// five hidden mangoes
[[C - 12, C - 7], [C + 1, C - 46], [C + 44, C + 1], [C - 45, C], [C + 8, C + 45]].forEach(([x, z], i) => { const y = V.top(x, z); if (y < 0) return; const g = grp(x + .5, y + 1.7, z + .5); box(g, .5, .62, .45, 0xffa51f, 0, 0, 0, .55); box(g, .3, .3, .46, 0xff7a3c, .14, .14, 0, .5); box(g, .3, .08, .2, 0x3c9c66, .1, .4, 0, .3); mangoes.push({ g, y: y + 1.7 }); });
V.buildAll();

/* ---------- player ---------- */
const P = { p: v3(C + .5, G + 1, C + 11.5), v: v3(0, 0, 0), yaw: Math.PI, ground: true, jumps: 0, fly: false, glide: false, mode: 'walk', t: 0 }, hero = grp(0, 0, 0), limb = {};
{ const skin = 0xa86a44, hood = 0xffb520, ink = 0x2a2038; const part = (n, x, y, z) => limb[n] = grp(x, y, z, hero);
  for (const s of [-1, 1]) { const l = part('l' + s, s * .16, .68, 0); box(l, .28, .56, .3, 0x34508f, 0, -.28, 0); box(l, .3, .16, .42, 0xffffff, 0, -.6, .05); const a = part('a' + s, s * .44, 1.3, 0); box(a, .22, .5, .26, hood, 0, -.2, 0); box(a, .2, .16, .22, skin, 0, -.52, 0); }
  box(hero, .64, .66, .38, hood, 0, 1, 0); box(hero, .66, .1, .4, 0xdf5f3b, 0, .74, 0); box(hero, .2, .2, .04, 0xffffff, 0, 1.06, .2); box(hero, .5, .16, .3, 0xe89a10, 0, 1.34, -.1); box(hero, .44, .5, .2, 0x1a9e9a, 0, 1.02, -.28);
  const h = part('head', 0, 1.38, 0); box(h, .56, .5, .52, skin, 0, .26, 0); box(h, .62, .2, .58, ink, 0, .54, -.01); box(h, .62, .38, .2, ink, 0, .32, -.22); box(h, .3, .12, .1, ink, -.12, .46, .27); for (const s of [-1, 1]) { box(h, .1, .13, .02, 0xffffff, s * .13, .27, .265); box(h, .06, .09, .02, 0x1c1526, s * .13, .26, .275); box(h, .13, .035, .02, ink, s * .13, .38, .27); } box(h, .16, .035, .02, 0x7a3f2a, 0, .1, .265); }
const chute = grp(0, 3.1, 0, hero); for (let i = -2; i <= 2; i++) { const b = box(chute, .72, .14, 2.2, i & 1 ? 0xfff5e2 : 0xdf5f3b, i * .7, -Math.abs(i) * .17, 0); b.rotation.z = -i * .2; } for (const s of [-1, 1]) box(chute, .03, 1.7, .03, 0xffffff, s * .7, -1, 0); chute.visible = false;
// Bit, the helper
const bot = grp(C + 2, G + 3, C + 11); box(bot, .56, .46, .5, 0xfff5e2); box(bot, .44, .28, .04, 0x2a1f3d, 0, 0, .26); const eyes = [-1, 1].map(s => box(bot, .08, .12, .03, 0x46f0d8, s * .1, 0, .285, 1)); box(bot, .06, .2, .06, 0x2a1f3d, 0, .32, 0); box(bot, .13, .13, .13, 0xffc526, 0, .45, 0, .8); const fins = [-1, 1].map(s => box(bot, .08, .24, .3, 0xdf5f3b, s * .33, 0, 0));
const tips = { plaza: ["Hi, I'm Bit! Glowing pads throw you to the sky islands.", 'Those big letters are real blocks. Go on, break them.', 'Five mangoes are hidden around here. I can smell them.'], projects: ['Every chest is a project. Open one!'], skills: ['Hit a crystal three times and see what falls out.'], education: ['Climb up. School, college, then B.Tech at the top.'], contact: ['This is the way to reach Raghavendra. Also, it flies.'], open: ['Shake the tree. All 29 fruits are merged pull requests.'], trophies: ['Shiny! Go close to a cup.'], bugs: ['Ring the bell. You get 30 seconds to squash bugs.'], blast: ['Light a barrel. Then run. The blocks grow back.'] };
const glowBot = new T.PointLight(0xffd9a0, 0, 12, 1.3); glowBot.position.set(0, .4, .8); bot.add(glowBot);
let say = null, sayT = 0; const speak = (s, t = 6) => { say = s; sayT = t; };

/* ---------- rules of the world ---------- */
const g0 = 26, hw = .29, tall = 1.75;
const hits = (x, y, z) => { for (let a = Math.floor(x - hw); a <= Math.floor(x + hw); a++) for (let c = Math.floor(z - hw); c <= Math.floor(z + hw); c++) for (let b = Math.floor(y); b <= Math.floor(y + tall); b++) if (V.solid(a, b, c)) return true; return false; };
const keys = {}, stick = { x: 0, y: 0 }; let yaw = 0, pitch = .3, zoom = 11.5, playing = false, time = 0, night = 0, nightTo = 0, disco = 0, shake = 0, slot = 0, zone = '', found = new Set(), got = 0, game = null, aim = null;
function jump() { if (P.mode !== 'walk' || P.fly) return; if (P.ground || P.jumps < 2) { P.v.y = 9.4; P.jumps = P.ground ? 1 : 2; if (P.jumps === 2) burst(P.p, 0xffffff, 8, 3, .12, .5, 4); P.ground = false; A.sfx('jump'); } }
function fling(to) { const y0 = P.p.y, apex = Math.max(y0, to.y) + 7, vy = Math.sqrt(2 * g0 * (apex - y0)), t = vy / g0 + Math.sqrt(2 * (apex - to.y) / g0); P.v.set((to.x - P.p.x) / t, vy, (to.z - P.p.z) / t); P.fly = true; P.ground = false; P.flyT = 0; A.sfx('pad'); burst(P.p, [0x46f0d8, 0xffffff], 40, 8, .2); }
const spots = { plaza: [C + .5, C + 11.5, 0], projects: [C + .5, C - 28.5, 0], skills: [C + 35.5, C + .5, -Math.PI / 2], education: [C - 24.5, C + .5, Math.PI / 2, .2], open: [C - 22.5, C - 21.5, .75, .02, 15], trophies: [C + 27.5, C - 22.5, 0], bugs: [C + 24.5, C + 31.5, 0], blast: [C - 21.5, C + 23.5, 1.1], contact: [C + .5, C + 26.5, Math.PI, .1, 14] };
function warp(k) { if (P.mode === 'ride') return; const s = spots[k], y = V.top(Math.floor(s[0]), Math.floor(s[1])) + 1; hide(); zoom = s[4] || 11.5; Object.assign(P, { mode: 'warp', t: 0, pit: s[3] ?? .3, from: P.p.clone(), to: v3(s[0], y || G + 1, s[1]), y0: yaw, y1: yaw + Math.atan2(Math.sin(s[2] - yaw), Math.cos(s[2] - yaw)) }); A.sfx('pad'); burst(P.p, [0xffc526, 0xffffff], 30, 7); }
function boom(p) { A.sfx('boom'); shake = calm ? 0 : .7; const saved = []; for (let a = -4; a <= 4; a++) for (let b = -3; b <= 4; b++) for (let c = -4; c <= 4; c++) if (Math.hypot(a, b, c) < 3.4 + Math.random() * .6) { const x = Math.floor(p.x) + a, y = Math.floor(p.y) + b, z = Math.floor(p.z) + c, v = V.get(x, y, z); if (v && v !== B.ghost && y >= isles.blast[2]) { saved.push([x, y, z, v]); V.edit(x, y, z, 0); if (Math.random() < .5) bit(v3(x + .5, y + .5, z + .5), v3(a, b + 4, c).multiplyScalar(rnd(1.5, 3)), V.colorOf(v), rnd(.3, .6), rnd(1, 2)); } }
  burst(tmp.copy(p).setY(p.y + 1), [0xffdf7a, 0xff7a3c, 0xffffff], 70, 15, .4, .7, 2); if (saved.length) mend.push({ t: 11, saved: saved.sort((a, b) => a[1] - b[1]) });
  barrels.forEach(o => { if (!o.gone && !o.fuse && o.g.position.distanceTo(p) < 5.5) o.fuse = rnd(.15, .5); }); const d = P.p.clone().sub(p), l = d.length(); if (l < 7 && P.mode === 'walk') { P.v.addScaledVector(d.setY(0).normalize(), (7 - l) * 2.5); P.v.y = 15 - l; P.ground = false; P.fly = true; P.flyT = 0; } }
const mend = [];
function launch() { hide(); Object.assign(P, { mode: 'ride', t: 0 }); hero.visible = false; A.sfx('rocket'); toast('3, 2, 1...'); }
function startGame() { A.sfx('win'); hide(); game = { t: 30, n: 0 }; $('#game').hidden = false; for (let i = 0; i < 8; i++) addBug(); toast('Run into the bugs, or click them!'); }
const names = ['NullPointer', 'Off by one', 'Missing semicolon', 'Undefined', 'Merge conflict', 'Infinite loop', '404', 'Works on my machine'];
function addBug() { const [cx, cz, y0] = isles.bugs, a = rnd(0, 6.3), r = rnd(4, 7), g = grp(cx + Math.cos(a) * r, y0 + 1, cz + Math.sin(a) * r), c = [0xe23b4e, 0x8a4fd0, 0xff8a1f][bugs.length % 3]; box(g, .6, .36, .8, c, 0, .34, 0, .2); box(g, .44, .3, .3, 0x2a1f3d, 0, .34, .5); for (const s of [-1, 1]) { box(g, .1, .1, .05, 0xffffff, s * .12, .42, .66, .6); for (const z of [-.25, 0, .25]) box(g, .3, .07, .07, 0x2a1f3d, s * .42, .15, z); } bugs.push({ g, a: rnd(0, 6.3), sp: rnd(2.4, 4.2) }); }
function squash(b) { const p = b.g.position.clone(); scene.remove(b.g); bugs.splice(bugs.indexOf(b), 1); burst(p.setY(p.y + .4), [0xa6f04a, 0xe23b4e], 22, 6, .18); A.sfx('squash'); const l = label(names[game.n % names.length] + ' fixed', .5); l.position.copy(p); scene.add(l); floats.push({ l, t: 1.1 }); game.n++; addBug(); }
const floats = [];
function endGame() { const n = game.n; game = null; bugs.splice(0).forEach(b => scene.remove(b.g)); $('#game').hidden = true; A.sfx('win'); burst(tmp.copy(P.p).setY(P.p.y + 3), party, 90, 9, .2, 2, 9); let best = 0; try { best = +localStorage.bugBest || 0; if (n > best) localStorage.bugBest = n; } catch { } show(`<h2>${n} bugs squashed</h2><p class="k">${n > best ? 'New best score on this device' : 'Your best is ' + best}</p><p>${n < 15 ? 'Not bad. Ring the bell to try again.' : 'You would be great in a code review.'}</p>`); }
function use(t) { if (t.off?.(t)) return; hero.rotation.y = P.yaw = Math.atan2(t.pos.x - P.p.x, t.pos.z - P.p.z); swing = .3; t.act(t); }
let swing = 0;

/* ---------- controls ---------- */
const pal = [['Hammer'], ['Honey stone', B.honey], ['Clay', B.clay], ['Teal', B.teal], ['Sun', B.sun], ['Blush', B.blush], ['Navy', B.navy], ['Lamp', B.lamp]];
$('#bar').innerHTML = pal.map((p, i) => `<button aria-label="${p[0]}" title="${p[0]}">${p[1] ? `<i style="--c:#${V.colorOf(p[1]).toString(16).padStart(6, '0')}"></i>` : '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M12 12l4 4-10 10-4-4z" fill="#a8664a"/><path d="M9 7l6-5 11 11-5 6z" fill="#2a1f3d"/></svg>'}<small>${i + 1}</small></button>`).join('');
const slots = [...$('#bar').children]; function pick(i) { slot = i; slots.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); } slots.forEach((b, i) => b.onclick = () => { pick(i); A.sfx('click'); }); pick(0);
const title = { plaza: 'Plaza', projects: 'Projects', skills: 'Skills', education: 'Education', open: 'Open source', trophies: 'Trophies', bugs: 'Bug hunt', blast: 'Blast range', contact: 'Contact' };
$('#places').innerHTML = Object.entries(title).map(([k, t]) => `<button data-k="${k}">${t}</button>`).join(''); $('#places').onclick = e => { const k = e.target.dataset?.k; if (k) warp(k); };
$('#keys').textContent = 'WASD to walk, Space to jump, drag to look, click to hammer or build, E to use';
const setNight = n => { nightTo = n; $('#bNight').textContent = n ? 'Day' : 'Night'; $('#bNight').setAttribute('aria-pressed', !!n); };
$('#bNight').onclick = () => { setNight(nightTo ? 0 : 1); A.sfx('click'); }; $('#bSound').onclick = e => { const on = A.toggle(); e.target.textContent = on ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', on); };
$('#bReset').onclick = () => { for (const [k, v] of edits) { const [x, y, z] = k.split(',').map(Number); V.edit(x, y, z, v); } edits.clear(); V.flush(); if (hits(P.p.x, P.p.y, P.p.z)) warp('plaza'); toast('World rebuilt, good as new.'); A.sfx('chest'); };
function enter() { if (playing) return; playing = true; document.body.classList.remove('intro'); A.start(); A.sfx('win'); yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); speak(tips.plaza[0], 9); $('#view').tabIndex = 0; $('#view').focus(); } $('#enter').onclick = enter;
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), typing = e.target.closest?.('a,button'); if (quick) { if (k === 'escape') $('#back').click(); return; } if (!playing) return; if (k === ' ' && typing) return; keys[k] = true; if (k === ' ' || k.startsWith('arrow')) e.preventDefault(); if (e.repeat) return; if (k === ' ') jump(); if (k === 'escape') hide(); if (k === 'e' && target) use(target); if (k === 'n') $('#bNight').click(); if (+k >= 1 && +k <= 8) pick(k - 1); });
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const view = $('#view'), ptr = new T.Vector2(9, 9), ray = new T.Raycaster(), held = new Map(); let pinch = 0;
const setPtr = e => ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
view.onpointerdown = e => { view.setPointerCapture(e.pointerId); held.set(e.pointerId, { x: e.clientX, y: e.clientY, far: 0 }); setPtr(e); };
view.onpointermove = e => { setPtr(e); const h = held.get(e.pointerId); if (!h || !playing) return; const dx = e.clientX - h.x, dy = e.clientY - h.y; h.x = e.clientX; h.y = e.clientY; h.far += Math.abs(dx) + Math.abs(dy); if (held.size === 2) { const [a, b] = [...held.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom = clamp(zoom * pinch / d, 4, 18); pinch = d; return; } if (h.far > 6) { yaw -= dx * .0055; pitch = clamp(pitch + dy * .0045, -.45, 1.4); } };
view.onpointerup = view.onpointercancel = e => { const h = held.get(e.pointerId); held.delete(e.pointerId); pinch = 0; if (h && h.far < 7 && playing && e.type === 'pointerup') { setPtr(e); tap(e.button === 2); } }; view.oncontextmenu = e => e.preventDefault();
view.addEventListener('wheel', e => { zoom = clamp(zoom * (1 + e.deltaY * .001), 4, 18); }, { passive: true });
$('#jump').onpointerdown = e => { e.preventDefault(); jump(); };
{ const s = $('#stick'), i = s.firstChild, mv = e => { const r = s.getBoundingClientRect(); let x = (e.clientX - r.left) / 58 - 1, y = (e.clientY - r.top) / 58 - 1; const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; i.style.transform = `translate(${stick.x * 34}px,${stick.y * 34}px)`; }; s.onpointerdown = e => { s.setPointerCapture(e.pointerId); mv(e); }; s.onpointermove = e => { if (s.hasPointerCapture(e.pointerId)) mv(e); }; s.onpointerup = s.onpointercancel = () => { stick.x = stick.y = 0; i.style.transform = ''; }; }
const edits = new Map(), ring = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.02, 1.02, 1.02)), new T.LineBasicMaterial({ color: 0x2a1f3d })); scene.add(ring);
function pickBlock() { ray.setFromCamera(ptr, cam); const h = V.cast(ray.ray.origin, ray.ray.direction, 60); return h && tmp.set(h.x + .5, h.y + .5, h.z + .5).distanceTo(P.p) < (slot ? 9 : 45) ? h : null; }
function change(x, y, z, v) { const k = x + ',' + y + ',' + z; if (!edits.has(k)) edits.set(k, V.get(x, y, z)); V.edit(x, y, z, v); V.flush(); }
function tap(build) {
  if (P.mode !== 'walk') return; ray.setFromCamera(ptr, cam); const hit = V.cast(ray.ray.origin, ray.ray.direction, 60), wall = hit ? hit.dist : 60;
  if (game) { const b = bugs.map(b => [b, ray.ray.distanceToPoint(tmp.copy(b.g.position).setY(b.g.position.y + .35))]).filter(x => x[1] < .6).sort((a, b) => a[1] - b[1])[0]; if (b) return squash(b[0]); }
  const o = ray.intersectObjects(things.map(t => t.g), true)[0]; if (o && o.distance < wall + .5) { let g = o.object; while (g && !g.userData.t) g = g.parent; if (g && g.userData.t.pos.distanceTo(P.p) < 16) return use(g.userData.t); }
  const h = pickBlock(); if (!h) return; swing = .3; const s = build && !slot ? 1 : slot;
  if (!s) { change(h.x, h.y, h.z, 0); burst(v3(h.x + .5, h.y + .5, h.z + .5), V.colorOf(h.v), 16, 4.5, .24); A.sfx('hit'); }
  else if (!V.get(h.px, h.py, h.pz)) { change(h.px, h.py, h.pz, pal[s][1]); if (hits(P.p.x, P.p.y, P.p.z)) { if (!hits(P.p.x, P.p.y + 1.01, P.p.z)) P.p.y = Math.floor(P.p.y) + 1.01; else { change(h.px, h.py, h.pz, 0); return; } } A.sfx('put'); }
}

/* ---------- every frame ---------- */
let target = null, stepT = 0, tipI = 0;
const mix = (o, a, b, n) => o.copy(col.set(a)).lerp(new T.Color(b), n);
function light() {
  const n = night; mix(skyU.top.value, 0x2f8fd8, 0x141238, n); mix(skyU.low.value, 0xffe3b0, 0x7a4a86, n); mix(skyU.sunCol.value, 0xffe08a, 0xcdd6ff, n); scene.fog.color.copy(skyU.low.value).lerp(skyU.top.value, .25);
  mix(hemi.color, 0xe4f2ff, 0x6a6cc0, n); mix(hemi.groundColor, 0xc98a8a, 0x3a2a5a, n); hemi.intensity = 1.75 - n * .25; glowBot.intensity = n * 14; mix(sun.color, 0xffe2b0, 0x98a8ff, n); sun.intensity = 2.5 - n * 1.9; stars.material.opacity = n; lamps.forEach(l => l.intensity = n * 60); mix(clouds.material.color, 0xffffff, 0x6a5a9a, n); mix(clouds.material.emissive, 0xffe0c8, 0x3a2a60, n);
}
function move(dt) {
  let ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + stick.x, iz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0) + stick.y; const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
  const sp = keys.shift ? 9.5 : 6.6, wx = (ix * Math.cos(yaw) + iz * Math.sin(yaw)) * sp, wz = (-ix * Math.sin(yaw) + iz * Math.cos(yaw)) * sp;
  if (!P.fly) { const k = Math.min(1, dt * (P.ground ? 14 : 6)); P.v.x += (wx - P.v.x) * k; P.v.z += (wz - P.v.z) * k; if (!held.size) yaw -= ix * dt * .7; } else P.flyT += dt;
  if (l > .1 && !P.fly) P.yaw = Math.atan2(wx, wz); else if (P.fly) P.yaw = Math.atan2(P.v.x, P.v.z);
  P.v.y -= g0 * dt; if (P.glide) P.v.y = Math.max(P.v.y, -7);
  const n = Math.ceil(Math.max(Math.abs(P.v.x), Math.abs(P.v.y), Math.abs(P.v.z)) * dt / .3) || 1, h = dt / n; const was = P.ground; P.ground = false;
  for (let i = 0; i < n; i++) {
    for (const a of ['x', 'z']) { const o = P.p[a]; P.p[a] += P.v[a] * h; if (hits(P.p.x, P.p.y, P.p.z)) { if (was && !hits(P.p.x, P.p.y + 1.02, P.p.z)) { P.p[a] = o; P.v.y = 7.7; } else { P.p[a] = o; P.v[a] = 0; } } }
    const o = P.p.y; P.p.y += P.v.y * h; if (hits(P.p.x, P.p.y, P.p.z)) { if (P.v.y < 0) { P.p.y = Math.max(P.p.y, Math.floor(P.p.y) + 1.001); if (hits(P.p.x, P.p.y, P.p.z)) P.p.y = o; if (P.v.y < -14) burst(P.p, 0xf7e2b8, 12, 4, .16, .5); P.ground = true; P.jumps = 0; if (P.fly && P.flyT > .2) P.fly = false; if (P.glide) { P.glide = false; chute.visible = false; } } else P.p.y = o; P.v.y = 0; }
  }
  if (P.ground && l > .1) { stepT -= dt; if (stepT < 0) { stepT = .3; A.sfx('step'); } }
  if (P.ground) for (const d of pads) if (Math.abs(P.p.x - d.x) < 1.1 && Math.abs(P.p.z - d.z) < 1.1 && Math.abs(P.p.y - d.y) < .6) { fling(d.to); break; }
  if (P.p.y < -22) { P.p.set(C + .5, G + 26, C + 11.5); P.v.set(0, 0, 0); P.fly = false; P.glide = chute.visible = true; speak('Caught you! Mind the edge.', 5); A.sfx('jump'); }
}
function tick(dt) {
  time += dt; night += (nightTo - night) * Math.min(1, dt * 1.6); light();
  if (P.mode === 'walk' && playing) move(dt);
  else if (P.mode === 'warp') { P.t = Math.min(1, P.t + dt / 1.5); const e = P.t * P.t * (3 - 2 * P.t); P.p.lerpVectors(P.from, P.to, e); P.p.y += Math.sin(P.t * Math.PI) * 17; yaw = P.y0 + (P.y1 - P.y0) * e; pitch += (P.pit - pitch) * dt * 3; P.yaw = Math.atan2(P.to.x - P.from.x, P.to.z - P.from.z); bit(P.p, v3(rnd(-1, 1), 0, rnd(-1, 1)), party[Math.floor(time * 30) % 6], .22, .8, 2); if (P.t === 1) { P.mode = 'walk'; P.v.set(0, 0, 0); P.ground = true; P.yaw = yaw + Math.PI; A.sfx('put'); burst(P.p, 0xffffff, 16, 5, .16, .5); } }
  else if (P.mode === 'ride') {
    P.t += dt; const t = P.t, u = Math.max(0, t - 1.2); rocket.position.y = G + 1 + (t < 1.2 ? Math.abs(Math.sin(t * 40)) * .05 : u * u * 3.2); P.p.set(rx + .5, rocket.position.y + 2, rz + .5); shake = calm ? 0 : .22; for (let i = 0; i < 5; i++) bit(tmp.set(rx + .5 + rnd(-.7, .7), rocket.position.y + .3, rz + .5 + rnd(-.7, .7)), v3(rnd(-3, 3), -rnd(6, 14), rnd(-3, 3)), [0xffdf7a, 0xff7a3c, 0xffffff, 0xdf5f3b][i % 4], rnd(.3, .7), .9, 0); yaw += dt * .35; pitch += (.75 - pitch) * dt;
    if (t > 5.6) { for (let k = 0; k < 6; k++) setTimeout(() => { burst(v3(rx + rnd(-16, 16), P.p.y + rnd(2, 12), rz + rnd(-16, 16)), [party[k], 0xffffff], 90, 15, .45, 2, 5); A.sfx('pop'); }, k * 330); burst(P.p, party, 120, 16, .5, 2, 4); rocket.position.y = G + 1; P.p.x -= 5; Object.assign(P, { mode: 'walk', glide: true, fly: false, ground: false }); P.v.set(0, 0, 0); hero.visible = chute.visible = true; toast('Thanks for flying with me. Now send that email!'); speak('What a view!', 5); }
  }
  // hero
  hero.position.copy(P.p); hero.rotation.y += Math.atan2(Math.sin(P.yaw - hero.rotation.y), Math.cos(P.yaw - hero.rotation.y)) * Math.min(1, dt * 12); const sp = Math.hypot(P.v.x, P.v.z), w = P.mode === 'warp' || !P.ground ? .9 : Math.sin(time * 12) * Math.min(1, sp / 5) * .85, air = P.mode === 'warp' || !P.ground; swing = Math.max(0, swing - dt);
  limb.l1.rotation.x = w; limb['l-1'].rotation.x = -w * (air ? .4 : 1); limb.a1.rotation.x = P.glide ? -2.9 : air ? -2.4 : -w; limb['a-1'].rotation.x = swing ? -Math.sin(swing / .3 * Math.PI) * 2.2 : P.glide ? -2.9 : air ? -2.4 : w; if (!playing) limb.a1.rotation.x = -2.8 + Math.sin(time * 6) * .3; limb.head.rotation.y = playing ? 0 : Math.sin(time) * .2;
  // helper
  tmp.set(P.p.x + Math.cos(yaw) * 1.5, P.p.y + 2 + Math.sin(time * 2) * .16, P.p.z - Math.sin(yaw) * 1.5); bot.position.lerp(tmp, Math.min(1, dt * 4)); bot.rotation.y = Math.atan2(cam.position.x - bot.position.x, cam.position.z - bot.position.z); const bl = time % 3.4 < .12 ? .1 : 1; eyes.forEach(e => e.scale.y = .12 * bl); fins.forEach((f, i) => f.rotation.x = Math.sin(time * 9 + i) * .4);
  things.forEach(t => t.tick?.(t, dt)); mangoes.forEach((m, i) => { m.g.rotation.y += dt * 2; m.g.position.y = m.y + Math.sin(time * 2 + i) * .15; });
  for (const m of mangoes) if (m.g.visible && playing && m.g.position.distanceTo(tmp.copy(P.p).setY(P.p.y + 1)) < 1.5) { m.g.visible = false; got++; A.sfx('crystal'); burst(m.g.position, [0xffa51f, 0xffdf7a], 40, 6); $('#qm').textContent = got + ' of 5 mangoes'; if (got === 5) { disco = 40; setNight(1); toast('All five mangoes! Party mode is on.'); A.sfx('win'); } else toast(`Mango ${got} of 5`); }
  if (disco > 0) { disco -= dt; V.mat.color.setHSL(time * .35 % 1, .75, .72); V.glowMat.color.setHSL(time * .8 % 1, .9, .7); if (Math.random() < .12) burst(v3(P.p.x + rnd(-14, 14), P.p.y + rnd(6, 13), P.p.z + rnd(-14, 14)), party, 24, 7, .25, 1.5, 6); if (disco <= 0) { V.mat.color.set(0xffffff); V.glowMat.color.set(0xffffff); } }
  for (const f of fruits) if (f.down) { f.down -= dt; if (f.wait > 0) f.wait -= dt; else { const floor = isles.open[2] + 1.18; f.v -= 20 * dt; f.g.position.y += f.v * dt; if (f.g.position.y < floor) { f.g.position.y = floor; f.v *= -.55; } } if (f.down <= 0) { f.down = 0; f.g.position.y = f.y; } f.g.rotation.x += f.v * dt; }
  if (game) { game.t -= dt; $('#game').textContent = `${Math.max(0, Math.ceil(game.t))} s, ${game.n} squashed`; const [cx, cz, y0] = isles.bugs; for (const b of [...bugs]) { const p = b.g.position; if (Math.random() < dt * 1.4) b.a += rnd(-1.4, 1.4); if (Math.hypot(p.x - cx - .5, p.z - cz - .5) > 7) b.a = Math.atan2(cx + .5 - p.x, cz + .5 - p.z) + rnd(-.5, .5); p.x += Math.sin(b.a) * b.sp * dt; p.z += Math.cos(b.a) * b.sp * dt; p.y = y0 + 1 + Math.abs(Math.sin(time * 16 + b.sp)) * .08; b.g.rotation.y = b.a; if (Math.hypot(p.x - P.p.x, p.z - P.p.z) < .85 && Math.abs(p.y - P.p.y) < 1.4) squash(b); } if (game.t <= 0) endGame(); }
  for (let i = floats.length; i--;) { const f = floats[i]; f.t -= dt; f.l.position.y += dt * 1.8; if (f.t <= 0) { scene.remove(f.l); f.l.material.map.dispose(); f.l.material.dispose(); floats.splice(i, 1); } }
  for (let i = mend.length; i--;) { const m = mend[i]; m.t -= dt; if (m.t <= 0) { for (let k = 0; k < 6 && m.saved.length; k++) { const [x, y, z, v] = m.saved.shift(); if (!V.get(x, y, z)) V.edit(x, y, z, v); } if (hits(P.p.x, P.p.y, P.p.z)) P.p.y += 1.01; if (!m.saved.length) mend.splice(i, 1); } } V.flush();
  for (let i = 0; i < MAX; i++) { const o = pool[i]; if (o.l <= 0) continue; o.l -= dt; o.v.y -= o.g * dt; o.p.addScaledVector(o.v, dt); const s = o.l > 0 ? o.s * Math.min(1, o.l / o.m * 2) : 0; qt.set(Math.sin(o.l * 5), Math.cos(o.l * 4), .3, 1).normalize(); bits.setMatrixAt(i, m4.compose(o.p, qt, tmp.setScalar(s))); } bits.instanceMatrix.needsUpdate = true;
  puffs.forEach((p, i) => { p[0] += dt * .7; if (p[0] > C + 170) p[0] -= 340; clouds.setMatrixAt(i, m4.makeScale(p[3], p[4], p[5]).setPosition(p[0], p[1], p[2])); }); clouds.instanceMatrix.needsUpdate = true;
  // where am I
  if (playing) { let z = zone, best = 17; for (const k in isles) { const d = Math.hypot(P.p.x - isles[k][0], P.p.z - isles[k][1]); if (d < best) { best = d; z = k; } } if (z !== zone && P.mode === 'walk' && (P.ground || !zone)) { zone = z; document.querySelectorAll('#places button').forEach(b => { b.classList.toggle('here', b.dataset.k === z); if (b.dataset.k === z) b.parentElement.scrollTo({ left: b.offsetLeft - 60 }); }); const n = found.size; if (!['plaza', 'blast', 'bugs'].includes(z)) found.add(z); if (found.size > n) { $('#qn').textContent = `${found.size} of 6 places found`; if (found.size === 6) { toast('You have seen everything. Now board the rocket!'); A.sfx('win'); } } if (time > 6 || z !== 'plaza') speak(tips[z][0], 7); } sayT -= dt; if (sayT < 0) { say = null; if (sayT < -22) { tipI++; speak(tips[zone || 'plaza'][tipI % tips[zone || 'plaza'].length]); } } }
  // camera
  if (!playing) { yaw = calm ? .5 : .5 + Math.sin(time * .12) * .55; tmp.set(C, G + 11, C - 1); cam.position.set(tmp.x + Math.sin(yaw) * 42, G + 15, tmp.z + Math.cos(yaw) * 42); cam.lookAt(tmp); }
  else { const eye = v3(P.p.x, P.p.y + 1.7, P.p.z), d = v3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); let far = P.mode === 'walk' ? zoom : zoom + 7; if (P.mode === 'walk') { const h = V.cast(eye, d, far); if (h) far = Math.max(1.2, h.dist - .35); } camD += (far - camD) * Math.min(1, dt * (far < camD ? 18 : 4)); tmp.copy(eye).addScaledVector(d, camD); cam.position.lerp(tmp, calm ? 1 : Math.min(1, dt * 16)); if (shake > 0) { shake = Math.max(0, shake - dt); cam.position.x += rnd(-.3, .3) * shake; cam.position.y += rnd(-.3, .3) * shake; } cam.lookAt(eye); hero.visible = P.mode !== 'ride' && camD > 1.5; }
  sky.position.copy(cam.position); stars.position.copy(cam.position); const f = playing ? P.p : tmp.set(C, G, C); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(v3(.55, .85, .5), 70); near.forEach(([s, r]) => s.visible = s.position.distanceTo(P.p) < r);
  hud();
}
let camD = 8;
const scr = p => { tmp.copy(p).project(cam); return [clamp((tmp.x + 1) / 2 * innerWidth, 90, innerWidth - 90), clamp((1 - tmp.y) / 2 * innerHeight, 130, innerHeight - 150), tmp.z < 1]; };
function hud() {
  target = null; if (playing && P.mode === 'walk') { let b = 1e9; for (const t of things) { const d = Math.hypot(t.pos.x - P.p.x, t.pos.z - P.p.z); if (d < t.r && d < b && Math.abs(t.pos.y - P.p.y) < 3 && !t.off?.(t)) { b = d; target = t; } } }
  const a = $('#act'); a.hidden = !target || !panel.hidden && innerWidth < 640; if (target) { const h = `${target.verb} ${target.name}<kbd>E</kbd>`; if (a.dataset.h !== h) { a.innerHTML = a.dataset.h = h; } const [x, y] = scr(v3(target.pos.x, Math.min(target.pos.y + .4, P.p.y + 1), target.pos.z)); a.style.left = x + 'px'; a.style.top = y + 46 + 'px'; }
  const u = $('#bub'); u.hidden = !say || !playing || P.mode === 'ride'; if (!u.hidden) { if (u.textContent !== say) u.textContent = say; const [x, y] = scr(bot.position); u.style.transform = `translate(${Math.min(x + 18, innerWidth - 245)}px,${y - 30}px) translateY(-100%)`; }
  const h = playing && !touch && !held.size && P.mode === 'walk' ? pickBlock() : null; ring.visible = !!h; if (h) slot ? ring.position.set(h.px + .5, h.py + .5, h.pz + .5) : ring.position.set(h.x + .5, h.y + .5, h.z + .5);
}
$('#act').onclick = () => target && use(target); $('#qn').textContent = '0 of 6 places found';
function size() { gl.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 1.75)); gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 74 : 58; cam.updateProjectionMatrix(); } addEventListener('resize', size); size();
let last = 0; gl.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (quick) return; tick(dt); gl.render(scene, cam); });
if (location.hash === '#quick') setQuick(true);
window.world = { P, V, warp, enter, things, tick, gl, scene, cam, mangoes, bugs, use, look: (y, p) => { yaw = y; pitch = p; }, state: () => ({ zone, game, night, disco, got, found: [...found], target: target?.name, calls: gl.info.render.calls, tris: gl.info.render.triangles }) };
