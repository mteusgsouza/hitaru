/**
 * Função da Vercel: busca no Jisho pelo nosso endereço, porque a resposta dele não libera o acesso do navegador.
 * Guarda cada resposta na borda por um dia, para não pedir a mesma palavra de novo. Só repassa a busca de palavras.
 */
const JISHO = 'https://jisho.org/api/v1/search/words';
const MAX_LENGTH = 60;
const DAY = 86_400;

/** Sem isto o pedido vai como "node", que o Jisho recusa com 403. O `metro.config.js` repete o valor. */
const AGENT = { 'User-Agent': 'dictionary-app/1.0' };

/** O app de desktop não roda no endereço do site. O conteúdo é público, sem conta nem cookie. */
const CORS = { 'Access-Control-Allow-Origin': '*' };

const refuse = (status: number, error: string) => Response.json({ error }, { status, headers: { ...CORS, 'Cache-Control': 'no-store' } });

export async function GET(request: Request): Promise<Response> {
  const keyword = new URL(request.url).searchParams.get('keyword')?.trim() ?? '';
  if (!keyword || keyword.length > MAX_LENGTH) return refuse(400, 'invalid_keyword');
  try {
    const found = await fetch(`${JISHO}?keyword=${encodeURIComponent(keyword)}`, { headers: AGENT, signal: AbortSignal.timeout(7000) });
    if (!found.ok) return refuse(502, 'jisho_unavailable');
    return Response.json(await found.json(), {
      headers: { ...CORS, 'Cache-Control': `public, max-age=0, s-maxage=${DAY}, stale-while-revalidate=${7 * DAY}` },
    });
  } catch {
    return refuse(502, 'jisho_unavailable');
  }
}
