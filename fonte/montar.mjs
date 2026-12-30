// npm run testar : monta e abre em http://localhost:8000, sem mudar a versao
// npm run montar : soma 1 na versao e deixa o jogo pronto para enviar
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)),
  raiz = join(aqui, '..'),
  testar = process.argv[2] == 'testar';
let html = await readFile(join(aqui, 'index.html'), 'utf8');
if (!testar) {
  html = html.replace(/jogo\.js\?v=(\d+)/, (_, n) => `jogo.js?v=${+n + 1}`);
  await writeFile(join(aqui, 'index.html'), html);
}
await writeFile(join(raiz, 'index.html'), html);
for (const [de, para] of [['main', 'jogo'], ['rar', 'rar'], ['rede', 'rede']])
  await build({
    absWorkingDir: aqui,
    entryPoints: [`src/${de}.js`],
    outfile: join(raiz, `${para}.js`),
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'safari15',
    loader: { '.bin': 'binary' },
    logLevel: 'error',
  });
console.log('Pronto: versao', html.match(/jogo\.js\?v=(\d+)/)[1]);
if (testar) {
  const tipo = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
  createServer(async (q, r) => {
    try {
      const u = decodeURIComponent(new URL(q.url, 'http://x').pathname),
        f = normalize(join(raiz, u.endsWith('/') ? u + 'index.html' : u));
      if (!f.startsWith(normalize(raiz) + sep)) throw 0;
      const d = await readFile(f);
      r.writeHead(200, { 'content-type': tipo[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
      r.end(d);
    } catch {
      r.writeHead(404);
      r.end();
    }
  }).listen(8000, '127.0.0.1', () => console.log('Abra http://localhost:8000  (Ctrl+C para parar)'));
}
