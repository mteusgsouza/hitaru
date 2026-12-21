import { Button, EmptyState, Text, useTheme, useThemePreference } from '@hitaru/ui';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';

export default function ProfileScreen() {
  const [, setPreference] = useThemePreference();
  const next = useTheme().dark ? 'light' : 'dark';
  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        Perfil
      </Text>
      <EmptyState glyph="私" title="Em breve" message="Seus objetivos e sua evolução vão aparecer aqui." />
      <Button title={`Usar tema ${next === 'dark' ? 'escuro' : 'claro'}`} variant="secondary" onPress={() => setPreference(next)} />
      {__DEV__ ? <Button title="Ver componentes" variant="ghost" onPress={() => router.push('/_dev')} /> : null}
    </Screen>
  );
}
