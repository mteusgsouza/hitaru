import { ThemeProvider, makeStyles, useTheme } from '@hitaru/ui';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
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
import { FontGate } from '@/theme/FontGate';

function ThemedStack() {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <View style={styles.row}>
        <AppSideNav />
        <View style={styles.content}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.colors.background },
            }}
          />
        </View>
      </View>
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
  content: { flex: 1 },
}));
