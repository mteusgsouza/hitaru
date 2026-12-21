import { ThemeProvider, useTheme } from '@hitaru/ui';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createDevAdapters } from '@/di/devAdapters';
import { ServicesProvider } from '@/di/ServicesProvider';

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
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ServicesProvider createAdapters={createDevAdapters}>
          <ThemedStack />
        </ServicesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
