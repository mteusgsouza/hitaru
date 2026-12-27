import { act, fireEvent, screen } from '@testing-library/react-native';
import { Text } from '../components/Text';
import { ThemeProvider } from '../theme/ThemeProvider';
import { lightTheme } from '../theme/themes';
import { renderWithTheme } from '../testing/renderWithTheme';
import { Expandable } from './Expandable';

const drawer = (open: boolean) => (
  <Expandable open={open}>
    <Text testID="content">detalhes</Text>
  </Expandable>
);
const themed = (element: React.ReactElement) => <ThemeProvider theme={lightTheme}>{element}</ThemeProvider>;

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('Expandable', () => {
  it('fechado, o conteúdo não existe na tela', async () => {
    await renderWithTheme(drawer(false));
    expect(screen.queryByText('detalhes')).toBeNull();
  });

  it('abre até a altura do conteúdo e, ao fechar, só some no fim da animação', async () => {
    const { rerender } = await renderWithTheme(drawer(false));
    await rerender(themed(drawer(true)));
    const content = screen.getByTestId('content').parent!;
    await fireEvent(content, 'layout', { nativeEvent: { layout: { height: 120 } } });
    expect(content.parent).toHaveStyle({ height: 120 });

    await rerender(themed(drawer(false)));
    expect(screen.getByText('detalhes')).toBeOnTheScreen();
    await act(async () => jest.runOnlyPendingTimers());
    expect(screen.queryByText('detalhes')).toBeNull();
  });
});
