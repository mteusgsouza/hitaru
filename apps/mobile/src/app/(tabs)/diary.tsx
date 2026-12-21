import { EmptyState, Text } from '@hitaru/ui';
import { Screen } from '@/components/Screen';

export default function DiaryScreen() {
  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        Diário
      </Text>
      <EmptyState glyph="記" title="Em breve" message="Aqui você vai registrar o que assistiu, leu e ouviu em japonês." />
    </Screen>
  );
}
