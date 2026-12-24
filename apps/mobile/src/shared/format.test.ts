import { formatDay, formatInterval, greeting } from './format';

const now = new Date(2026, 11, 20, 10, 0);
const after = (minutes: number) => new Date(now.getTime() + minutes * 60_000);

describe('format', () => {
  it.each([
    [0, '< 1 min'],
    [10, '10 min'],
    [180, '3 h'],
    [1440, '1 dia'],
    [5760, '4 dias'],
    [43_200, '1 mês'],
    [86_400, '2 meses'],
    [788_400, '1,5 ano'],
    [1_051_200, '2 anos'],
  ])('intervalo de %i minutos', (minutes, label) => {
    expect(formatInterval(now, after(minutes))).toBe(label);
  });

  it('data e saudação', () => {
    expect(formatDay(now)).toBe('Domingo, 20 de dezembro');
    expect(greeting(now)).toBe('おはよう！');
    expect(greeting(new Date(2026, 11, 20, 20))).toBe('こんばんは！');
  });
});
