import { fireEvent, screen } from '@testing-library/react-native';
import { anItem } from '@/testing/anItem';
import { renderExercise } from '@/testing/renderExercise';
import { newContext } from '@/testing/renderServiceHook';
import { BuildingExercise } from './BuildingExercise';

const extra = { segments: '朝|パン|を|食べます', acceptedAnswers: 'パン|を|朝|食べます', distractors: 'が' };
const item = anItem('building', { expression: '朝パンを食べます。', meaning: 'Como pão de manhã.', extra });

async function pick(...words: string[]) {
  for (const word of words) await fireEvent.press(await screen.findByLabelText(word));
}

describe('BuildingExercise', () => {
  it('acerto de primeira vale "bom" e mostra a outra ordem', async () => {
    const onRate = await renderExercise(BuildingExercise, item, newContext());
    await pick('朝', 'パン', 'を', '食べます');
    await fireEvent.press(screen.getByText('Verificar'));
    expect(await screen.findByText('Também vale: パンを朝食べます')).toBeTruthy();
    await fireEvent.press(screen.getByText('Continuar'));
    expect(onRate).toHaveBeenCalledWith('good');
  });

  it('erro mostra a peça trocada, deixa corrigir e volta logo', async () => {
    const onRate = await renderExercise(BuildingExercise, item, newContext());
    await pick('朝', 'パン', 'が', '食べます');
    await fireEvent.press(screen.getByText('Verificar'));
    expect(await screen.findByText('Peça 3: use を em vez de が.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Tentar de novo'));
    await pick('Remover が', 'Remover 食べます', 'を', '食べます');
    await fireEvent.press(screen.getByText('Verificar'));
    await fireEvent.press(await screen.findByText('Continuar'));
    expect(onRate).toHaveBeenCalledWith('again');
  });
});
