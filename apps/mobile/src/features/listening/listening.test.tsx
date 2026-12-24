import { fireEvent, screen } from '@testing-library/react-native';
import { anItem } from '@/testing/anItem';
import { renderExercise } from '@/testing/renderExercise';
import { newContext } from '@/testing/renderServiceHook';
import { ListeningExercise } from './ListeningExercise';

const item = anItem('listening', { expression: '図書館', reading: 'としょかん', meaning: 'biblioteca' });

describe('ListeningExercise', () => {
  it('toca ao abrir, repete devagar e só mostra o texto na resposta', async () => {
    const ctx = newContext();
    const onRate = await renderExercise(ListeningExercise, item, ctx);
    await fireEvent.press(await screen.findByText('Devagar'));
    expect(ctx.voice.spoken).toEqual([{ text: 'としょかん', slow: false }, { text: 'としょかん', slow: true }]);
    expect(screen.queryByText('図書館')).toBeNull();
    await fireEvent.press(screen.getByText('Mostrar resposta'));
    expect(screen.getByText('図書館')).toBeTruthy();
    expect(screen.getByText('biblioteca')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Acertei, 3 dias'));
    expect(onRate).toHaveBeenCalledWith('good');
  });

  it('explica quando o aparelho não tem voz em japonês', async () => {
    const ctx = newContext();
    ctx.voice.available = false;
    await renderExercise(ListeningExercise, item, ctx);
    expect(await screen.findByText(/não tem uma voz em japonês/)).toBeTruthy();
    expect(ctx.voice.spoken).toEqual([]);
  });
});
