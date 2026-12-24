import { Reveal, ThemeProvider, makeStyles, useTheme } from '@hitaru/ui';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppSideNav } from '@/components/AppSideNav';
import { createAppAdapters } from '@/di/appAdapters';
import { ServicesProvider } from '@/di/ServicesProvider';
import { holdDatabaseTab } from '@/di/tabLock';
import { AccessGate } from '@/features/access/AccessGate';
import { AutoSync } from '@/features/account/AutoSync';
import { OpenError } from '@/features/boot/OpenError';
import { TabGate } from '@/features/boot/TabGate';
import { OnboardingGate } from '@/features/onboarding/OnboardingGate';
import { RemindersKeeper } from '@/features/reminders/RemindersKeeper';
import { pageLayout } from '@/navigation/pageLayout';
import { nativeAnimation } from '@/navigation/pageMotion';
import { FontGate } from '@/theme/FontGate';
import { loadThemePreference, saveThemePreference } from '@/theme/themePreference';

function ThemedStack() {
  const theme = useTheme();
  const styles = useStyles();
  const reduced = useReducedMotion();
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Reveal style={styles.row}>
        <AppSideNav />
        <View style={styles.content}>
          <Stack
            screenLayout={pageLayout}
            screenOptions={({ route }) => ({
              headerShown: false,
              contentStyle: { backgroundColor: theme.colors.background },
              animation: nativeAnimation(route.name, reduced),
            })}
          />
        </View>
      </Reveal>
      <RemindersKeeper />
    </>
  );
}

export default function RootLayout() {
  const [savedTheme] = useState(loadThemePreference);
  return (
    <SafeAreaProvider>
      <ThemeProvider initialPreference={savedTheme} onPreferenceChange={saveThemePreference}>
        <FontGate>
          <TabGate hold={holdDatabaseTab}>
            <ServicesProvider createAdapters={createAppAdapters} errorFallback={<OpenError />}>
              <AutoSync>
                <AccessGate>
                  <OnboardingGate>
                    <ThemedStack />
                  </OnboardingGate>
                </AccessGate>
              </AutoSync>
            </ServicesProvider>
          </TabGate>
        </FontGate>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flex: 1, flexDirection: 'row', backgroundColor: t.colors.background },
  // Corta a tela que entra de lado, para não passar por cima da navegação.
  content: { flex: 1, overflow: 'hidden' },
}));
