import type { DeckId, PublishPreview } from '@hitaru/core';
import { EmptyState, Text } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { PublishActions, PublishForm } from '@/features/community/PublishForm';
import { SignInPrompt } from '@/features/community/SignInPrompt';
import { usePublish, type PublishState } from '@/features/community/usePublish';

export default function PublishScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const state = usePublish(deckId as DeckId);
  const { preview, error } = state;

  return (
    <Screen edges={['top', 'bottom']} footer={preview?.signedIn ? <PublishActions state={state} /> : null}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Publicar deck
      </Text>
      {preview ? <Content state={state} preview={preview} /> : <ScreenStatus error={error} />}
      {preview && error ? <Text color="accent">{error}</Text> : null}
    </Screen>
  );
}

function Content({ state, preview }: { state: PublishState; preview: PublishPreview }) {
  if (preview.count === 0) {
    return <EmptyState glyph="札" title="Nada para publicar" message="Frases do diário e cards trazidos do Anki ficam só com você." />;
  }
  if (!preview.signedIn) return <SignInPrompt reason="Para publicar, entre na sua conta." />;
  return <PublishForm state={state} preview={preview} />;
}
