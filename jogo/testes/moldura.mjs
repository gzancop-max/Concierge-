// Serve uma pasta pronta como o claude.ai mostra uma página: moldura isolada (origem opaca, sem armazenamento) e política que só deixa carregar os próprios arquivos.
// Uso: node testes/moldura.mjs dist 4330 (só serve). Depois: MOLDURA=1 PORTA=4330 node testes/tela.mjs em-pe bem 94
import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, raiz, porta] = process.argv, T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', mp3: 'audio/mpeg', webp: 'image/webp', woff2: 'font/woff2', txt: 'text/plain' };
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') { r.setHeader('content-type', T.html); return r.end(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style><iframe id=j sandbox="allow-scripts" src="/p/abc/index.html?${q.url.split("?")[1] ?? ""}"></iframe>`); }
  const f = path.join(raiz, u.replace('/p/abc/', ''));
  if (!u.startsWith('/p/abc/') || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { console.log('404', u); r.statusCode = 404; return r.end(); }
  const o = `http://127.0.0.1:${porta}/p/abc/`;
  r.setHeader('access-control-allow-origin', '*'); r.setHeader('content-type', T[f.split('.').pop()] ?? 'application/octet-stream');
  r.setHeader('content-security-policy', `default-src 'none'; script-src 'unsafe-inline' ${o}; style-src 'unsafe-inline' ${o}; img-src data: blob: ${o}; font-src data: ${o}; media-src data: blob: ${o}; connect-src data: blob: ${o}`);
  fs.createReadStream(f).pipe(r);
}).listen(+porta, '127.0.0.1');
