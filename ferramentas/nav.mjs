// nav.mjs — servidor local + Chromium (GPU quando houver; senão, CPU)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { execSync } from 'child_process';
export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
export const servir = () => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(RAIZ, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok({ s, base: `http://127.0.0.1:${s.address().port}` })); });
export async function abrir(url, L = 1080, A = 1920) {
  let pw; try { pw = await import('playwright'); } catch { const g = execSync('npm root -g').toString().trim(); pw = await import(pathToFileURL(path.join(g, 'playwright/index.mjs')).href); }
  const nv = '/usr/share/glvnd/egl_vendor.d/10_nvidia.json', gpu = process.env.SEM_GPU !== '1' && fs.existsSync(nv);
  const env = { ...process.env, ...(gpu ? { __EGL_VENDOR_LIBRARY_FILENAMES: nv } : {}) };
  const b = await pw.chromium.launch({ headless: true, env, executablePath: process.env.CHROME_PATH || undefined, channel: undefined, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--force-color-profile=srgb', '--disable-accelerated-2d-canvas', '--use-gl=angle', gpu ? '--use-angle=gl-egl' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ignoreDefaultArgs: ['--disable-gpu', '--use-angle=swiftshader-webgl'] });
  const p = await b.newPage({ viewport: { width: L, height: A } }); const erros = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) erros.push(m.text().slice(0, 900)); }); p.on('pageerror', e => erros.push(String(e.stack || e).slice(0, 900)));
  await p.goto(url); await p.waitForFunction('window.PRONTO===true', null, { timeout: 180000 }).catch(e => { console.log('não abriu:', erros.slice(0, 6).join('\n')); process.exit(1); });
  return { b, p, erros };
}
