import { LogImmersion } from '@hitaru/core';
import { ThemeProvider } from '@hitaru/ui';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { entryMeta } from '@/shared/immersionLabels';
import { newContext } from '@/testing/renderServiceHook';
import { EntryFields } from './EntryFields';
import { emptyDraft, toInput, type EntryDraft } from './entryDraft';

let draft: EntryDraft;

function Form() {
  const [current, setDraft] = useState(emptyDraft);
  draft = current;
  return <EntryFields draft={current} patch={(p) => setDraft((d) => ({ ...d, ...p }))} editing={false} />;
}

const EPISODE = 'Episódio ou capítulo (opcional)';

describe('campos do registro', () => {
  beforeEach(async () => void (await render(<Form />, { wrapper: ThemeProvider })));

  it('na live, pergunta do chat no lugar do episódio', async () => {
    expect(screen.getByLabelText(EPISODE)).toBeOnTheScreen();
    expect(screen.queryByText('Participei')).toBeNull();

    await fireEvent.press(screen.getByText('Live'));
    expect(screen.queryByLabelText(EPISODE)).toBeNull();
    expect(screen.getByLabelText('Título ou canal')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Participei'));
    expect(toInput(draft, new Date())).toMatchObject({ kind: 'live', joinedChat: true });
    await fireEvent.press(screen.getByText('Só assisti'));
    expect(draft.joinedChat).toBe(false);
  });

  it('no vídeo, não pede episódio nem chat', async () => {
    await fireEvent.press(screen.getByText('Vídeo'));
    expect(screen.queryByLabelText(EPISODE)).toBeNull();
    expect(screen.queryByText('Participei')).toBeNull();
  });
});

it('o diário mostra quando a pessoa participou do chat', async () => {
  const ctx = newContext();
  const at = new Date(2026, 11, 20);
  const input = { kind: 'live' as const, title: 'Canal', minutes: 60, consumedAt: at };
  const log = new LogImmersion(ctx);
  expect(entryMeta(await log.execute({ ...input, joinedChat: true }), at)).toBe('Live · com chat · 1h · hoje');
  expect(entryMeta(await log.execute(input), at)).toBe('Live · 1h · hoje');
});
