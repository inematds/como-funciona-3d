// repete.mjs <filme> — abre o filme duas vezes, pede os mesmos instantes em ordem trocada e compara pixel a pixel.
// Igualdade exata: a conta é pura de t e o navegador usa um rasterizador só (--disable-accelerated-2d-canvas em nav.mjs).
import { servir, abrir } from '../ferramentas/nav.mjs';
const f = process.argv[2], TOL = 0, K = [0.01, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9]; const { s, base } = await servir(), url = `${base}/filmes/${f}/index.html?render=1`;
const A = await abrir(url), d = await A.p.evaluate(() => FILME.duracao), T = K.map(k => +(k * d).toFixed(3)), png = t => { FILME.desenhar(t); return document.getElementById('c').toDataURL('image/png'); };
const ida = {}; for (const t of T) ida[t] = await A.p.evaluate(png, t); await A.b.close();
const B = await abrir(url), pior = {}; for (const t of [...T].reverse()) pior[t] = await B.p.evaluate(async ([t, u]) => { FILME.desenhar(t); const i = new Image(); i.src = u; await i.decode(); const q = document.createElement('canvas'); q.width = 1080; q.height = 1920; const x = q.getContext('2d'); x.drawImage(i, 0, 0); const a = x.getImageData(0, 0, 1080, 1920).data, b = document.getElementById('c').getContext('2d').getImageData(0, 0, 1080, 1920).data; let m = 0; for (let k = 0; k < a.length; k++) m = Math.max(m, Math.abs(a[k] - b[k])); return m; }, [t, ida[t]]);
await B.b.close(); s.close(); const dif = T.filter(t => pior[t] > TOL), n = new Set(Object.values(ida)).size;
console.log(`     ${T.length} instantes, ${n} quadros distintos, maior diferença ${Math.max(...Object.values(pior))}/255`, dif.length ? 'DIVERGEM em ' + dif : ''); process.exit(dif.length || n < 5 ? 1 : 0);
