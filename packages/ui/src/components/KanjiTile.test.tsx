import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { KanjiTile } from './KanjiTile';

describe('KanjiTile', () => {
  it('escala o caractere com o ladrilho', async () => {
    await renderWithTheme(<KanjiTile glyph="漢" size={48} />);

    expect(screen.getByText('漢')).toHaveStyle({ fontSize: 24 });
  });
});
