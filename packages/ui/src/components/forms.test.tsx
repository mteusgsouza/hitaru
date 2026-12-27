import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { CodeField } from './CodeField';
import { EmptyState } from './EmptyState';
import { RatingBar } from './RatingBar';
import { TextField } from './TextField';
import { TextLink } from './TextLink';
import { ToggleRow } from './ToggleRow';

describe('TextField', () => {
  it('é encontrado pelo rótulo mesmo escondido e repassa o texto', async () => {
    const onChangeText = jest.fn();
    await renderWithTheme(<TextField label="Buscar" hideLabel icon="search" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('Buscar'), 'n5');
    expect(onChangeText).toHaveBeenCalledWith('n5');
  });

  it('o foco marca a caixa inteira e ainda avisa quem usa o campo', async () => {
    const [onFocus, onBlur] = [jest.fn(), jest.fn()];
    await renderWithTheme(<TextField label="Buscar" onFocus={onFocus} onBlur={onBlur} />);
    const box = () => screen.getByLabelText('Buscar').parent!.parent!;
    await fireEvent(screen.getByLabelText('Buscar'), 'focus');
    expect(box()).toHaveStyle({ outlineWidth: 1 });
    await fireEvent(screen.getByLabelText('Buscar'), 'blur');
    expect(box()).not.toHaveStyle({ outlineWidth: 1 });
    expect([onFocus, onBlur].map((fn) => fn.mock.calls.length)).toEqual([1, 1]);
  });

  it('mostra e esconde a senha', async () => {
    await renderWithTheme(<TextField label="Senha" labelInside secureTextEntry />);
    expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar a senha' }));
    expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: 'Esconder a senha' })).toBeTruthy();
  });

  it('tem um botão próprio no fim da caixa, que diz se o que abre está aberto', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<TextField label="Data" action={{ icon: 'calendar', label: 'Abrir o calendário', onPress, expanded: false }} />);
    const button = screen.getByRole('button', { name: 'Abrir o calendário' });
    expect(button).toBeCollapsed();
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('o erro toma o lugar da dica e é anunciado', async () => {
    const { unmount } = await renderWithTheme(<TextField label="Senha" hint="Mínimo de 8 caracteres" />);
    expect(screen.getByText('Mínimo de 8 caracteres')).toBeTruthy();
    await unmount();
    await renderWithTheme(<TextField label="Senha" hint="Mínimo de 8 caracteres" error="Digite a senha." />);
    expect(screen.queryByText('Mínimo de 8 caracteres')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent('Digite a senha.');
  });
});

describe('CodeField', () => {
  it('aceita um código colado com espaços e só guarda os seis dígitos', async () => {
    const onChange = jest.fn();
    await renderWithTheme(<CodeField label="Código" value="" onChange={onChange} />);
    await fireEvent.changeText(screen.getByLabelText('Código'), ' 482 9157');
    expect(onChange).toHaveBeenCalledWith('482915');
  });
});

describe('TextLink', () => {
  it('responde ao toque só quando está ativo', async () => {
    const onPress = jest.fn();
    const { unmount } = await renderWithTheme(<TextLink title="Já tenho conta" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByRole('link', { name: 'Já tenho conta' }));
    expect(onPress).not.toHaveBeenCalled();
    await unmount();
    await renderWithTheme(<TextLink title="Já tenho conta" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('link', { name: 'Já tenho conta' }));
    expect(onPress).toHaveBeenCalledTimes(1);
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
    await fireEvent.press(screen.getByRole('button', { name: 'Acertei, 10 min' }));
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
