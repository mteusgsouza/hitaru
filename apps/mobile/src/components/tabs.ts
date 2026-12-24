import type { TabItem } from '@hitaru/ui';

/** As cinco abas; `key` é o nome do arquivo da rota. */
export const TABS: TabItem[] = [
  { key: 'index', label: 'Hoje', icon: 'home' },
  { key: 'explore', label: 'Explorar', icon: 'search' },
  { key: 'diary', label: 'Diário', icon: 'diary' },
  { key: 'decks', label: 'Meus decks', icon: 'decks' },
  { key: 'profile', label: 'Perfil', icon: 'profile' },
];

/** Telas de foco total: sem navegação lateral, para não distrair nem sair sem querer. */
const FOCUS_ROUTES = ['/study', '/exam'];

export const isFocusRoute = (pathname: string) => FOCUS_ROUTES.includes(pathname);

export const tabPath = (key: string) => (key === 'index' ? '/' : `/${key}`);

/** A aba de um endereço; null nas telas abertas por cima das abas (deck, agenda, conta...). */
export const tabOf = (pathname: string): string | null => TABS.find((t) => tabPath(t.key) === pathname)?.key ?? null;
