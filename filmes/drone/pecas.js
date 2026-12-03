// pecas.js — as peças deste filme. Só aqui mora o assunto; o motor não sabe o que é um drone.
import { THREE, MAT, vinca, pincel, outraPeca, malha, grupo, chapa, caixa, cil, cilCh, torno, fio, chip, placa, adesivo, papel, parafuso, fatias, formaRet, V, vidro, sorteio, BRILHO, cor } from '../../motor/oficina.js';

export const D = 1.2, ESP = 0.1; // centro do motor até o meio; espessura da madeira
export const ANG = [1, 3, 5, 7].map(k => k * Math.PI / 4); // 0: trás-direita… braços em diagonal
export const PONTA = ANG.map(a => [Math.cos(a) * D, Math.sin(a) * D]);

// ---------- chassi em X e as sobras da tábua ----------
function canto(i) { // curva entre o braço i e o seguinte (no plano x,y do desenho)
  const pts = [], R = 0.215, v = (u) => 0.1 + 0.21 * Math.exp(-(u - 0.31) / 0.21); const lado = [];
  for (let k = 0; k <= 16; k++) { const f = k / 16 * 2.2; const u = D + R * Math.cos(f), w = R * Math.sin(f); if (u < D && w < v(u) + 0.004) break; lado.push([u, w]); }
  for (let u = D - 0.2; u > 0.315; u -= 0.03) lado.push([u, v(u)]); lado.push([0.31, 0.31]);
  const a = ANG[i], b = ANG[(i + 1) % 4]; const P = (ang, u, w) => [u * Math.cos(ang) - w * Math.sin(ang), u * Math.sin(ang) + w * Math.cos(ang)];
  lado.forEach(([u, w]) => pts.push(P(a, u, w))); lado.slice(0, -1).reverse().forEach(([u, w]) => pts.push(P(b, u, -w))); return pts;
}
export const CORTE = [0, 1, 2, 3].map(canto);
export const MEIO = (D + 0.215 + 0.09) / Math.SQRT2;
export function chassi(em) { const s = new THREE.Shape(CORTE.flatMap((c, i) => c.slice(i ? 1 : 0)).map(p => new THREE.Vector2(...p))); return malha(chapa(s, ESP, 0.016, 8), MAT.clara, { em }); }
export function sobras(em) {
  return CORTE.map((c, i) => { const a = ANG[i], b = ANG[(i + 1) % 4], q = MEIO * Math.SQRT2; const s = new THREE.Shape([...c, [Math.cos(b) * q, Math.sin(b) * q], [Math.cos(a) * q, Math.sin(a) * q]].map(p => new THREE.Vector2(...p))); const m = malha(chapa(s, ESP, 0.004, 8), MAT.clara, { em }); m.material.uniforms.uId = { value: 1990 }; m.userData.fora = [Math.cos((a + (i === 3 ? b + 2 * Math.PI : b)) / 2), Math.sin((a + (i === 3 ? b + 2 * Math.PI : b)) / 2)]; return m; });
}
export function tabua(em) { return malha(chapa(formaRet(MEIO * 2, MEIO * 2, 0.06), ESP, 0.016, 8), MAT.clara, { em }); }
export function serra(em) { // serrinha tico-tico
  const g = grupo(em); const az = pincel({ cor: '#2f6fd0', brilho: 0.6 });
  malha(caixa(0.62, 0.02, 0.26, 0.03), MAT.aco, { em: g, p: [0.1, 0.02, 0] });
  malha(fatias([{ x: -0.2, y: 0.17, w: 0.12, h: 0.2 }, { x: -0.14, y: 0.18, w: 0.21, h: 0.27 }, { x: 0.1, y: 0.2, w: 0.23, h: 0.3 }, { x: 0.36, y: 0.2, w: 0.2, h: 0.25 }, { x: 0.43, y: 0.2, w: 0.12, h: 0.16 }], 28), az, { em: g });
  malha(new THREE.TorusGeometry(0.17, 0.045, 12, 30, Math.PI), az, { em: g, p: [0.14, 0.33, 0], s: [1.15, 0.9, 1] }); malha(caixa(0.2, 0.05, 0.1, 0.02), MAT.pretoFosco, { em: g, p: [0.14, 0.48, 0] });
  for (let i = 0; i < 4; i++) malha(caixa(0.018, 0.09, 0.24, 0.006), MAT.pretoFosco, { em: g, p: [0.2 + i * 0.045, 0.2, 0], mesma: true });
  const l = malha(new THREE.BoxGeometry(0.035, 0.32, 0.01), MAT.aco, { em: g, p: [-0.12, -0.06, 0] }); g.userData.lamina = l; return g;
}

// ---------- motor sem escova, aberto por cima ----------
export const RM = 0.205;
export function motor(em, o = {}) {
  const g = grupo(em, o.p), det = o.detalhe !== false, H = 0.2;
  malha(cilCh(RM * 0.95, 0.03, 0.006), MAT.cinza, { em: g, p: [0, 0.015, 0] });
  for (let i = 0; i < 4; i++) parafuso(g, [Math.cos(i * 1.5708) * 0.15, 0.034, Math.sin(i * 1.5708) * 0.15], 0.018);
  const est = grupo(g, [0, 0.035, 0]), N = 12, bob = [];
  malha(cil(0.072, H * 0.8), MAT.cinzaEsc, { em: est, p: [0, H * 0.4, 0] });
  for (let i = 0; i < N; i++) {
    const b = grupo(est, [0, 0, 0], [0, -i / N * Math.PI * 2, 0]); const m = outraPeca(MAT.cobre), esc = outraPeca(MAT.cobre);
    const dente = malha(new THREE.BoxGeometry(0.095, H * 0.74, 0.03), MAT.cinzaEsc, { em: b, p: [0.115, H * 0.4, 0], mesma: true });
    const sap = new THREE.Shape(); sap.absarc(0, 0, 0.168, -0.22, 0.22); sap.absarc(0, 0, 0.158, 0.22, -0.22, true); malha(chapa(sap, H * 0.76, 0.002, 6), MAT.metal, { em: b, p: [0, 0.01, 0], mesma: true });
    const n = det ? 7 : 4; for (let k = 0; k < n; k++) { const r = 0.079 + k * (0.074 / (n - 1)); const larg = r * 2 * Math.tan(Math.PI / N) * 0.86; const e = 0.074 / (n - 1) * 0.96; malha(caixa(e, H * 0.8, larg, e * 0.48, e * 0.42), k % 2 ? m : esc, { em: b, p: [r, H * 0.425, 0], mesma: true }); }
    bob.push([m, esc]);
  }
  malha(torno([[0.028, 0], [0.056, 0], [0.056, H * 0.86], [0.05, H * 0.9], [0.028, H * 0.9], [0.028, 0]], 36), MAT.latao, { em: est });
  // o que gira: copo, ímãs e eixo
  const rot = grupo(g, [0, 0.045, 0]);
  malha(torno([[RM * 0.93, 0], [RM * 0.99, 0.004], [RM, 0.014], [RM, 0.03], [RM * 0.975, 0.036], [RM * 0.975, 0.046], [RM, 0.052], [RM, H * 0.86], [RM * 0.985, H * 0.93], [RM * 0.95, H * 0.95], [RM * 0.925, H * 0.93], [RM * 0.925, 0.0]], 72), MAT.pretoLustro, { em: rot });
  const ima = [outraPeca(MAT.vermelho), outraPeca(MAT.azul)], NM = 14; for (let i = 0; i < NM; i++) { const s = new THREE.Shape(), a = Math.PI / NM * 0.84; s.absarc(0, 0, RM * 0.92, -a, a); s.absarc(0, 0, RM * 0.852, a, -a, true); malha(chapa(s, H * 0.84, 0.003, 5), ima[i % 2], { em: rot, r: [0, i / NM * Math.PI * 2, 0], mesma: true }); }
  const tampa = grupo(rot, [0, H * 0.9, 0]); const ts = new THREE.Shape(); ts.absarc(0, 0, RM * 0.985, 0, Math.PI * 2); for (let i = 0; i < 6; i++) { const h = new THREE.Path(), a = i / 6 * Math.PI * 2, e = 0.36; h.absarc(0, 0, RM * 0.8, a - e, a + e); h.absarc(0, 0, RM * 0.42, a + e * 0.75, a - e * 0.75, true); ts.holes.push(h); }
  malha(chapa(ts, 0.026, 0.006, 40), MAT.pretoLustro, { em: tampa }); malha(torno([[0, 0.02], [0.07, 0.02], [0.062, 0.05], [0.045, 0.056], [0, 0.056]], 36), MAT.preto, { em: tampa });
  malha(torno([[0, 0], [0.026, 0], [0.026, 0.36], [0.02, 0.37], [0, 0.37]], 28), MAT.aco, { em: rot, p: [0, 0.02, 0] });
  g.userData = { rot, tampa, bob, topo: 0.045 + H * 0.95 + 0.03 }; return g;
}
export function acendeBobinas(m, fase, f = 1) { m.userData.bob.forEach((b, i) => { const on = f > 0 && Math.floor(fase) % 3 === i % 3 ? f : 0; b.forEach((x, k) => { x.uniforms.uCor.value.copy(cor(k ? '#dd7a3e' : '#cf6a30')).lerp(cor('#ffd93b'), on); x.uniforms.uAuto.value = on * 0.75; x.uniforms.uVivo.value = on * 0.05; }); }); }

// ---------- hélice: pá com perfil de asa, torção e ponta colorida ----------
function geoPa(mao, s0, s1, L = 0.64) {
  const pos = [], idx = [], NS = 26, NP = 20; const sec = (s) => { const c = 0.066 + 0.115 * Math.pow(Math.sin(Math.min(1, s * 1.25 + 0.06) * Math.PI * 0.62), 1.4) * (1 - 0.42 * s) - (s > 0.93 ? (s - 0.93) * 1.25 : 0); return { c: Math.max(0.016, c), t: 0.2 - 0.12 * s, a: 0.62 - 0.46 * Math.sqrt(s), sw: 0.018 * Math.sin(s * 3.1) - 0.02 * s * s }; };
  for (let i = 0; i <= NS; i++) { const s = s0 + (s1 - s0) * i / NS, q = sec(s), r = 0.045 + s * (L - 0.045); for (let j = 0; j < NP; j++) { const a = j / NP * Math.PI * 2; let x = Math.cos(a) * 0.5; const t = q.t * (0.5 + 0.35 * x) * 0.62; let y = Math.sin(a) * t * 0.75 + 0.07 * (1 - 4 * x * x) * 0.6; x = x * q.c + q.sw; y *= q.c; const ca = Math.cos(q.a), sa = Math.sin(q.a); pos.push(r, x * sa + y * ca, mao * (x * ca - y * sa)); } }
  const v = NP; for (let i = 0; i < NS; i++) for (let j = 0; j < NP; j++) { const a = i * v + j, b = a + v, a2 = i * v + (j + 1) % NP, b2 = a2 + v; mao > 0 ? idx.push(a, b, a2, b, b2, a2) : idx.push(a, a2, b, b, a2, b2); }
  for (const [k, inv] of [[0, 0], [NS, 1]]) { const c = pos.length / 3; let m = [0, 0, 0]; for (let j = 0; j < NP; j++) for (let e = 0; e < 3; e++) m[e] += pos[(k * v + j) * 3 + e] / NP; pos.push(...m); for (let j = 0; j < NP; j++) { const a = k * v + j, b = k * v + (j + 1) % NP; (inv ^ (mao < 0)) ? idx.push(c, a, b) : idx.push(c, b, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const RH = 0.64;
export function helice(em, mao = 1, o = {}) {
  const g = grupo(em, o.p), gira = grupo(g); const m = pincel({ cor: '#3b3d47', brilho: 0.95, metal: 0.55 }), pt = outraPeca(MAT.laranja);
  for (const k of [0, 1]) { const b = grupo(gira, [0, 0, 0], [0, k * Math.PI, 0]); malha(geoPa(mao, 0, 0.9), m, { em: b, mesma: true }); malha(geoPa(mao, 0.9, 1), pt, { em: b, mesma: true }); }
  malha(torno([[0, -0.035], [0.056, -0.035], [0.06, -0.028], [0.06, 0.024], [0.052, 0.034], [0, 0.034]], 36), MAT.preto, { em: gira });
  malha(new THREE.CylinderGeometry(0.036, 0.038, 0.04, 6), MAT.aco, { em: gira, p: [0, 0.053, 0] }); malha(torno([[0, 0], [0.02, 0], [0.02, 0.022], [0.012, 0.03], [0, 0.03]], 20), MAT.aco, { em: gira, p: [0, 0.072, 0] });
  for (const k of [-1, 1]) parafuso(gira, [0, 0.036, k * 0.044], 0.012); malha(torno([[0, -0.06], [0.05, -0.06], [0.05, -0.034], [0, -0.034]], 30), MAT.aco, { em: gira });
  // disco de giro: rastro desenhado em anéis
  const tx = papel(512, 512, (x) => { x.translate(256, 256); const gr = x.createRadialGradient(0, 0, 30, 0, 0, 252); gr.addColorStop(0, 'rgba(50,52,66,.42)'); gr.addColorStop(0.7, 'rgba(80,84,100,.27)'); gr.addColorStop(1, 'rgba(90,94,110,.22)'); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 250, 0, 7); x.fill(); x.lineCap = 'round'; const R = sorteio(4); for (let i = 0; i < 15; i++) { x.strokeStyle = i % 4 ? 'rgba(255,255,255,.75)' : 'rgba(40,38,52,.6)'; x.lineWidth = 3 + R() * 3.4; const a = R() * 7, r = 70 + R() * 172; x.beginPath(); x.arc(0, 0, r, a, a + 1 + R() * 2); x.stroke(); } x.strokeStyle = 'rgba(38,32,48,.55)'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 249, 0, 7); x.stroke(); x.strokeStyle = 'rgba(245,138,44,.55)'; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 241, 0, 7); x.stroke(); });
  const disco = vidro(new THREE.CircleGeometry(RH + 0.01, 64), '#ffffff', 0, { mapa: tx, em: g, r: [-Math.PI / 2, 0, 0], p: [0, 0.01, 0] });
  const aro = [[RH, 0.016, '#f4f6ff'], [RH * 0.97, 0.03, '#3a3f52']].map(([r, e, c]) => vidro(new THREE.TorusGeometry(r, e / 2, 8, 72), c, 0, { em: g, r: [Math.PI / 2, 0, 0], p: [0, 0.01, 0] }));
  g.userData = { gira, disco, aro, mao, pas: [m, pt] }; return g;
}
// v = 0 parada … 1 a toda: some a pá, aparece o rastro
export function giraHelice(h, ang, v) { const u = h.userData; u.gira.rotation.y = ang; u.disco.rotation.z = ang * 0.21; u.disco.material.opacity = v; u.disco.visible = v > 0.01; u.aro.forEach((a, i) => { a.visible = v > 0.01; a.material.opacity = v * (i ? 0.5 : 0.9); }); const some = v > 0.75; u.gira.children.slice(0, 2).forEach(b => (b.visible = !some)); }

// ---------- eletrônica ----------
export function fiosBraco(em, i, o = {}) {
  const g = grupo(em), [x, z] = PONTA[i], a = ANG[i], px = -Math.sin(a), pz = Math.cos(a); ['vermelho', 'amarelo', 'pretoFosco'].forEach((c, k) => { const e = (k - 1) * 0.034, P = (u, y, s = e) => V(Math.cos(a) * u + px * s, y, -(Math.sin(a) * u + pz * s)); malha(fio([P(D - 0.17, ESP + 0.055), P(D - 0.26, ESP + 0.022), P(0.85, ESP + 0.018), P(0.55, ESP + 0.018), P(0.44, ESP + 0.04, e * 1.6), P(0.35, ESP + 0.115, e * 2.2), P(0.285, ESP + 0.112, e * 2.3)], 0.0155, 48), MAT[c], { em: g }); }); return g;
}
export function esc(em) { // controlador dos motores (placa preta de baixo)
  const F = grupo(em, [0, ESP + 0.06, 0]); const g = placa(F, 0.6, 0.6, { cor: '#2a2d38', trilha: '#5d6479', sem: 12, miudezas: 14 }); g.rotation.y = Math.PI / 4; const t = g.userData.topo;
  for (let k = 0; k < 4; k++) { const b = grupo(g, [0, t, 0], [0, k * Math.PI / 2, 0]); for (let i = 0; i < 3; i++) { malha(caixa(0.052, 0.03, 0.062, 0.006), MAT.pretoFosco, { em: b, p: [0.2, 0.015, (i - 1) * 0.078], mesma: true }); malha(new THREE.BoxGeometry(0.035, 0.012, 0.045), MAT.ouro, { em: b, p: [0.272, 0.006, (i - 1) * 0.078], mesma: true }); } }
  for (const a of [-1, 1]) for (const b of [-1, 1]) malha(cil(0.022, 0.06, 16), MAT.latao, { em: g, p: [a * 0.24, -0.03, b * 0.24] });
  const cap = grupo(F, [0, 0.085, 0.5], [0, 0, Math.PI / 2]); for (const k of [-1, 1]) malha(fio([[k * 0.03, 0.05, 0.36], [k * 0.05, 0.09, 0.42], [k * 0.12, 0.085, 0.47]], 0.009), MAT.aco, { em: F }); malha(torno([[0, -0.15], [0.07, -0.15], [0.078, -0.14], [0.078, -0.12], [0.07, -0.11], [0.078, -0.1], [0.078, 0.14], [0.07, 0.15], [0, 0.15]], 36), MAT.azul, { em: cap }); malha(cil(0.064, 0.006), MAT.aco, { em: cap, p: [0, 0.152, 0] }); malha(new THREE.CylinderGeometry(0.0795, 0.0795, 0.23, 20, 1, true, 0, 0.6), MAT.branco, { em: cap, p: [0, 0.02, 0] });
  F.userData = g.userData; return F;
}
export function conector(em) { // plugue amarelo da bateria com os dois fios grossos
  const g = grupo(em, [0, ESP + 0.11, -0.36]), pl = grupo(g), cb = grupo(g); for (const [k, c] of [[-1, 'vermelho'], [1, 'pretoFosco']]) { malha(fio([[k * 0.05, 0, 0], [k * 0.06, 0.03, -0.1], [k * 0.055, 0.08, -0.22]], 0.028), MAT[c], { em: pl }); malha(fio([[k * 0.05, 0.13, -0.38], [k * 0.055, 0.13, -0.48], [k * 0.06, 0.0, -0.56], [k * 0.06, -0.2, -0.44], [k * 0.06, -0.27 - ESP, -0.2], [k * 0.06, -0.27 - ESP, 0.16]], 0.028), MAT[c], { em: cb }); } g.userData = { placa: pl, cabo: cb };
  const c = grupo(g, [0, 0.1, -0.3], [-0.35, 0, 0]); const s = formaRet(0.21, 0.11, 0.03); const b = new THREE.ExtrudeGeometry(s, { depth: 0.17, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); b.translate(0, 0, -0.085); malha(b, MAT.amarelo, { em: c }); for (const k of [-1, 1]) { malha(cil(0.03, 0.02, 20), MAT.ouro, { em: c, r: [Math.PI / 2, 0, 0], p: [k * 0.05, 0, -0.1] }); malha(new THREE.BoxGeometry(0.01, 0.05, 0.12), pincel({ cor: '#d9a90f' }), { em: c, p: [k * 0.114, 0, 0] }); }
  return g;
}
export function bateria(em) {
  const g = grupo(em, [0, -0.15, 0]); malha(caixa(0.98, 0.25, 0.42, 0.05, 0.035), MAT.preto, { em: g }); for (const x of [-0.28, 0.28]) malha(caixa(0.12, 0.275, 0.445, 0.04, 0.03), MAT.laranja, { em: g, p: [x, 0, 0] });
  const et = papel(700, 256, (x) => { x.fillStyle = '#f3f1ea'; x.beginPath(); x.roundRect(10, 20, 680, 216, 26); x.fill(); x.fillStyle = '#FACC15'; x.beginPath(); x.roundRect(10, 20, 170, 216, 26); x.fill(); x.fillStyle = '#17171f'; x.beginPath(); x.moveTo(112, 50); x.lineTo(62, 136); x.lineTo(94, 136); x.lineTo(78, 206); x.lineTo(134, 112); x.lineTo(100, 112); x.closePath(); x.fill(); x.font = '800 84px Sora,Arial'; x.fillText('BATERIA', 206, 128); x.font = '700 46px Sora,Arial'; x.fillText('4 CÉLULAS', 208, 196); });
  for (const s of [1, -1]) adesivo(et, 0.4, 0.15, { em: g, p: [0, 0, s * 0.213], r: [0, s > 0 ? 0 : Math.PI, 0] }); return g;
}
export function cerebro(em) { // controladora de voo (placa verde de cima)
  const livre = [[0, 0, 0.3, 0.3], [0, 0.25, 0.3, 0.1], [0, -0.25, 0.3, 0.1], [0.23, 0, 0.12, 0.2], [-0.22, 0.02, 0.16, 0.18], [-0.12, 0.17, 0.06, 0.06]];
  const g = placa(em, 0.6, 0.6, { sem: 31, miudezas: 120, livre, p: [0, ESP + 0.2, 0] }), t = g.userData.topo; chip(g, [0, t, 0], 0.2, 0.2, 0.035, 8, 'CPU');
  const gi = chip(g, [-0.225, t, 0.02], 0.075, 0.075, 0.026, 4); g.userData.giro = gi;
  for (const s of [-1, 1]) { const c = grupo(g, [0, t, s * 0.245]); malha(caixa(0.2, 0.06, 0.075, 0.008), MAT.branco, { em: c, p: [0, 0.03, 0] }); malha(new THREE.BoxGeometry(0.16, 0.04, 0.02), MAT.cinzaEsc, { em: c, p: [0, 0.036, s * 0.032] }); for (let i = 0; i < 6; i++) malha(new THREE.BoxGeometry(0.012, 0.01, 0.03), MAT.ouro, { em: c, p: [(i - 2.5) * 0.028, 0.005, -s * 0.05], mesma: true }); }
  malha(caixa(0.1, 0.045, 0.13, 0.015), MAT.prata, { em: g, p: [0.245, t + 0.022, 0] }); malha(caixa(0.02, 0.026, 0.09, 0.008), MAT.pretoFosco, { em: g, p: [0.29, t + 0.022, 0] });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { malha(cil(0.02, 0.1, 16), MAT.latao, { em: g, p: [a * 0.24, -0.05, b * 0.24] }); parafuso(g, [a * 0.24, t + 0.014, b * 0.24], 0.026); }
  const led = malha(new THREE.BoxGeometry(0.022, 0.016, 0.03), pincel({ cor: '#59f0ff', auto: 1 }), { em: g, p: [-0.12, t + 0.008, 0.17] }); g.userData.led = led; g.rotation.y = Math.PI / 4; return g;
}
export function receptor(em) {
  const g = grupo(em, [Math.cos(ANG[1]) * 0.68, ESP + 0.042, -Math.sin(ANG[1]) * 0.68], [0, Math.PI / 4, 0]); malha(caixa(0.17, 0.04, 0.24, 0.015), pincel({ cor: '#2d62c9', brilho: 0.5 }), { em: g, p: [0, 0.02, 0] }); malha(caixa(0.1, 0.02, 0.11, 0.006), MAT.prata, { em: g, p: [0, 0.048, 0.03] });
  for (const s of [-1, 1]) { malha(fio([[0, 0.04, s * 0.1], [-0.08, 0.1, s * 0.16], [-0.16, 0.3, s * 0.24]], 0.009), MAT.pretoFosco, { em: g }); malha(cilCh(0.018, 0.13, 0.006, 16), MAT.preto, { em: g, p: [-0.185, 0.36, s * 0.262], r: [s * 0.35, 0, 0.35] }); } return g;
}
export function gps(em) { const g = grupo(em, [0, ESP + 0.42, 0]); malha(caixa(0.3, 0.07, 0.3, 0.05, 0.02), MAT.branco, { em: g }); malha(caixa(0.17, 0.02, 0.17, 0.01), pincel({ cor: '#cbb58a' }), { em: g, p: [0, 0.042, 0] }); malha(cil(0.03, 0.01, 20), MAT.ouro, { em: g, p: [0, 0.056, 0] }); malha(cil(0.02, 0.14, 12), MAT.pretoFosco, { em: g, p: [0, -0.1, 0] }); return g; }
export function olho(em) { const g = grupo(em, [0, -0.3, 0]); malha(caixa(0.26, 0.08, 0.26, 0.04, 0.02), MAT.pretoFosco, { em: g }); malha(torno([[0.0, -0.1], [0.05, -0.1], [0.085, -0.09], [0.085, 0], [0, 0]], 32), MAT.preto, { em: g, p: [0, -0.03, 0] }); malha(new THREE.SphereGeometry(0.055, 24, 16), pincel({ cor: '#3a6fd8', brilho: 1 }), { em: g, p: [0, -0.105, 0], s: [1, 0.5, 1] }); return g; }

// ---------- carcaça final ----------
export function carcaca(em) {
  const g = grupo(em), cz = pincel({ cor: '#c9ced7', brilho: 0.6, metal: 0.12 }), ce = pincel({ cor: '#4b505b', brilho: 0.6, metal: 0.15 }), pn = pincel({ cor: '#cdd2da', cor2: '#8f95a1', cor3: '#3a3644', estampa: 'paineis', brilho: 0.65, metal: 0.1 }), partes = {};
  const F = (l, n, v = 48) => fatias(l.map(([x, y, w, h]) => ({ x, y, w, h, n })), v), aoLongo = (q) => { q.rotateY(-Math.PI / 2); return q; };
  const topo = partes.topo = grupo(g); // frente = +z
  malha(aoLongo(F([[-0.8, .15, .05, .04], [-0.78, .15, .36, .16], [-0.68, .165, .54, .27], [-0.46, .18, .68, .37], [-0.2, .195, .75, .44], [0.1, .2, .76, .45], [0.4, .185, .68, .4], [0.62, .16, .55, .31], [0.76, .14, .42, .22], [0.82, .135, .3, .14], [0.835, .135, .03, .02]], 2.9, 64)), pn, { em: topo });
  malha(aoLongo(F([[0.22, .375, .1, .04], [0.27, .37, .36, .1], [0.44, .33, .42, .13], [0.6, .275, .38, .12], [0.71, .222, .28, .08], [0.74, .205, .08, .03]], 3.4, 44)), pincel({ cor: '#232734', brilho: 1, metal: 0.9 }), { em: topo });
  malha(caixa(0.4, 0.1, 0.06, 0.04, 0.02), ce, { em: topo, p: [0, 0.13, 0.805] });
  for (const s of [-1, 1]) { const o = grupo(topo, [s * 0.12, 0.13, 0.838], [Math.PI / 2, 0, 0]); malha(torno([[0, 0], [0.038, 0], [0.04, 0.012], [0.03, 0.018], [0.026, 0.008], [0, 0.008]], 28), MAT.pretoFosco, { em: o }); malha(new THREE.SphereGeometry(0.026, 18, 12), pincel({ cor: '#3567c9', brilho: 1 }), { em: o, p: [0, 0.006, 0], s: [1, 0.5, 1] });
    malha(caixa(0.02, 0.045, 0.3, 0.01), MAT.amarelo, { em: topo, p: [s * 0.378, 0.21, -0.02] }); for (let i = 0; i < 6; i++) malha(caixa(0.13, 0.014, 0.018, 0.006, 0.005), MAT.pretoFosco, { em: topo, p: [s * 0.1, 0.398 - i * 0.0155 - i * i * 0.0016, -0.36 - i * 0.042], r: [-0.35 - i * 0.05, 0, 0], mesma: true });
    malha(new THREE.SphereGeometry(0.036, 20, 14), pincel({ cor: s > 0 ? '#ff5a4d' : '#50e08a', auto: 0.8 }), { em: topo, p: [s * 0.16, 0.16, -0.775], s: [1, 0.7, 0.6] }); }
  malha(torno([[0, 0], [0.078, 0], [0.074, 0.014], [0.06, 0.018], [0, 0.018]], 36), ce, { em: topo, p: [0, 0.412, -0.2] }); malha(new THREE.TorusGeometry(0.045, 0.009, 8, 36), pincel({ cor: '#59f0ff', auto: 0.9 }), { em: topo, p: [0, 0.43, -0.2], r: [Math.PI / 2, 0, 0] });
  const nome = (w, em2, p, r, c = '#2b2f3d') => adesivo(papel(512, 128, x => { x.fillStyle = c; x.font = '800 104px Sora,Arial'; x.textAlign = 'center'; x.fillText('INEMA', 256, 100); }), w, w / 4, { em: em2, p, r });
  nome(0.34, topo, [0, 0.429, 0.04], [-Math.PI / 2 + 0.03, 0, 0]);
  partes.bracos = PONTA.map(([x, zz], i) => { const b = grupo(g), z = -zz, a = Math.atan2(-z, x); const s = grupo(b, [0, 0.03, 0], [0, a, 0]);
    malha(F([[0.22, .04, .5, .24], [0.34, .04, .6, .25], [0.44, .04, .5, .25], [0.56, .038, .4, .24], [0.72, .032, .32, .225], [0.92, .026, .29, .215], [1.02, .022, .33, .205], [1.07, .02, .36, .2]], 3.4, 44), cz, { em: s });
    malha(F([[0.5, .152, .05, .014], [0.53, .153, .16, .02], [0.86, .132, .13, .02], [0.89, .13, .04, .014]], 5, 28), ce, { em: s });
    malha(torno([[0, -0.1], [0.2, -0.1], [0.238, -0.075], [0.25, -0.03], [0.25, 0.06], [0.242, 0.084], [0.222, 0.092], [0.212, 0.084], [0.212, 0.06], [0, 0.06]], 64), cz, { em: s, p: [D, 0.03, 0] }); malha(torno([[0.25, 0], [0.256, 0.004], [0.256, 0.022], [0.25, 0.026]], 64), i < 2 ? ce : MAT.amarelo, { em: s, p: [D, 0.026, 0] });
    for (const k of [-1, 1]) nome(0.2, s, [0.8, 0.04, k * 0.168], [0, k > 0 ? 0.1 : Math.PI - 0.1, 0]);
    for (const k of [-1, 1]) parafuso(s, [0.98, 0.126, k * 0.07], 0.016);
    const p = F([[0, 0, .18, .19], [0.12, 0, .15, .16], [0.34, .02, .1, .11], [0.46, .025, .09, .105], [0.5, .03, .07, .085]], 3, 28); p.rotateZ(-Math.PI / 2); malha(p, cz, { em: s, p: [D + 0.04, -0.04, 0] }); malha(caixa(0.12, 0.07, 0.11, 0.035, 0.02), MAT.pretoFosco, { em: s, p: [D + 0.07, -0.54, 0] }); malha(caixa(0.03, 0.2, 0.034, 0.01), ce, { em: s, p: [D + 0.125, -0.2, 0], r: [0, 0, -0.09] }); return b; });
  const baixo = partes.baixo = grupo(g); malha(aoLongo(F([[-0.74, -.02, .2, .1], [-0.66, -.06, .48, .26], [-0.3, -.09, .66, .36], [0.3, -.09, .66, .35], [0.56, -.05, .48, .25], [0.66, -.02, .22, .1]], 3.6, 48)), ce, { em: baixo }); for (let i = 0; i < 4; i++) malha(caixa(0.36, 0.03, 0.02, 0.008), MAT.pretoFosco, { em: baixo, p: [0, -0.265, -0.2 + i * 0.07] , mesma: true });
  // câmera com suporte de eixos ligados: base → braço → lado → câmera
  const cam = partes.cam = grupo(g, [0, -0.27, 0.74]); malha(caixa(0.32, 0.035, 0.2, 0.05), ce, { em: cam, p: [0, 0.225, -0.1] }); for (const a of [-1, 1]) for (const b of [-1, 1]) malha(torno([[0, 0], [0.02, 0], [0.028, 0.014], [0.02, 0.028], [0, 0.028]], 16), MAT.vermelho, { em: cam, p: [a * 0.12, 0.185, -0.1 + b * 0.065] }); malha(caixa(0.3, 0.025, 0.18, 0.05), cz, { em: cam, p: [0, 0.175, -0.1] });
  malha(cilCh(0.062, 0.08, 0.012), ce, { em: cam, p: [0, 0.135, -0.16] }); malha(fio([[0, 0.115, -0.16], [0.1, 0.105, -0.18], [0.2, 0.06, -0.14], [0.212, 0.0, -0.02]], 0.03, 30), cz, { em: cam }); for (const s of [1, -1]) { malha(cilCh(0.066, 0.05, 0.012), s > 0 ? ce : MAT.pretoFosco, { em: cam, p: [s * (s > 0 ? 0.2 : 0.165), 0, 0], r: [0, 0, Math.PI / 2] }); if (s > 0) malha(cilCh(0.034, 0.03, 0.008), MAT.amarelo, { em: cam, p: [0.23, 0, 0], r: [0, 0, Math.PI / 2] }); }
  malha(caixa(0.31, 0.25, 0.22, 0.06, 0.04), ce, { em: cam }); malha(caixa(0.1, 0.02, 0.1, 0.01), MAT.pretoFosco, { em: cam, p: [0.08, 0.13, 0] }); const l = grupo(cam, [0, 0, 0.1], [Math.PI / 2, 0, 0]); malha(torno([[0, 0], [0.108, 0], [0.112, 0.01], [0.112, 0.07], [0.1, 0.092], [0.084, 0.092], [0.074, 0.055], [0, 0.055]], 52), MAT.pretoLustro, { em: l }); malha(new THREE.SphereGeometry(0.075, 28, 16), pincel({ cor: '#24408f', brilho: 1, metal: 0.6 }), { em: l, p: [0, 0.04, 0], s: [1, 0.45, 1] }); malha(new THREE.SphereGeometry(0.03, 20, 12), pincel({ cor: '#7fc4ff', brilho: 1 }), { em: l, p: [0, 0.07, 0], s: [1, 0.3, 1] }); malha(new THREE.TorusGeometry(0.102, 0.006, 8, 44), MAT.amarelo, { em: l, p: [0, 0.085, 0], r: [Math.PI / 2, 0, 0] });
  g.userData = partes; return g;
}

// ---------- controle remoto ----------
export function controle(em) {
  const g = grupo(em), cz = pincel({ cor: '#c9cdd4', brilho: 0.55 }), ce = MAT.pretoFosco; const s = new THREE.Shape(); s.moveTo(-0.95, 0.42); s.bezierCurveTo(-0.6, 0.52, 0.6, 0.52, 0.95, 0.42); s.bezierCurveTo(1.22, 0.36, 1.28, -0.1, 1.22, -0.5); s.bezierCurveTo(1.18, -0.86, 0.84, -0.9, 0.72, -0.62); s.bezierCurveTo(0.64, -0.46, 0.5, -0.44, 0.3, -0.44); s.lineTo(-0.3, -0.44); s.bezierCurveTo(-0.5, -0.44, -0.64, -0.46, -0.72, -0.62); s.bezierCurveTo(-0.84, -0.9, -1.18, -0.86, -1.22, -0.5); s.bezierCurveTo(-1.28, -0.1, -1.22, 0.36, -0.95, 0.42);
  malha(chapa(s, 0.24, 0.09, 24), cz, { em: g }); for (const k of [-1, 1]) { malha(new THREE.SphereGeometry(0.3, 36, 24), cz, { em: g, p: [k * 0.97, 0.03, 0.46], s: [0.78, 0.6, 1.2], r: [0, k * 0.12, 0] }); malha(new THREE.SphereGeometry(0.3, 36, 24), ce, { em: g, p: [k * 1.02, 0.03, 0.47], s: [0.76, 0.55, 1.12], r: [0, k * 0.12, 0] }); } malha(caixa(1.14, 0.03, 0.74, 0.06, 0.012), ce, { em: g, p: [0, 0.245, -0.02] });
  const tela = adesivo(papel(960, 600, (x, L, A) => { const c = x.createLinearGradient(0, 0, 0, 400); c.addColorStop(0, '#5bb4ef'); c.addColorStop(1, '#d6effb'); x.fillStyle = c; x.fillRect(0, 0, L, A); x.fillStyle = '#fff'; for (const [a, b, r] of [[200, 120, 34], [245, 104, 46], [296, 124, 32], [690, 160, 28], [730, 146, 38], [772, 164, 26]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } ['#f2a65a', '#e8697a', '#6ec5b8', '#f5d06a', '#8e9be0', '#f2a65a'].forEach((k, i) => { x.fillStyle = k; x.fillRect(40 + i * 150, 250 - (i % 2) * 26, 140, 150); x.fillStyle = '#fff'; for (let j = 0; j < 3; j++) x.fillRect(58 + i * 150 + j * 40, 282, 22, 36); }); x.fillStyle = '#7cc74f'; x.fillRect(0, 390, L, 210); x.fillStyle = '#efe9da'; x.beginPath(); x.moveTo(420, 390); x.lineTo(540, 390); x.lineTo(760, 600); x.lineTo(200, 600); x.fill(); for (const a of [90, 840]) { x.fillStyle = '#7a4a2a'; x.fillRect(a - 8, 360, 16, 90); x.fillStyle = '#f7c92f'; x.beginPath(); x.arc(a, 320, 66, 0, 7); x.fill(); } x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(440, 300); x.lineTo(520, 300); x.moveTo(480, 260); x.lineTo(480, 340); x.stroke(); for (const [a, b, i, j] of [[50, 50, 1, 1], [910, 50, -1, 1], [50, 550, 1, -1], [910, 550, -1, -1]]) { x.beginPath(); x.moveTo(a + 70 * i, b); x.lineTo(a, b); x.lineTo(a, b + 60 * j); x.stroke(); } x.fillStyle = 'rgba(12,12,16,.8)'; x.beginPath(); x.roundRect(350, 500, 260, 62, 30); x.fill(); x.fillStyle = '#FACC15'; x.font = '700 38px Sora,Arial'; x.textAlign = 'center'; x.fillText('12 m  ·  92%', 480, 544); }), 1.04, 0.65, { em: g, p: [0, 0.263, -0.02], r: [-Math.PI / 2, 0, 0] });
  const alav = [-1, 1].map(k => { malha(torno([[0.0, 0], [0.17, 0], [0.18, 0.015], [0.165, 0.035], [0.12, 0.02], [0, 0.01]], 44), ce, { em: g, p: [k * 0.86, 0.235, -0.12] }); const a = grupo(g, [k * 0.86, 0.25, -0.12]); malha(cil(0.028, 0.2, 18), MAT.metal, { em: a, p: [0, 0.1, 0] }); malha(torno([[0, 0], [0.06, 0], [0.085, 0.02], [0.085, 0.05], [0.07, 0.062], [0.05, 0.05], [0, 0.048]], 36), ce, { em: a, p: [0, 0.18, 0] }); return a; });
  for (const [x, z, m] of [[-0.94, 0.22, MAT.cinzaEsc], [-0.78, 0.26, MAT.cinzaEsc], [0.94, 0.22, MAT.laranja], [0.78, 0.26, MAT.cinzaEsc]]) malha(cilCh(0.05, 0.035, 0.01, 28), m, { em: g, p: [x, 0.25, z] }); for (let i = 0; i < 3; i++) malha(caixa(0.07, 0.012, 0.014, 0.004), ce, { em: g, p: [-0.05 + i * 0.05 - 0, 0.245, 0.392], r: [0, 1.2, 0], mesma: true });
  for (const k of [-1, 1]) { malha(cil(0.04, 0.09, 18), ce, { em: g, p: [k * 0.5, 0.13, -0.5], r: [Math.PI / 2, 0, 0] }); malha(caixa(0.075, 0.5, 0.045, 0.02), ce, { em: g, p: [k * 0.56, 0.34, -0.62], r: [-0.45, 0, -k * 0.16] }); malha(caixa(0.26, 0.08, 0.07, 0.03), ce, { em: g, p: [k * 0.88, 0.14, -0.43], r: [0, -k * 0.2, 0] }); }
  g.userData = { alav }; return g;
}

// ---------- peças de apoio da explicação ----------
export function pino(em, i) { const g = grupo(em, [PONTA[i][0], ESP, -PONTA[i][1]]); malha(cilCh(0.11, 0.03, 0.008), MAT.branco, { em: g, p: [0, 0.015, 0] }); malha(cilCh(0.06, 0.06, 0.01), MAT.metal, { em: g, p: [0, 0.05, 0] }); malha(cil(0.024, 0.2, 20), MAT.aco, { em: g, p: [0, 0.14, 0] }); return g; }
export function setaGiro(em, r, dir, c) { // fita curva com ponta; dir +1 = anti-horário visto de cima
  const g = grupo(em), w = 0.055, a0 = 0.35, a1 = 4.7, s = new THREE.Shape(); s.absarc(0, 0, r + w, a0, a1, false); const P = (q, a) => s.lineTo(Math.cos(a) * q, Math.sin(a) * q); P(r + w * 2.9, a1); P(r, a1 + 0.2 / r); P(r - w * 2.9, a1); P(r - w, a1); s.absarc(0, 0, r - w, a1, a0, true); const m = pincel({ cor: c, auto: 0.85 }); const x = malha(chapa(s, 0.035, 0.006, 40), m, { em: g, semSombra: true }); if (dir < 0) { x.scale.z = -1; x.material.side = THREE.DoubleSide; } g.userData.m = x.material; return g; }
export function setaReta(em, c, h = 0.8) { const g = grupo(em), s = new THREE.Shape(); const w = 0.065; s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - 0.26); s.lineTo(0.17, h - 0.26); s.lineTo(0, h); s.lineTo(-0.17, h - 0.26); s.lineTo(-w, h - 0.26); const q = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); malha(q, pincel({ cor: c, auto: 0.85 }), { em: g, semSombra: true }); return g; }
export function espelho(em) { const g = grupo(em); malha(caixa(2.5, 1.7, 0.1, 0.06, 0.03), MAT.mesa, { em: g, p: [0, 0.85, 0] }); malha(new THREE.PlaneGeometry(2.24, 1.44), pincel({ auto: 0.8, mapa: papel(1024, 660, (x, L, A) => { const q = x.createLinearGradient(0, 0, L, A); q.addColorStop(0, '#d7ecf8'); q.addColorStop(1, '#a9cfe8'); x.fillStyle = q; x.fillRect(0, 0, L, A); x.fillStyle = 'rgba(255,255,255,.6)'; for (const [a, w] of [[90, 70], [200, 28], [760, 110]]) { x.beginPath(); x.moveTo(a, A); x.lineTo(a + 330, 0); x.lineTo(a + 330 + w, 0); x.lineTo(a + w, A); x.fill(); } }) }), { em: g, p: [0, 0.85, 0.056] }); for (const k of [-1, 1]) malha(caixa(0.14, 0.12, 0.6, 0.03), MAT.mesa, { em: g, p: [k * 0.9, 0.04, 0] }); return g; }
export function satelite(em) { const g = grupo(em), az = pincel({ auto: 0.3, mapa: papel(256, 128, (x) => { x.fillStyle = '#2a56b8'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#bcd6ff'; x.lineWidth = 5; for (let i = 0; i <= 8; i++) { x.strokeRect(i * 32, 0, 32, 64); x.strokeRect(i * 32, 64, 32, 64); } }) }); malha(caixa(1, 1.1, 1, 0.08), MAT.ouro, { em: g }); for (const k of [-1, 1]) { malha(new THREE.BoxGeometry(2.2, 1, 0.06), az, { em: g, p: [k * 2, 0, 0] }); malha(cil(0.07, 0.5, 10), MAT.aco, { em: g, p: [k * 0.7, 0, 0], r: [0, 0, 1.57] }); } malha(torno([[0, 0], [0.3, 0.08], [0.55, 0.3], [0.5, 0.3], [0.25, 0.14], [0, 0.08]], 28), MAT.branco, { em: g, p: [0, -0.6, 0.1], r: [Math.PI, 0, 0] }); g.traverse(o => { if (o.isMesh) o.userData.semSombra = true; }); return g; }

// ---------- o chip por dentro (giroscópio) ----------
export function micro(em) {
  const g = grupo(em); const chao = new THREE.PlaneGeometry(60, 60); chao.rotateX(-Math.PI / 2);
  malha(chao, pincel({ forca: 0.45, mapa: papel(2048, 2048, (x, L) => { x.fillStyle = '#7146b4'; x.fillRect(0, 0, L, L); const R = sorteio(3); x.lineCap = x.lineJoin = 'round'; for (let i = 0; i < 60; i++) { x.strokeStyle = i % 3 ? '#8f66cf' : '#a37de0'; x.lineWidth = 9; let a = R() * L, b = R() * L; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 3; k++) { const q = Math.floor(R() * 8) * Math.PI / 4, n = 90 + R() * 240; a += Math.cos(q) * n; b += Math.sin(q) * n; x.lineTo(a, b); } x.stroke(); x.fillStyle = '#efc04a'; x.beginPath(); x.arc(a, b, 17, 0, 7); x.fill(); x.fillStyle = '#4a2c80'; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } }) }), { em: g, p: [0, -0.4, 0] });
  const pre = pincel({ cor: '#30323c', brilho: 0.4 }), W = 6, H = 1.5; malha(caixa(W, 0.4, W, 0.2, 0.06), pre, { em: g }); for (const k of [-1, 1]) { malha(caixa(W, H, 0.55, 0.12, 0.07), pre, { em: g, p: [0, H / 2, k * (W / 2 - 0.27)] }); malha(caixa(0.55, H, W - 1, 0.1, 0.07), pre, { em: g, p: [k * (W / 2 - 0.27), H / 2, 0] }); }
  for (let i = 0; i < 6; i++) for (let q = 0; q < 4; q++) { const b = grupo(g, null, [0, q * Math.PI / 2, 0]); malha(caixa(0.5, 0.16, 0.9, 0.05), MAT.prata, { em: b, p: [(i - 2.5) * 0.92, 0.35, W / 2 + 0.4] }); malha(caixa(0.5, 0.75, 0.16, 0.05), MAT.prata, { em: b, p: [(i - 2.5) * 0.92, 0.02, W / 2 + 0.82] }); malha(caixa(0.62, 0.12, 0.9, 0.05), MAT.ouro, { em: b, p: [(i - 2.5) * 0.92, -0.34, W / 2 + 1.1] }); }
  malha(caixa(4.8, 0.12, 4.8, 0.06), pincel({ cor: '#1f4f96', brilho: 0.4 }), { em: g, p: [0, 0.27, 0] }); for (let i = 0; i < 5; i++) malha(caixa(0.3, 0.06, 0.3, 0.03), MAT.ouro, { em: g, p: [(i - 2) * 0.85, 0.35, 2.15] });
  const y = 0.62, massa = grupo(g, [0, y, 0]); const s = formaRet(1.9, 1.9, 0.12); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const h = new THREE.Path(); h.absarc((i - 1.5) * 0.44, (j - 1.5) * 0.44, 0.115, 0, 6.283, true); s.holes.push(h); } malha(chapa(formaRet(1.9, 1.9, 0.12), 0.24, 0.03, 18), MAT.ouro, { em: massa }); const furo = pincel({ cor: '#6d4a12' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) malha(cil(0.1, 0.01, 28), furo, { em: massa, p: [(i - 1.5) * 0.44, 0.243, (j - 1.5) * 0.44] });
  const den = outraPeca(MAT.ouro), dc = pincel({ cor: '#4cc3ee', brilho: 0.5 }); for (const k of [-1, 1]) { malha(caixa(0.24, 0.5, 2, 0.04), dc, { em: g, p: [k * 2.02, y, 0] }); for (let i = 0; i < 11; i++) malha(caixa(0.66, 0.16, 0.07, 0.015), den, { em: massa, mesma: true, p: [k * 1.26, 0.12, (i - 5) * 0.172] }); for (let i = 0; i < 10; i++) malha(caixa(0.66, 0.16, 0.06, 0.015), dc, { em: g, mesma: true, p: [k * 1.62, y + 0.12, (i - 4.5) * 0.172] }); }
  const molas = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { malha(caixa(0.36, 0.55, 0.36, 0.06), MAT.prata, { em: g, p: [a * 1.95, y - 0.05, b * 1.95] }); molas.push([a, b, malha(new THREE.BufferGeometry(), MAT.prata, { em: g })]); }
  g.userData = { massa, y, mexe(dx, dz) { massa.position.x = dx; massa.position.z = dz; molas.forEach(([a, b, m]) => { m.geometry.dispose(); const p0 = [a * 0.9 + dx, y + 0.12, b * 0.9 + dz], p1 = [a * 1.95, y + 0.12, b * 1.95], pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10, o = i === 0 || i === 10 ? 0 : (i % 2 ? 0.2 : -0.2); pts.push([p0[0] + (p1[0] - p0[0]) * k + o * a, p0[1], p0[2] + (p1[2] - p0[2]) * k - o * b]); } m.geometry = fio(pts, 0.05, 60); }); } }; return g;
}
