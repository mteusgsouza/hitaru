import { screen } from '@testing-library/react-native';
import { newContext } from '@/testing/renderServiceHook';
import { renderWithServices } from '@/testing/renderWithServices';
import { ExamHeader } from './ExamHeader';

const MINUTE = 60_000;

describe('ExamHeader', () => {
  it.each([
    [0, 30 * MINUTE, '1/30 · 30:00'],
    [23, 9 * MINUTE + 11_000, '24/30 · 9:11'],
  ])('na questão de índice %i, o contador ocupa sempre o mesmo espaço', async (index, remainingMs, text) => {
    await renderWithServices(<ExamHeader index={index} total={30} remainingMs={remainingMs} />, newContext());
    expect(await screen.findByText(text)).toHaveStyle({ position: 'absolute', fontVariant: ['tabular-nums'] });
    const widest = screen.getByText('30/30 · 00:00', { includeHiddenElements: true });
    expect(widest).toHaveStyle({ opacity: 0, fontVariant: ['tabular-nums'] });
    expect(screen.queryByText('30/30 · 00:00', { includeHiddenElements: false })).toBeNull();
  });
});
