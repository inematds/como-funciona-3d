// filme.js — o que aparece, quando, e por onde a câmera passa. Tudo é conta de t (segundos).
import { mesa, V, mola, trecho, passa, grupo } from '../../motor/oficina.js';
import { praca } from '../../motor/cenarios.js'; import * as P from './pecas.js';
export default async function montar({ cena, f, car, comum }) {
  comum.uSol.value.set(-0.5, 0.72, 0.56).normalize(); praca(cena); mesa(cena);
  const L = grupo(cena, [-0.4, 0.75, 0]), pi = P.pilha(L), co = P.corpo(L), bo = P.botao(L), la = P.lampada(L), fe = P.feixe(L);
  const m = { corpo: f('02', 0, -0.2), aperta: f('02', 'fecha'), luz: f('03', 'luz', -0.1) }; // marcas presas às palavras
  const cai = (t, a, y = 3) => Math.abs(1 - mola(trecho(t, a, a + 0.65))) * y;
  return {
    quadro(t) {
      pi.position.y = cai(t, 0.1); co.visible = bo.visible = la.visible = t > m.corpo; co.position.x = -(1 - passa(t, m.corpo, m.corpo + 0.7)) * 6; bo.position.set(-0.1 + co.position.x, 0.44 - 0.05 * passa(t, m.aperta, m.aperta + 0.15), 0); la.position.set(1.15 + co.position.x, 0, 0);
      fe.visible = t > m.luz; fe.position.x = 3.5; fe.material.opacity = 0.4 * passa(t, m.luz, m.luz + 0.3); return { foco: V(0, -1, 0), raio: 8.5 };
    },
    camera: [{ t: 0, p: [1.5, 2.4, 7], a: [0, 0.7, 0], fov: 38 }, { t: m.corpo, p: [-1.4, 2.6, 7.2], a: [0, 0.7, 0], fov: 38 }, { t: m.luz, p: [3, 2.2, 8.4], a: [0.6, 0.7, 0], fov: 40 }],
    porCima(t) { car.etiqueta(t, 0.9, m.corpo, V(-0.4, 0.8, 0.3), 'pilha', { dx: 80, dy: 300 }); car.ficha(t, m.luz + 0.2, 99, 1420, 'caminho fechado', 'acendeu'); },
    eventos: [[0.3, 'toc'], [m.corpo + 0.5, 'toc'], [m.aperta, 'clique'], [m.luz, 'plim']],
  };
}
