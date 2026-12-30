import { Text } from '@hitaru/ui';
import Constants from 'expo-constants';
import { LinkRow } from '@/components/LinkRow';
import { Section } from '@/components/Section';
import { openScreen } from '@/navigation/openScreen';

export function AboutSection() {
  const version = Constants.expoConfig?.version;
  return (
    <Section title="Sobre">
      <LinkRow icon="info" title="Créditos" meta="De onde vêm as palavras e os traços" onPress={() => openScreen('/credits')} />
      {__DEV__ ? (
        <LinkRow icon="eye" title="Componentes" meta="Só em desenvolvimento" onPress={() => openScreen('/_dev')} />
      ) : null}
      {version ? (
        <Text variant="caption" color="textMuted">
          Hitaru {version}
        </Text>
      ) : null}
    </Section>
  );
}
