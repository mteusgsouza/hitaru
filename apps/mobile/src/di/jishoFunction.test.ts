import { GET } from '../../api/jisho';

const ask = (query: string) => GET(new Request(`https://hitaru.exemplo/api/jisho${query}`));
const upstream = jest.fn();
const original = Object.getOwnPropertyDescriptor(globalThis, 'fetch')!;

describe('função /api/jisho', () => {
  beforeEach(() => {
    upstream.mockReset();
    Object.defineProperty(globalThis, 'fetch', { configurable: true, writable: true, value: upstream });
  });
  afterAll(() => Object.defineProperty(globalThis, 'fetch', original));

  it('repassa a busca, liberada para o app de desktop e guardada por um dia', async () => {
    upstream.mockResolvedValue(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    const response = await ask(`?keyword=${encodeURIComponent('早い')}&outra=1`);
    expect(upstream.mock.calls[0]![0]).toBe('https://jisho.org/api/v1/search/words?keyword=%E6%97%A9%E3%81%84');
    expect([response.status, await response.json()]).toEqual([200, { data: [] }]);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(response.headers.get('Cache-Control')).toContain('s-maxage=86400');
  });

  it('se identifica: o Jisho recusa o nome padrão do servidor', async () => {
    upstream.mockResolvedValue(new Response(JSON.stringify({ data: [] }), { status: 200 }));
    await ask('?keyword=a');
    const { headers } = upstream.mock.calls[0]![1] as RequestInit;
    expect(new Headers(headers).get('User-Agent')).toMatch(/^[\w-]+\/\d/);
  });

  it('recusa busca vazia ou longa demais sem chamar o Jisho', async () => {
    const answers = await Promise.all(['', '?keyword=%20', `?keyword=${'a'.repeat(61)}`].map(ask));
    expect(answers.map((r) => r.status)).toEqual([400, 400, 400]);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('falha do Jisho vira 502, sem ficar guardada', async () => {
    upstream.mockResolvedValueOnce(new Response('', { status: 500 })).mockRejectedValueOnce(new Error('sem rede'));
    for (const response of [await ask('?keyword=a'), await ask('?keyword=a')]) {
      expect([response.status, response.headers.get('Cache-Control')]).toEqual([502, 'no-store']);
    }
  });
});
