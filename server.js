// Servidor local / VPS (sem dependências). Na Vercel, use as funções da pasta /api.
// Uso: node server.js  ->  http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const { consultarDjen } = require('./lib/djen');
const { consultarDatajud } = require('./lib/datajud');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };

function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const q = Object.fromEntries(url.searchParams);
  try {
    if (url.pathname === '/api/djen') return json(res, 200, await consultarDjen(q));
    if (url.pathname === '/api/datajud') return json(res, 200, { resultados: await consultarDatajud(q) });
  } catch (e) {
    return json(res, e.status && e.status < 600 ? e.status : 502, { erro: e.message, detalhe: e.detalhe || null });
  }
  const arq = path.normalize(path.join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname));
  if (!arq.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(arq, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, () => console.log(`Radar de Intimações em http://localhost:${PORT}`));
