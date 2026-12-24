import { ThemeProvider, useTheme } from '@hitaru/ui';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createAppAdapters } from '@/di/appAdapters';
import { ServicesProvider } from '@/di/ServicesProvider';
import { holdDatabaseTab } from '@/di/tabLock';
import { AutoSync } from '@/features/account/AutoSync';
import { OpenError } from '@/features/boot/OpenError';
import { TabGate } from '@/features/boot/TabGate';
import { OnboardingGate } from '@/features/onboarding/OnboardingGate';
import { RemindersKeeper } from '@/features/reminders/RemindersKeeper';
import { FontGate } from '@/theme/FontGate';

function ThemedStack() {
  const theme = useTheme();
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      />
      <RemindersKeeper />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <FontGate>
          <TabGate hold={holdDatabaseTab}>
            <ServicesProvider createAdapters={createAppAdapters} errorFallback={<OpenError />}>
              <AutoSync>
                <OnboardingGate>
                  <ThemedStack />
                </OnboardingGate>
              </AutoSync>
            </ServicesProvider>
          </TabGate>
        </FontGate>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
