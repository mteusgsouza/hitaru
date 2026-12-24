import { Text } from '@hitaru/ui';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useChallenge } from '@/features/challenge/useChallenge';
import { SettingsSections } from '@/features/settings/SettingsSections';
import { useStudySettings } from '@/features/settings/useStudySettings';

export default function SettingsScreen() {
  // As preferências de imersão vêm junto com o desafio da semana, que depende delas.
  const { view, error: immersionError, configure } = useChallenge();
  const study = useStudySettings();
  const error = immersionError ?? study.error;
  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Configurações
      </Text>
      {view && study.settings ? (
        <>
          {error ? <Text color="accent">{error}</Text> : null}
          <SettingsSections settings={view.settings} onChange={configure}
            study={study.settings} onStudyChange={study.configure} />
        </>
      ) : (
        <ScreenStatus error={error} />
      )}
    </Screen>
  );
}
