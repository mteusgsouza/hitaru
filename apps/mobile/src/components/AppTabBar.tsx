import { TabBar, type TabItem } from '@hitaru/ui';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** As cinco abas; `key` é o nome do arquivo da rota. */
export const TABS: TabItem[] = [
  { key: 'index', label: 'Hoje', icon: 'home' },
  { key: 'explore', label: 'Explorar', icon: 'search' },
  { key: 'diary', label: 'Diário', icon: 'diary' },
  { key: 'decks', label: 'Meus decks', icon: 'decks' },
  { key: 'profile', label: 'Perfil', icon: 'profile' },
];

/** Liga o TabBar do design system ao navegador de abas. */
export function AppTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const focused = state.routes[state.index];

  const select = (name: string) => {
    const route = state.routes.find((r) => r.name === name);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (route.key !== focused?.key && !event.defaultPrevented) navigateToTab(route.key);
  };

  return <TabBar items={TABS} activeKey={focused?.name ?? 'index'} bottomInset={bottom} onSelect={select} />;
}
