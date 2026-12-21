import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { Chip } from './Chip';

describe('Chip', () => {
  it('expõe o estado selecionado para leitores de tela', async () => {
    await renderWithTheme(<Chip label="Kanji" selected />);

    expect(screen.getByRole('button', { name: 'Kanji' })).toBeSelected();
  });

  it('dispara onPress', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Chip label="Kana" onPress={onPress} />);

    await fireEvent.press(screen.getByText('Kana'));

    expect(onPress).toHaveBeenCalled();
  });
});
