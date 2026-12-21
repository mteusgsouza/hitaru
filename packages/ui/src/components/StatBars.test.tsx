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
});
