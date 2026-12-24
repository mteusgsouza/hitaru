import { useTheme } from '@hitaru/ui';
import { Tabs } from 'expo-router/js-tabs';
import { AppTabBar } from '@/components/AppTabBar';
import { TABS } from '@/components/tabs';

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.key} name={tab.key} options={{ title: tab.label }} />
      ))}
    </Tabs>
  );
}
