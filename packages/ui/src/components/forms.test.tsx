import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { EmptyState } from './EmptyState';
import { RatingBar } from './RatingBar';
import { TextField } from './TextField';
import { ToggleRow } from './ToggleRow';

describe('TextField', () => {
  it('é encontrado pelo rótulo mesmo escondido e repassa o texto', async () => {
    const onChangeText = jest.fn();
    await renderWithTheme(<TextField label="Buscar" hideLabel icon="search" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Buscar'), 'n5');
    expect(onChangeText).toHaveBeenCalledWith('n5');
  });
});

describe('ToggleRow', () => {
  it('alterna o estado ao tocar', async () => {
    const onChange = jest.fn();
    await renderWithTheme(<ToggleRow title="Lembrar" description="Antes" checked={false} onChange={onChange} />);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Lembrar' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe('RatingBar', () => {
  it('mostra o intervalo de cada botão e informa a escolha', async () => {
    const onRate = jest.fn();
    const intervals = { again: '1 min', hard: '6 min', good: '10 min', easy: '4 dias' };
    await renderWithTheme(<RatingBar intervals={intervals} onRate={onRate} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Bom, 10 min' }));
    expect(onRate).toHaveBeenCalledWith('good');
    expect(screen.getByText('4 dias')).toBeTruthy();
  });
});

describe('EmptyState', () => {
  it('mostra título e mensagem', async () => {
    await renderWithTheme(<EmptyState glyph="記" title="Em breve" message="O diário está chegando." />);
    expect(screen.getByText('Em breve')).toBeTruthy();
    expect(screen.getByText('O diário está chegando.')).toBeTruthy();
  });
});
