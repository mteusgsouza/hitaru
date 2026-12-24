import { TabBar } from '@hitaru/ui';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWideLayout } from '@/shared/useWideLayout';
import { TABS } from './tabs';

/** Liga o TabBar do design system ao navegador de abas. Em telas largas quem navega é o `AppSideNav`. */
export function AppTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const wide = useWideLayout();
  const focused = state.routes[state.index];
  if (wide) return null;

  const select = (name: string) => {
    const route = state.routes.find((r) => r.name === name);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (route.key !== focused?.key && !event.defaultPrevented) navigateToTab(route.key);
  };

  return <TabBar items={TABS} activeKey={focused?.name ?? 'index'} bottomInset={bottom} onSelect={select} />;
}
