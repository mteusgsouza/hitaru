import { MAX_AUTHOR_NAME, type PublishPreview } from '@hitaru/core';
import { Button, Text, TextField } from '@hitaru/ui';
import { goBack } from '@/components/Headers';
import { plural } from '@/shared/format';
import type { PublishState } from './usePublish';

const keptText = (kept: number) =>
  `${plural(kept, 'item fica só com você', 'itens ficam só com você')}: frases do diário e cards trazidos do Anki.`;

/** Dá para publicar agora? */
export const canSubmit = (preview: PublishPreview | null) => Boolean(preview?.signedIn && preview.count > 0);

export function PublishForm({ state, preview }: { state: PublishState; preview: PublishPreview }) {
  const { draft, edit } = state;
  return (
    <>
      <Text color="textMuted">
        {plural(preview.count, 'item vai', 'itens vão')} para o Explorar, onde qualquer pessoa pode adicionar.
        Seu progresso e seu e-mail não aparecem.
      </Text>
      {preview.kept > 0 ? <Text color="textMuted">{keptText(preview.kept)}</Text> : null}
      <TextField label="Título" value={draft.title} onChangeText={(title) => edit({ title })} maxLength={120} />
      <TextField label="Descrição" value={draft.description} onChangeText={(description) => edit({ description })} maxLength={1000} />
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
