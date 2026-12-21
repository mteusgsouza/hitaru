import { ThemeProvider } from '@hitaru/ui';
import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { TabGate } from './TabGate';

describe('TabGate', () => {
  it('avisa enquanto outra aba usa o banco e continua quando libera', async () => {
    let release = () => {};
    const hold = (onReady: () => void, onBusy: () => void) => {
      release = onReady;
      onBusy();
    };
    await render(
      <ThemeProvider>
        <TabGate hold={hold}>
          <Text>app</Text>
        </TabGate>
      </ThemeProvider>,
    );
    expect(screen.getByText('O Hitaru já está aberto em outra aba')).toBeOnTheScreen();
    expect(screen.queryByText('app')).toBeNull();

    await act(async () => release());
    expect(screen.getByText('app')).toBeOnTheScreen();
  });
});
