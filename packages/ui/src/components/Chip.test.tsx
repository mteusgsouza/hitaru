import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { Chip } from './Chip';

describe('Chip', () => {
  it('expõe o estado selecionado para leitores de tela', async () => {
    await renderWithTheme(<Chip label="Kanji" selected />);

    expect(screen.getByRole('button', { name: 'Kanji' })).toBeSelected();
  });

  it('um rótulo comprido é cortado numa linha, sem passar da tela', async () => {
    await renderWithTheme(<Chip label="Um título de deck bem comprido" />);

    expect(screen.getByText(/^Um título/).props.numberOfLines).toBe(1);
    expect(screen.getByRole('button')).toHaveStyle({ maxWidth: '100%' });
  });

  it('dispara onPress', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Chip label="Kana" onPress={onPress} />);

    await fireEvent.press(screen.getByText('Kana'));

    expect(onPress).toHaveBeenCalled();
  });
});
