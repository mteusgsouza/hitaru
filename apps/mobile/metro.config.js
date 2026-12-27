const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// expo-sqlite na web: SQLite em wasm, que exige SharedArrayBuffer (headers COEP/COOP).
config.resolver.assetExts.push('wasm');
/** O que a função `api/jisho.ts` faz no site publicado, com a mesma identificação: o Jisho recusa quem chega como "node". */
async function searchJisho(req, res) {
  const { search } = new URL(req.url, 'http://localhost');
  const headers = { 'User-Agent': 'dictionary-app/1.0' };
  const found = await fetch(`https://jisho.org/api/v1/search/words${search}`, { headers }).catch(() => null);
  res.statusCode = found?.status ?? 502;
  res.setHeader('Content-Type', 'application/json');
  res.end(found?.ok ? await found.text() : '{}');
}

config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (req.url.startsWith('/api/jisho')) return void searchJisho(req, res);
  middleware(req, res, next);
};

module.exports = config;
