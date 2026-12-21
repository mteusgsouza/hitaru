import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { lightTheme } from '../theme/themes';
import { StatBars } from './StatBars';

describe('StatBars', () => {
  it('faz barras proporcionais e destaca a última', async () => {
    const data = [
      { label: 'jul', value: 0 },
      { label: 'ago', value: 100 },
    ];
    await renderWithTheme(<StatBars data={data} label="Cards dominados" height={80} />);

    const [first, last] = screen.getAllByTestId('stat-bar');
    expect(first).toHaveStyle({ height: 4, backgroundColor: lightTheme.colors.chartBar });
    expect(last).toHaveStyle({ height: 60, backgroundColor: lightTheme.colors.accent });
    expect(screen.getByLabelText('Cards dominados. jul: 0, ago: 100')).toBeOnTheScreen();
  });

  it('destaca a barra pedida com as cores de superfície escura', async () => {
    const data = [
      { label: 'S', value: 10 },
      { label: 'T', value: 10 },
    ];
    await renderWithTheme(<StatBars data={data} label="Minutos" highlight={0} onInverse />);

    const [first, last] = screen.getAllByTestId('stat-bar');
    expect(first).toHaveStyle({ backgroundColor: lightTheme.colors.inverseAccent });
    expect(last).toHaveStyle({ backgroundColor: lightTheme.colors.chartBar });
  });
});
