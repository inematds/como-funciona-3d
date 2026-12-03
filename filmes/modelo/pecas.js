// pecas.js — as peças do seu assunto. Cada função devolve um grupo.
import { MAT, malha, grupo, torno, cilCh, cil, caixa, vidro, THREE, pincel } from '../../motor/oficina.js';
export function pilha(em) { const g = grupo(em); malha(cilCh(0.3, 1.5, 0.04), MAT.pretoFosco, { em: g }); malha(cilCh(0.305, 0.42, 0.02), MAT.laranja, { em: g, p: [0, 0.55, 0] }); malha(cilCh(0.1, 0.1, 0.02), MAT.aco, { em: g, p: [0, 0.8, 0] }); g.rotation.z = -Math.PI / 2; return g; }
export function corpo(em) { const g = grupo(em); const m = malha(torno([[0.36, -1.1], [0.4, -1.05], [0.4, 0.85], [0.62, 1.25], [0.66, 1.55], [0.6, 1.55], [0.56, 1.28], [0.34, 0.85], [0.34, -1.1], [0.36, -1.1]]), MAT.azul, { em: g }); g.rotation.z = -Math.PI / 2; g.userData.m = m; return g; }
export function botao(em) { const g = grupo(em); malha(caixa(0.4, 0.12, 0.22, 0.06), MAT.vermelho, { em: g }); return g; }
export function lampada(em) { const g = grupo(em); const l = malha(new THREE.SphereGeometry(0.16, 32, 20), pincel({ cor: '#fff2b0', auto: 0.6 }), { em: g }); malha(cil(0.12, 0.2), MAT.latao, { em: g, p: [-0.2, 0, 0], r: [0, 0, Math.PI / 2] }); g.userData.l = l; return g; }
export function feixe(em) { return vidro(new THREE.CylinderGeometry(2.0, 0.5, 4, 48, 1, true), '#fff2a0', 0.4, { em, r: [0, 0, -Math.PI / 2] }); }
