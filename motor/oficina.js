// oficina.js — ferramentas para montar peças de qualquer assunto: caixa chanfrada, tubo, fio, parafuso, chip, adesivo...
import * as THREE from '../vendor/three/three.module.js';
import { pincel, outraPeca, cor, BRILHO } from './tinta.js';
export { THREE, pincel, outraPeca, cor, BRILHO };

export function sorteio(s) { let a = (s >>> 0) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const limita = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const suave = (k) => { k = limita(k); return k * k * k * (k * (k * 6 - 15) + 10); };
export const trecho = (t, a, b) => limita((t - a) / (b - a));
export const passa = (t, a, b) => suave(trecho(t, a, b));
export const mola = (k) => { k = limita(k); return k === 0 ? 0 : k === 1 ? 1 : 1 + Math.pow(2, -9 * k) * Math.sin((k * 9 - 0.75) * (2 * Math.PI / 3)); };

export function malha(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, o.mesma ? mat : outraPeca(mat)); if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  if (o.em) o.em.add(m); if (o.nome) m.name = o.nome; if (o.semSombra) m.userData.semSombra = true; return m;
}
export function grupo(em, p, r) { const g = new THREE.Group(); if (p) g.position.set(...p); if (r) g.rotation.set(...r); if (em) em.add(g); return g; }

export function formaRet(w, h, r) { const s = new THREE.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; }
// normais suaves onde a dobra é pequena, vincadas onde é grande
export function vinca(g, graus = 32) { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = p.count, lim = Math.cos(graus * Math.PI / 180), F = [], mapa = new Map(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const f = b.clone().sub(a).cross(c.clone().sub(a)); const ar = f.length(); F.push([ar ? f.divideScalar(ar) : V(0, 1, 0), ar]); } const ch = i => `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`; for (let i = 0; i < n; i++) { const k = ch(i); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(Math.floor(i / 3)); } const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = F[Math.floor(i / 3)][0], s = V(0, 0, 0); for (const j of mapa.get(ch(i))) if (F[j][0].dot(f) > lim) s.addScaledVector(F[j][0], F[j][1]); if (s.lengthSq() < 1e-18) s.copy(f); s.normalize(); N[i * 3] = s.x; N[i * 3 + 1] = s.y; N[i * 3 + 2] = s.z; } g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g; }
// chapa deitada: forma no plano xz, espessura em y (base em y=0), com chanfro
export function chapa(forma, esp, ch = 0.012, seg = 24) { const g = new THREE.ExtrudeGeometry(forma, { depth: Math.max(1e-4, esp - ch * 2), bevelEnabled: ch > 0, bevelThickness: ch, bevelSize: ch, bevelOffset: -ch, bevelSegments: 3, curveSegments: seg }); g.translate(0, 0, ch); g.rotateX(-Math.PI / 2); return vinca(g, 40); }
export function caixa(w, h, d, r = 0.02, ch = null) { const c = ch ?? Math.min(r, h * 0.3); const g = chapa(formaRet(w, d, r), h, c, 6); g.translate(0, -h / 2, 0); return g; }
export const cil = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n, 1);
export function torno(pts, n = 56) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n); }
export function cilCh(r, h, ch = 0.01, n = 48) { const g = torno([[0, -h / 2], [r - ch, -h / 2], [r - ch, -h / 2], [r, -h / 2 + ch], [r, -h / 2 + ch], [r, h / 2 - ch], [r, h / 2 - ch], [r - ch, h / 2], [r - ch, h / 2], [0, h / 2]], n); return g; }
export function fio(pts, r = 0.012, n = 40) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), false, 'catmullrom', 0.5), n, r, 8, false); }

export function papel(l, a, pinta) { const c = document.createElement('canvas'); c.width = l; c.height = a; const x = c.getContext('2d'); pinta(x, l, a); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
// adesivo: um desenho colado numa peça (some onde o papel é transparente)
export function adesivo(mapa, w, h, o = {}) {
  const m = new THREE.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: o.dupla ? THREE.DoubleSide : THREE.FrontSide });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); if (o.p) p.position.set(...o.p); if (o.r) p.rotation.set(...o.r); p.layers.set(BRILHO); if (o.em) o.em.add(p); return p;
}
export function vidro(geo, c, op, o = {}) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cor(c), transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, map: o.mapa || null, blending: o.soma ? THREE.AdditiveBlending : THREE.NormalBlending })); m.layers.set(BRILHO); if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.em) o.em.add(m); m.renderOrder = o.ordem || 0; return m; }

export const MAT = {
  mesa: pincel({ cor: '#d58a45', cor2: '#93501f', cor3: '#cc8442', estampa: 'madeira', esc: 1.7, veio: 4.2, forca: 0.78 }),
  clara: pincel({ cor: '#e9c88e', cor2: '#b98a4c', cor3: '#e2bd80', estampa: 'madeira', esc: 2.4, veio: 5.2, forca: 0.45 }),
  metal: pincel({ cor: '#b9c0cb', metal: 0.85, brilho: 0.7 }),
  aco: pincel({ cor: '#d9dee6', metal: 0.9, brilho: 0.8 }),
  latao: pincel({ cor: '#d8ac45', metal: 0.75, brilho: 0.8 }),
  cobre: pincel({ cor: '#dd7a3e', brilho: 0.75, tom: 0.2 }),
  preto: pincel({ cor: '#34363f', brilho: 0.75, metal: 0.35 }),
  pretoFosco: pincel({ cor: '#33353d', brilho: 0.25 }),
  pretoLustro: pincel({ cor: '#41444f', brilho: 0.9, metal: 1 }),
  cinza: pincel({ cor: '#a9aeb8', brilho: 0.45 }),
  cinzaEsc: pincel({ cor: '#6b7079', brilho: 0.45 }),
  branco: pincel({ cor: '#f3f1ea', brilho: 0.3 }),
  vermelho: pincel({ cor: '#dd3f3a', brilho: 0.55 }), azul: pincel({ cor: '#3565d6', brilho: 0.6 }), amarelo: pincel({ cor: '#facc15', brilho: 0.5 }), laranja: pincel({ cor: '#f58a2c', brilho: 0.5 }),
  verdePlaca: pincel({ cor: '#1f8a5a', brilho: 0.35 }), ouro: pincel({ cor: '#efc04a', brilho: 0.8, metal: 0.4 }), prata: pincel({ cor: '#cfd5de', brilho: 0.7, metal: 0.4 }),
};

export function parafuso(em, p, r = 0.025, mat = MAT.aco) { const g = grupo(em, p); malha(cilCh(r, r * 0.7, r * 0.2, 20), mat, { em: g }); malha(new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 0.1, 6), MAT.pretoFosco, { em: g, p: [0, r * 0.36, 0], mesma: true }); return g; }
export function chip(em, p, w, d, h, pinos, rotulo) {
  const g = grupo(em, p); malha(caixa(w, h, d, 0.008), MAT.pretoFosco, { em: g, p: [0, h / 2, 0] });
  const lado = (n, f) => { for (let i = 0; i < n; i++) f((i + 0.5) / n - 0.5); }; const pm = outraPeca(MAT.prata);
  const pg = new THREE.BoxGeometry(0.5, 1, 1);
  if (pinos) { lado(pinos, k => { for (const s of [-1, 1]) { malha(new THREE.BoxGeometry(w / pinos * 0.5, h * 0.4, 0.03), pm, { em: g, mesma: true, p: [k * w * 0.94, h * 0.2, s * (d / 2 + 0.012)] }); malha(new THREE.BoxGeometry(0.03, h * 0.4, d / pinos * 0.5), pm, { em: g, mesma: true, p: [s * (w / 2 + 0.012), h * 0.2, k * d * 0.94] }); } }); }
  if (rotulo) adesivo(papel(256, 256, (x) => { x.fillStyle = '#e8ebf2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${rotulo.length > 4 ? 52 : 84}px Sora,Inter,Arial`; x.fillText(rotulo, 128, 118); x.beginPath(); x.arc(38, 218, 13, 0, 7); x.fill(); x.fillRect(84, 172, 88, 8); }), w * 0.9, d * 0.9, { em: g, p: [0, h + 0.002, 0], r: [-Math.PI / 2, 0, 0] });
  return g;
}
// placa de circuito: base, trilhas desenhadas, furos e pecinhas soldadas
export function placa(em, w, d, o = {}) {
  const g = grupo(em, o.p), esp = o.esp || 0.035, c = o.cor || '#1f8a5a', tr = o.trilha || '#57c08c', R = sorteio(o.sem || 5);
  const f = formaRet(w, d, o.r ?? 0.06); const fx = w / 2 - 0.06, fz = d / 2 - 0.06;
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const h = new THREE.Path(); h.absarc(a * fx, b * fz, 0.024, 0, Math.PI * 2, true); f.holes.push(h); }
  malha(chapa(f, esp, 0.006, 12), pincel({ cor: c, brilho: 0.3 }), { em: g });
  for (const a of [-1, 1]) for (const b of [-1, 1]) malha(new THREE.TorusGeometry(0.033, 0.009, 6, 24), MAT.ouro, { em: g, p: [a * fx, esp, b * fz], r: [Math.PI / 2, 0, 0], mesma: true });
  adesivo(papel(1024, Math.round(1024 * d / w), (x, L, A) => {
    x.lineCap = x.lineJoin = 'round'; const m = L / w, c0 = [L / 2, A / 2];
    for (let k = 0; k < 8; k++) { const q = Math.floor(k / 2) * Math.PI / 2, lado = k % 2 ? 1 : -1, nn = 4 + Math.floor(R() * 2); for (let i = 0; i < nn; i++) { const P = (u, v) => [c0[0] + Math.cos(q) * u - Math.sin(q) * v, c0[1] + Math.sin(q) * u + Math.cos(q) * v]; const v0 = lado * (i + 0.6) * 0.0165 * m, r0 = 0.1 * m, r1 = (0.15 + 0.013 * (nn - i)) * m, ab = (0.05 + 0.005 * k) * m, r2 = r1 + ab, fim = Math.min(0.27, 0.215 + 0.018 * i) * m; x.strokeStyle = tr; x.lineWidth = 5; x.beginPath(); x.moveTo(...P(r0, v0)); x.lineTo(...P(r1, v0)); x.lineTo(...P(Math.min(r2, fim), v0 + lado * (Math.min(r2, fim) - r1))); x.lineTo(...P(fim, v0 + lado * (Math.min(r2, fim) - r1))); x.stroke(); const z = P(fim, v0 + lado * (Math.min(r2, fim) - r1)); x.fillStyle = '#f0c55a'; x.beginPath(); x.arc(z[0], z[1], 8, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(z[0], z[1], 3.4, 0, 7); x.fill(); } }
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 4; x.strokeRect(c0[0] - 0.135 * m, c0[1] - 0.135 * m, 0.27 * m, 0.27 * m);
  }), w, d, { em: g, p: [0, esp + 0.0015, 0], r: [-Math.PI / 2, 0, 0] });
  const mins = [MAT.cinzaEsc, MAT.pretoFosco, MAT.branco, MAT.latao].map(m => outraPeca(m));
  const postas = []; for (let i = 0; i < (o.miudezas ?? 26); i++) { const a = (R() - 0.5) * (w - 0.16), b = (R() - 0.5) * (d - 0.16); if (o.livre && o.livre.some(q => Math.abs(a - q[0]) < q[2] / 2 + 0.03 && Math.abs(b - q[1]) < q[3] / 2 + 0.03)) continue; if (Math.abs(a) > w / 2 - 0.11 && Math.abs(b) > d / 2 - 0.11) continue; if (postas.some(q => Math.hypot(a - q[0], b - q[1]) < 0.062)) continue; postas.push([a, b]); const v = R() > 0.5, l = 0.026 + R() * 0.018; malha(new THREE.BoxGeometry(v ? l : l * 0.55, 0.018, v ? l * 0.55 : l), mins[Math.floor(R() * 4)], { em: g, mesma: true, p: [a, esp + 0.009, b] }); for (const s of [-1, 1]) malha(new THREE.BoxGeometry(v ? 0.007 : l * 0.57, 0.02, v ? l * 0.57 : 0.007), MAT.prata, { em: g, mesma: true, p: [a + (v ? s * l / 2 : 0), esp + 0.009, b + (v ? 0 : s * l / 2)] }); }
  g.userData.topo = esp; return g;
}
// corpo liso por fatias: secoes = [{x, y, w, h, n}] ao longo de x (superelipse)
export function fatias(secoes, voltas = 40) {
  const pos = [], idx = [], uv = []; secoes.forEach((s, i) => { for (let j = 0; j <= voltas; j++) { const a = j / voltas * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), n = 2 / (s.n || 2.6); const z = Math.sign(c) * Math.pow(Math.abs(c), n) * s.w / 2; let y = Math.sign(q) * Math.pow(Math.abs(q), n) * s.h / 2; if (q < 0 && s.base != null) y *= s.base; pos.push(s.x, s.y + y, z + (s.z || 0)); uv.push(i / (secoes.length - 1), j / voltas); } });
  const v = voltas + 1; for (let i = 0; i < secoes.length - 1; i++) for (let j = 0; j < voltas; j++) { const a = i * v + j, b = a + v; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (const [k, inv] of [[0, 0], [secoes.length - 1, 1]]) { const s = secoes[k], c = pos.length / 3; pos.push(s.x, s.y, s.z || 0); uv.push(0, 0); for (let j = 0; j < voltas; j++) { const a = k * v + j; inv ? idx.push(c, a + 1, a) : idx.push(c, a, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function mesa(em, o = {}) { // mesa de praça: tampo em y=0, tábuas no eixo x
  const g = grupo(em, o.p), L = o.l || 5.4, n = 5, w = 0.7, R = sorteio(8);
  const tab = (l, a, d, p, r, s) => { const m = outraPeca(MAT.mesa); m.uniforms.uSem = { value: s }; m.uniforms.uCor = { value: MAT.mesa.uniforms.uCor.value.clone().multiplyScalar(0.95 + R() * 0.09) }; const x = malha(caixa(l, a, d, 0.05, 0.03), m, { em: g, p, r, mesma: true }); return x; };
  for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * (w + 0.034); tab(L, 0.15, w, [0, -0.075, z], null, i + 1.3); for (const sx of [-1, 1]) for (const q of [-0.2, 0.2]) malha(cilCh(0.03, 0.02, 0.006, 18), MAT.aco, { em: g, p: [sx * (L / 2 - 0.55), 0.006, z + q], mesma: true }); }
  for (const sx of [-1, 1]) { const x = sx * (L / 2 - 0.55); tab(n * w * 0.96, 0.24, 0.16, [x, -0.28, 0], [0, Math.PI / 2, 0], 11 + sx); for (const s of [-1, 1]) tab(3.3, 0.24, 0.16, [x + sx * 0.16, -1.55, s * 1.15], [s * 1.01, Math.PI / 2, 0], 20 + s); tab(6.6, 0.22, 0.15, [x, -1.52, 0], [0, Math.PI / 2, 0], 31 + sx); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const z = s * (2.72 + i * 0.56); tab(L, 0.14, 0.53, [0, -1.34, z], null, 40 + i + s * 3); for (const sx of [-1, 1]) for (const q of [-0.13, 0.13]) malha(cilCh(0.028, 0.02, 0.006, 16), MAT.aco, { em: g, p: [sx * (L / 2 - 0.55), -1.265, z + q], mesma: true }); }
  g.userData.chao = -2.95; return g;
}

// ---------- peça cortada ao meio, para ver por dentro (o corte fica em z = 0 e olha para +z) ----------
export function meioAnel(ri, re, h, n = 40) { const s = new THREE.Shape(); s.moveTo(re, 0); s.absarc(0, 0, re, 0, Math.PI, false); if (ri > 0) { s.lineTo(-ri, 0); s.absarc(0, 0, ri, Math.PI, 0, true); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }); g.rotateX(-Math.PI / 2); return vinca(g, 30); } // deitado no plano xz, sobe em y a partir de 0
export function perfil(pts, esp, z = 0) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth: esp, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, z); return vinca(g, 30); } // desenho no plano xy com espessura em z
export function pinta(em, pts, mat, z = 0.004) { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])))); return malha(g, mat, { em, p: [0, 0, z], semSombra: true }); } // tinta na face do corte
export const ret = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// ---------- caminho e coisas que andam nele ----------
export function caminho(pts, fechado = false, tensao = 0.35) { const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), fechado, 'catmullrom', tensao); c.arcLengthDivisions = 600; c.getLengths(); return c; }
// n bolinhas num caminho. anda(desloc, {k, de, ate, some}) põe cada uma em (i/n + desloc), só no pedaço de..ate
export function fluxo(em, curva, n, r, mat, o = {}) {
  const g = grupo(em), R = sorteio(o.sem || 3), geo = new THREE.SphereGeometry(r, 14, 10), b = [...Array(n)].map(() => { const m = malha(geo, mat, { em: g, semSombra: true }); m.userData = { semSombra: true, a: R() * 6.283, d: Math.sqrt(R()) * (o.raio || 0), v: 0.75 + R() * 0.5 }; return m; });
  g.userData.b = b; g.userData.anda = (desloc, q = {}) => { const de = q.de ?? 0, ate = q.ate ?? 1; b.forEach((m, i) => { const u = (((i / n + desloc) % 1) + 1) % 1, p = de + (ate - de) * u; m.visible = i / n < (q.k ?? 1); if (!m.visible) return; curva.getPointAt(limita(p, 0, 1), m.position); const w = m.userData; m.position.y += Math.cos(w.a) * w.d; m.position.z += Math.sin(w.a) * w.d * (o.chato ?? 1); const e = o.ponta === 0 ? 1 : Math.min(1, u * 9, (1 - u) * 9); m.scale.setScalar(Math.max(0.01, e * (q.tam ? q.tam(u, i) : w.v))); if (q.cor) q.cor(m, u); }); }; return g;
}
// correia em volta de rodas: rodas = [{x, y, r}] no plano xy. Devolve os pontos do contorno, no sentido horário visto de +z
export function contorno(rodas, n = 72) { const P = rodas.flatMap(c => [...Array(n)].map((_, i) => [c.x + c.r * Math.cos(i / n * 6.28319), c.y + c.r * Math.sin(i / n * 6.28319)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), meia = L => { const h = []; for (const p of L) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...meia(P), ...meia([...P].reverse())].reverse(); }
export function tinge(m, a, b, k) { m.material.uniforms.uCor.value.copy(cor(a)).lerp(cor(b), limita(k)); }
// mão de desenho, aberta, dedos para +x, palma para cima
export function mao(em, o = {}) { const g = grupo(em), c = pincel({ cor: o.pele || '#c98a5e', tom: 0.6 }), dedo = (x, z, l, r, ry = 0, rz = 0) => { const d = grupo(g, [x, 0, z], [0, ry, rz]); malha(new THREE.CapsuleGeometry(r, l, 8, 20), c, { em: d, mesma: true, p: [l / 2, 0, 0], r: [0, 0, Math.PI / 2] }); return d; }; malha(fatias([{ x: -0.62, y: 0, w: 0.5, h: 0.34 }, { x: -0.45, y: 0, w: 0.66, h: 0.36 }, { x: -0.15, y: 0, w: 0.92, h: 0.36 }, { x: 0.25, y: 0, w: 0.98, h: 0.33 }, { x: 0.5, y: 0, w: 0.9, h: 0.27 }, { x: 0.58, y: 0, w: 0.8, h: 0.2 }]), c, { em: g, mesma: true }); [[-0.36, 0.5, 0.1, 0.13], [-0.12, 0.64, 0.115, 0.04], [0.13, 0.6, 0.115, -0.03], [0.37, 0.42, 0.1, -0.12]].forEach(([z, l, r, a]) => dedo(0.5, z, l, r, a)); dedo(-0.18, 0.42, 0.5, 0.125, -0.85); malha(new THREE.CylinderGeometry(0.2, 0.25, 0.7, 28), c, { em: g, mesma: true, p: [-0.85, 0, 0], r: [0, 0, Math.PI / 2] }); malha(cilCh(0.33, 1.6, 0.05, 32), pincel({ cor: o.manga || '#2f7f86' }), { em: g, p: [-1.85, 0, 0], r: [0, 0, Math.PI / 2] }); return g; }
