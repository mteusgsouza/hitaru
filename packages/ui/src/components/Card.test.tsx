import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { Card } from './Card';
import { Text } from './Text';

describe('Card', () => {
  it('sem onPress não é botão', async () => {
    await renderWithTheme(
      <Card>
        <Text>Resumo</Text>
      </Card>,
    );

    expect(screen.getByText('Resumo')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('com onPress vira botão', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <Card accessibilityLabel="Abrir" onPress={onPress}>
        <Text>Deck</Text>
      </Card>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Abrir' }));

    expect(onPress).toHaveBeenCalled();
  });

  it('com fill, ocupa a altura do lugar', async () => {
    await renderWithTheme(
      <Card fill testID="card" onPress={jest.fn()}>
        <Text>Atalho</Text>
      </Card>,
    );

    expect(screen.getByRole('button')).toHaveStyle({ flexGrow: 1 });
    expect(screen.getByTestId('card')).toHaveStyle({ flexGrow: 1 });
  });
});
