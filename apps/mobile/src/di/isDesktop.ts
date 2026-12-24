/** Dentro do Tauri (`apps/desktop`), que injeta este objeto antes de o app carregar. */
export const isDesktop = () => '__TAURI_INTERNALS__' in globalThis;
