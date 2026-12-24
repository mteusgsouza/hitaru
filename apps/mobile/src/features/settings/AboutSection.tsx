import { Text } from '@hitaru/ui';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { LinkRow } from '@/components/LinkRow';
import { Section } from '@/components/Section';

export function AboutSection() {
  const version = Constants.expoConfig?.version;
  return (
    <Section title="Sobre">
      <LinkRow icon="info" title="Créditos" meta="De onde vêm as palavras e os traços" onPress={() => router.push('/credits')} />
      {__DEV__ ? (
        <LinkRow icon="eye" title="Componentes" meta="Só em desenvolvimento" onPress={() => router.push('/_dev')} />
      ) : null}
      {version ? (
        <Text variant="caption" color="textMuted">
          Hitaru {version}
        </Text>
      ) : null}
    </Section>
  );
}
