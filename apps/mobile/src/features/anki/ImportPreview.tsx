import { ListItem, Text } from '@hitaru/ui';
import { plural } from '@/shared/format';
import { FieldPicker } from './FieldPicker';
import type { AnkiImportState } from './useAnkiImport';

/** O que vai entrar, antes de gravar. */
export function ImportPreview({ state }: { state: AnkiImportState }) {
  const { preview, mappings, setField } = state;
  if (!preview) return null;
  const { decks, noteTypes, cardCount, reviewCount, mediaCount } = preview;
  return (
    <>
      {decks.map(({ title, noteCount }) => (
        <ListItem key={title} glyph="札" title={title} meta={plural(noteCount, 'nota', 'notas')} />
      ))}
      <Text variant="caption" color="textMuted">
        {plural(cardCount, 'card', 'cards')} · {plural(reviewCount, 'resposta', 'respostas')} no histórico
      </Text>
      {mediaCount > 0 ? (
        <Text variant="caption" color="textMuted">
          As imagens e os áudios do deck não são importados.
        </Text>
      ) : null}
      <Text variant="heading">Confira os campos</Text>
      {noteTypes.map((type) => {
        const mapping = mappings.get(type.id);
        return mapping ? (
          <FieldPicker key={type.id} type={type} mapping={mapping} onChange={(role, field) => setField(type.id, role, field)} />
        ) : null;
      })}
    </>
  );
}
