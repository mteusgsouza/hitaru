import { fireEvent, screen } from '@testing-library/react-native';
import { anItem } from '@/testing/anItem';
import { renderExercise } from '@/testing/renderExercise';
import { newContext } from '@/testing/renderServiceHook';
import { SpeakingExercise } from './SpeakingExercise';

const item = anItem('speaking', { expression: '図書館', reading: 'としょかん', meaning: 'biblioteca' });
const speak = async () => fireEvent.press(await screen.findByLabelText('Começar a falar'));

describe('SpeakingExercise', () => {
  it('tenta de novo depois de errar e se avalia ao acertar', async () => {
    const ctx = newContext();
    ctx.speech.outcomes.push({ heard: ['学校'] }, { heard: ['都市', 'としょかん'] });
    const onRate = await renderExercise(SpeakingExercise, item, ctx);

    await speak();
    expect(await screen.findByText('Ainda não')).toBeTruthy();
    expect(screen.queryByText('図書館')).toBeNull();
    await speak();
    expect(await screen.findByText('Correto · leitura confere')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Acertei, 3 dias'));
    expect(onRate).toHaveBeenCalledWith('good');
  });

  it('explica quando não ouviu nada', async () => {
    await renderExercise(SpeakingExercise, item, newContext());
    await speak();
    expect(await screen.findByText(/Não ouvi nada/)).toBeTruthy();
  });

  it('sem reconhecimento de fala vira autoavaliação', async () => {
    const ctx = newContext();
    ctx.speech.available = false;
    await renderExercise(SpeakingExercise, item, ctx);
    expect(await screen.findByText(/confira a resposta/)).toBeTruthy();
    expect(screen.queryByLabelText('Começar a falar')).toBeNull();
    await fireEvent.press(screen.getByText('Mostrar resposta'));
    expect(await screen.findByText('図書館')).toBeTruthy();
  });
});
