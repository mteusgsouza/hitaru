import type { ImmersionSettings, StudySettings } from '@hitaru/core';
import { SegmentedControl, useThemePreference } from '@hitaru/ui';
import { LinkRow } from '@/components/LinkRow';
import { Section } from '@/components/Section';
import { useServices } from '@/di/ServicesProvider';
import { ChallengeSettings } from '@/features/challenge/ChallengeSettings';
import { WeeklyGoalPicker } from '@/features/diary/WeeklyGoalPicker';
import { RemindersSection } from '@/features/reminders/RemindersSection';
import { useTrainingReminder } from '@/features/schedule/useTrainingReminder';
import { openScreen } from '@/navigation/openScreen';
import { THEME_OPTIONS } from '@/theme/themePreference';
import { AboutSection } from './AboutSection';
import { AccountSection } from './AccountSection';
import { StudySection } from './StudySection';

interface SettingsSectionsProps {
  settings: ImmersionSettings;
  onChange: (patch: Partial<ImmersionSettings>) => void;
  study: StudySettings;
  onStudyChange: (patch: Partial<StudySettings>) => void;
}

/** Tudo que se ajusta no app. Diário, Desafios e Agenda mostram os mesmos controles no contexto deles. */
export function SettingsSections({ settings, onChange, study, onStudyChange }: SettingsSectionsProps) {
  const { hasAccounts } = useServices();
  const [theme, setTheme] = useThemePreference();
  const training = useTrainingReminder();
  return (
    <>
      {hasAccounts ? <AccountSection /> : null}
      <Section title="Tema">
        <SegmentedControl options={THEME_OPTIONS} value={theme} onChange={setTheme} />
      </Section>
      <Section title="Meta e objetivos">
        <WeeklyGoalPicker value={settings.weeklyGoalMinutes} onChange={(weeklyGoalMinutes) => onChange({ weeklyGoalMinutes })} />
        <LinkRow icon="target" title="Objetivos" meta="JLPT, kanji e interesses" onPress={() => openScreen('/goals')} />
      </Section>
      <StudySection settings={study} onChange={onStudyChange} />
      <Section title="Desafios">
        <ChallengeSettings settings={settings} onChange={onChange} />
      </Section>
      <RemindersSection remind={training.remind} onRemind={training.setRemind} challenges={settings.challengesEnabled} />
      <AboutSection />
    </>
  );
}
