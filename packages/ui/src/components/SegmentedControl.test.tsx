import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { SegmentedControl } from './SegmentedControl';

const options = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
] as const;

describe('SegmentedControl', () => {
  it('marca o selecionado e avisa a troca', async () => {
    const onChange = jest.fn();
    await renderWithTheme(<SegmentedControl options={options} value="week" onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Semana' })).toBeSelected();
    await fireEvent.press(screen.getByText('Mês'));

    expect(onChange).toHaveBeenCalledWith('month');
  });
});
