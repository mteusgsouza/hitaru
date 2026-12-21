import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('tem rótulo acessível e dispara onPress', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<IconButton icon="settings" label="Configurações" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Configurações' }));

    expect(onPress).toHaveBeenCalled();
  });
});
