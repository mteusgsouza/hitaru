import type { AuthBrowser } from '@hitaru/cloud';

const PATH = '/account';
let taken = false;

/**
 * Na web a própria página vai ao serviço e volta: uma janela à parte não consegue falar com o app,
 * por causa dos cabeçalhos de isolamento que o SQLite exige.
 */
export const authBrowser: AuthBrowser = {
  get redirectTo() {
    return window.location.origin + PATH;
  },
  open: async (url) => {
    window.location.assign(url);
    return null;
  },
  returned: () => {
    const { pathname, search, hash, href } = window.location;
    if (taken || pathname !== PATH || !/[?#&](code|error)=/.test(search + hash)) return null;
    taken = true;
    // O código só vale uma vez: recarregar a página não deve tentar de novo.
    window.history.replaceState(window.history.state, '', PATH);
    return href;
  },
};
