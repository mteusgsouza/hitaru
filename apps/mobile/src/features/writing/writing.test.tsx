import { strokesOf } from '@hitaru/handwriting';
import { act, renderHook } from '@testing-library/react-native';
import { anItem } from '@/testing/anItem';
import { feedbackOf } from './feedback';
import { useWriting } from './useWriting';

const item = anItem('writing', { expression: '人口' });
const [person, mouth] = strokesOf('人口').map((c) => c.points.map((s) => [...s]));

describe('useWriting', () => {
  it('confere traço a traço e passa ao próximo caractere', async () => {
    const { result } = await renderHook(() => useWriting(item));
    expect(result.current).toMatchObject({ guide: true, guided: true, isLast: false });
    await act(async () => result.current.draw(person![0]!));
    await act(async () => result.current.verify());
    expect(result.current.grade).toMatchObject({ correct: 1, mistake: null, complete: false });
    expect(result.current.start).toEqual(person![1]![0]);

    await act(async () => result.current.draw(person![1]!));
    await act(async () => result.current.verify());
    expect(result.current.grade?.complete).toBe(true);
    await act(async () => result.current.next());
    expect(result.current).toMatchObject({ index: 1, isLast: true, strokes: [], mistakes: 0 });
    expect(result.current.current.char).toBe('口');
  });

  it('desenhar depois de um erro descarta os traços errados', async () => {
    const { result } = await renderHook(() => useWriting(item));
    await act(async () => result.current.draw(person![0]!));
    await act(async () => result.current.draw(mouth![0]!));
    await act(async () => result.current.verify());
    expect(result.current).toMatchObject({ mistakes: 1, nextStroke: 2, grade: { mistake: { index: 1 } } });
    await act(async () => result.current.draw(person![1]!));
    await act(async () => result.current.verify());
    expect(result.current).toMatchObject({ mistakes: 1, grade: { complete: true } });
  });
});

describe('feedbackOf', () => {
  it('explica o erro ou onde continuar', () => {
    const base = { correct: 1, total: 3, complete: false, mistake: null };
    expect(feedbackOf(base).message).toContain('Traço 1 correto. Comece o próximo');
    expect(feedbackOf({ ...base, mistake: { index: 1, problem: 'reversed' } })).toEqual({
      tone: 'error',
      message: 'Traço 2: comece pela outra ponta.',
    });
    expect(feedbackOf({ ...base, correct: 3, complete: true }).message).toBe('Os 3 traços estão corretos!');
  });
});
