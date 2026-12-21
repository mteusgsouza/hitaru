import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { Badge } from './Badge';
import { IconButton } from './IconButton';
import { ListItem } from './ListItem';

describe('ListItem', () => {
  it('mostra ícone, título, meta e item à direita, e responde ao toque', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <ListItem glyph="漢" title="Kanji N5" meta="80 kanji" trailing={<Badge label="24" />} onPress={onPress} />,
    );

    expect(screen.getByText('漢')).toBeOnTheScreen();
    expect(screen.getByText('80 kanji')).toBeOnTheScreen();
    expect(screen.getByText('24')).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Kanji N5'));
    expect(onPress).toHaveBeenCalled();
  });

  it('a ação à direita não dispara o toque da linha', async () => {
    const onPress = jest.fn();
    const onAdd = jest.fn();
    await renderWithTheme(
      <ListItem title="Kanji N5" onPress={onPress} action={<IconButton icon="plus" label="Adicionar" onPress={onAdd} />} />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Adicionar' }));
    expect(onAdd).toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
  });
});
