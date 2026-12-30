import { ThemeProvider } from '@hitaru/ui';
import { render, screen } from '@testing-library/react-native';
import { anItem } from '@/testing/anItem';
import { Flashcard } from './Flashcard';

const show = (meaning: string, revealed = false) =>
  render(<Flashcard item={anItem('recall', { expression: '猫舌', meaning })} revealed={revealed} onReveal={jest.fn()} />, { wrapper: ThemeProvider });

describe('Flashcard no modo Lembrar', () => {
  it('começa pelo significado e esconde o japonês', async () => {
    await show('língua de gato');
    expect(screen.getByText('língua de gato')).toBeOnTheScreen();
    expect(screen.queryByText('猫舌')).toBeNull();
  });

  it('sem significado, mostra o japonês em vez de um card em branco', async () => {
    await show('');
    expect(screen.getByText('猫舌')).toBeOnTheScreen();
  });

  it('a resposta diz onde escrever o significado que falta', async () => {
    await show(' ', true);
    expect(screen.getAllByText('猫舌')).toHaveLength(1);
    expect(screen.getByText(/^Sem significado/)).toBeOnTheScreen();
  });
});
