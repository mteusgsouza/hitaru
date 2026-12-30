import { MAX_AUTHOR_NAME, type PublishPreview } from '@hitaru/core';
import { Button, Text, TextField } from '@hitaru/ui';
import { goBack } from '@/components/Headers';
import { plural } from '@/shared/format';
import { LIMITS } from '@/shared/limits';
import type { PublishState } from './usePublish';

const keptText = (kept: number) =>
  `${plural(kept, 'card fica só com você', 'cards ficam só com você')}: os do diário e os trazidos do Anki.`;

/** Dá para publicar agora? */
export const canSubmit = (preview: PublishPreview | null) => Boolean(preview?.signedIn && preview.count > 0);

export function PublishForm({ state, preview }: { state: PublishState; preview: PublishPreview }) {
  const { draft, edit } = state;
  return (
    <>
      <Text color="textMuted">
        {plural(preview.count, 'card vai', 'cards vão')} para o Explorar, onde qualquer pessoa pode adicionar.
        Seu progresso e seu e-mail não aparecem.
      </Text>
      {preview.kept > 0 ? <Text color="textMuted">{keptText(preview.kept)}</Text> : null}
      <TextField label="Título" value={draft.title} onChangeText={(title) => edit({ title })} maxLength={LIMITS.title} />
      <TextField label="Descrição" value={draft.description} onChangeText={(description) => edit({ description })} maxLength={LIMITS.description} />
      <TextField label="Seu nome de autor" placeholder="como você quer aparecer" value={draft.authorName}
        onChangeText={(authorName) => edit({ authorName })} maxLength={MAX_AUTHOR_NAME} autoCorrect={false} />
    </>
  );
}

export function PublishActions({ state }: { state: PublishState }) {
  const { preview, busy, publish, unpublish } = state;
  const published = preview?.deck.visibility === 'public';
  const leaveIf = (action: () => Promise<boolean>) => async () => {
    if (await action()) goBack();
  };
  return (
    <>
      {canSubmit(preview) ? (
        <Button title={published ? 'Publicar nova versão' : 'Publicar'} variant="accent" size="lg" loading={busy} onPress={leaveIf(publish)} />
      ) : null}
      {published ? <Button title="Retirar do Explorar" variant="ghost" disabled={busy} onPress={leaveIf(unpublish)} /> : null}
    </>
  );
}
