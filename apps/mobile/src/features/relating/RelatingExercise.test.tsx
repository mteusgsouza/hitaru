import { RELATION_FIELDS, wordsToText } from '@hitaru/core';
import { fireEvent, screen } from '@testing-library/react-native';
import { anItem } from '@/testing/anItem';
import { renderExercise } from '@/testing/renderExercise';
import { newContext } from '@/testing/renderServiceHook';
import { RelatingExercise } from './RelatingExercise';

const words = (...rows: [string, string, string][]) =>
  wordsToText(rows.map(([expression, reading, meaning]) => ({ expression, reading, meaning })));
const wrong = words(['朝ご飯', 'あさごはん', 'café da manhã'], ['昼ご飯', 'ひるごはん', 'almoço'], ['お弁当', 'おべんとう', 'marmita']);

const dinner = anItem('relating', {
  expression: '晩ご飯', reading: 'ばんごはん', meaning: 'jantar',
  extra: {
    [RELATION_FIELDS.relation]: 'synonym', [RELATION_FIELDS.tip]: 'dica de uso', [RELATION_FIELDS.wrong]: wrong,
    [RELATION_FIELDS.right]: words(['夕飯', 'ゆうはん', 'janta'], ['夕食', 'ゆうしょく', 'jantar (formal)']),
  },
});
const umbrella = anItem('relating', {
  expression: '傘をさす', reading: 'かさをさす', meaning: 'abrir o guarda-chuva',
  extra: {
    [RELATION_FIELDS.relation]: 'pair', [RELATION_FIELDS.prompt]: '傘を＿＿', [RELATION_FIELDS.wrong]: wrong,
    [RELATION_FIELDS.right]: words(['さす', 'さす', 'abrir']),
  },
});

async function answer(...choices: string[]) {
  for (const choice of choices) await fireEvent.press(await screen.findByLabelText(choice));
  await fireEvent.press(screen.getByText('Verificar'));
}

describe('RelatingExercise', () => {
  it('com as duas certas vale "bom"; só depois mostra os significados e a dica', async () => {
    const onRate = await renderExercise(RelatingExercise, dinner, newContext());
    expect(await screen.findByText('Escolha as 2 palavras de mesmo sentido')).toBeTruthy();
    expect(screen.queryByText('jantar')).toBeNull();
    expect(screen.queryByText('almoço')).toBeNull();
    await answer('夕飯', '夕食');
    expect(await screen.findByText('Correto!')).toBeTruthy();
    expect(screen.getByText('dica de uso')).toBeTruthy();
    expect(screen.getByText('almoço')).toBeTruthy();
    await fireEvent.press(screen.getByText('Continuar'));
    expect(onRate).toHaveBeenCalledWith('good');
  });

  it('faltar uma vale "difícil" e aponta qual', async () => {
    const onRate = await renderExercise(RelatingExercise, dinner, newContext());
    await answer('夕食');
    expect(await screen.findByText('Faltou 夕飯. dica de uso')).toBeTruthy();
    expect(screen.getByLabelText('夕飯, janta, faltou esta')).toBeTruthy();
    await fireEvent.press(screen.getByText('Continuar'));
    expect(onRate).toHaveBeenCalledWith('hard');
  });

  it('não deixa escolher mais do que o pedido, e dá para trocar', async () => {
    const onRate = await renderExercise(RelatingExercise, dinner, newContext());
    await answer('夕食', 'お弁当', '夕飯');
    expect(await screen.findByLabelText('お弁当, marmita, errada')).toBeTruthy();
    await fireEvent.press(screen.getByText('Continuar'));
    expect(onRate).toHaveBeenCalledWith('again');
  });

  it('na frase com lacuna mostra o sentido antes, e a frase inteira depois', async () => {
    const onRate = await renderExercise(RelatingExercise, umbrella, newContext());
    expect(await screen.findByText('傘を＿＿')).toBeTruthy();
    expect(screen.getByText('abrir o guarda-chuva')).toBeTruthy();
    await answer('お弁当', 'さす');
    expect(await screen.findByText('傘をさす')).toBeTruthy();
    await fireEvent.press(screen.getByText('Continuar'));
    expect(onRate).toHaveBeenCalledWith('good');
  });
});
