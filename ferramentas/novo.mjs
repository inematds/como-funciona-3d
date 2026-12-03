// novo.mjs <nome> ["Título"] — copia filmes/modelo para filmes/<nome> e deixa pronto para você trocar roteiro, peças e cenas
import fs from 'fs'; import path from 'path'; import { RAIZ } from './nav.mjs';
const n = process.argv[2] || '', t = process.argv[3]; if (!/^[a-z0-9-]+$/.test(n)) { console.log('uso: node ferramentas/novo.mjs <nome-em-minusculas> ["Título"]'); process.exit(1); }
const de = path.join(RAIZ, 'filmes/modelo'), para = path.join(RAIZ, 'filmes', n); if (fs.existsSync(para)) { console.log('já existe:', para); process.exit(1); }
fs.mkdirSync(para); for (const f of ['roteiro.json', 'pecas.js', 'filme.js', 'index.html', 'prova.html']) fs.copyFileSync(path.join(de, f), path.join(para, f));
if (t) for (const f of ['roteiro.json', 'index.html']) { const p = path.join(para, f); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('Como funciona uma lanterna', t)); }
console.log(`ok: filmes/${n}/ (roteiro.json, pecas.js, filme.js)`);
