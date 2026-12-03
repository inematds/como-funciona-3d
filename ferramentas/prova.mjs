// prova.mjs <filme> — fotos paradas das peças (portão de qualidade antes de animar)
import fs from 'fs'; import { servir, abrir, RAIZ } from './nav.mjs';
const f = process.argv[2], so = process.argv[3]; const { s, base } = await servir(); const { b, p, erros } = await abrir(`${base}/filmes/${f}/prova.html`);
console.log(await p.evaluate(() => window.GPU)); const n = await p.evaluate(() => window.VISTAS); fs.mkdirSync(`${RAIZ}/saida/${f}/prova`, { recursive: true });
for (const v of n) { if (so && !so.split(',').includes(v)) continue; const t = Date.now(); const d = await p.evaluate(v => window.foto(v), v); fs.writeFileSync(`${RAIZ}/saida/${f}/prova/${v}.jpg`, Buffer.from(d.split(',')[1], 'base64')); console.log(v, Date.now() - t, 'ms'); }
if (erros.length) console.log([...new Set(erros)].slice(0, 5).join('\n')); await b.close(); s.close();
