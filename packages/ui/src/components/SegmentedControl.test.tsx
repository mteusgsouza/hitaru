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

  it('depois de medida, a marca fica sob a opção escolhida', async () => {
    await renderWithTheme(<SegmentedControl options={options} value="month" onChange={jest.fn()} />);
    expect(screen.queryByTestId('segment-marker')).toBeNull();

    const layout = { x: 80, y: 3, width: 50, height: 32 };
    await fireEvent(screen.getByRole('button', { name: 'Mês' }), 'layout', { nativeEvent: { layout } });

    expect(screen.getByTestId('segment-marker')).toHaveStyle({
      width: 50, height: 32, transform: [{ translateX: 80 }, { translateY: 3 }],
    });
  });

  it('a marca não encolhe quando a tela é coberta e tudo passa a medir zero', async () => {
    await renderWithTheme(<SegmentedControl options={options} value="month" onChange={jest.fn()} />);
    const month = screen.getByRole('button', { name: 'Mês' });

    await fireEvent(month, 'layout', { nativeEvent: { layout: { x: 80, y: 3, width: 50, height: 32 } } });
    await fireEvent(month, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 0, height: 0 } } });

    expect(screen.getByTestId('segment-marker')).toHaveStyle({ width: 50, height: 32 });
  });
});
