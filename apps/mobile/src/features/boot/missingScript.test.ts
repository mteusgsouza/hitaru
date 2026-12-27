import vercel from '../../../vercel.json';

// O app não tem os tipos do Node, que só este teste usaria.
declare const __dirname: string;
const { readFileSync } = jest.requireActual<{ readFileSync: (path: string, encoding: 'utf8') => string }>('node:fs');
const SCRIPT = 'https://hitaru.exemplo/_expo/static/js/web/decks-1a2b.js';

/** Roda o script de `public/index.html` numa página de mentira. `failed` avisa que um arquivo não baixou. */
function openPage(online = true) {
  const html = readFileSync(`${__dirname}/../../../public/index.html`, 'utf8');
  const code = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '';
  const reload = jest.fn();
  const stored = new Map<string, string>();
  const sessionStorage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
  };
  let listener: (event: { target: { src?: string } }) => void = () => undefined;
  const window = { addEventListener: (_: string, added: typeof listener) => (listener = added) };
  const fetch = async () => {
    if (!online) throw new TypeError('Failed to fetch');
  };
  new Function('window', 'sessionStorage', 'location', 'fetch', code)(window, sessionStorage, { reload }, fetch);
  const failed = async (src?: string) => {
    listener({ target: { src } });
    await jest.advanceTimersByTimeAsync(2000);
  };
  return { failed, reload };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('arquivo do app que sumiu do servidor', () => {
  it('recarrega uma vez, sem entrar em laço, e volta a valer na próxima versão', async () => {
    const { failed, reload } = openPage();
    await failed(SCRIPT);
    expect(reload).toHaveBeenCalledTimes(1);
    await failed(SCRIPT);
    expect(reload).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(60_000);
    await failed(SCRIPT);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('sem internet, ou em outros erros, a página fica como está', async () => {
    const offline = openPage(false);
    await offline.failed(SCRIPT);
    expect(offline.reload).not.toHaveBeenCalled();
    const { failed, reload } = openPage();
    await failed();
    await failed('https://hitaru.exemplo/foto.png');
    expect(reload).not.toHaveBeenCalled();
  });

  it('o servidor só manda a página inicial no lugar de telas, nunca de arquivos', () => {
    const isPage = (path: string) => vercel.rewrites.some(({ source }) => new RegExp(`^${source}$`).test(path));
    expect(['/', '/decks', '/deck/form'].every(isPage)).toBe(true);
    expect(['/_expo/static/js/web/decks-1a2b.js', '/assets/fonte.ttf', '/api/jisho'].some(isPage)).toBe(false);
  });
});
