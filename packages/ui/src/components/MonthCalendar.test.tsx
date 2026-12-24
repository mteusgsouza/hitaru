import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { lightTheme } from '../theme/themes';
import { MonthCalendar, type MonthCalendarDay } from './MonthCalendar';

const day = (n: number, overrides: Partial<MonthCalendarDay> = {}): MonthCalendarDay => ({
  id: `d${n}`,
  day: n,
  value: '',
  level: 0,
  marks: [],
  label: `${n} de dezembro: sem atividade`,
  ...overrides,
});

const days = [
  day(1, { value: '1h 25', level: 3, marks: ['circle', 'cross'], label: '1 de dezembro: 1h 25, cards, desafio' }),
  day(2),
  day(3, { disabled: true }),
];

describe('MonthCalendar', () => {
  it('cada dia se lê sem depender da cor e abre ao toque', async () => {
    const onSelect = jest.fn();
    await renderWithTheme(<MonthCalendar weekdays={['seg']} offset={1} days={days} selected="d2" onSelect={onSelect} />);

    const first = screen.getByRole('button', { name: '1 de dezembro: 1h 25, cards, desafio' });
    expect(first).toHaveStyle({ backgroundColor: lightTheme.colors.link });
    expect(screen.getByText('1h 25')).toHaveStyle({ color: lightTheme.colors.onLink });
    expect(screen.getByRole('button', { name: '2 de dezembro: sem atividade' })).toBeSelected();
    await fireEvent.press(first);
    expect(onSelect).toHaveBeenCalledWith('d1');
  });

  it('compacto, mostra só os números', async () => {
    await renderWithTheme(<MonthCalendar compact weekdays={['seg']} offset={0} days={days} onSelect={jest.fn()} />);

    expect(screen.getByRole('button', { name: /^1 de dezembro/ })).toHaveTextContent('1');
    expect(screen.queryByText('1h 25')).toBeNull();
  });

  it('um dia que ainda não chegou não abre', async () => {
    const onSelect = jest.fn();
    await renderWithTheme(<MonthCalendar weekdays={['seg']} offset={0} days={days} onSelect={onSelect} />);

    const future = screen.getByRole('button', { name: '3 de dezembro: sem atividade' });
    expect(future).toBeDisabled();
    await fireEvent.press(future);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
