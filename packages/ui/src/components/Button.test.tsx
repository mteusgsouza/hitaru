import { fireEvent, screen } from '@testing-library/react-native';
import { darkTheme, lightTheme } from '../theme/themes';
import { renderWithTheme } from '../testing/renderWithTheme';
import { Button } from './Button';
import { buttonColors } from './buttonVariants';

describe('Button', () => {
  it('dispara onPress', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button title="Estudar agora" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Estudar agora' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('não dispara quando desabilitado', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button title="Salvar" disabled onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('mostra carregando e fica ocupado', async () => {
    await renderWithTheme(<Button title="Enviar" loading />);

    expect(screen.queryByText('Enviar')).toBeNull();
    expect(screen.getByRole('button')).toBeBusy();
  });
});

describe('buttonColors', () => {
  it('troca de cor junto com o tema, sem mudar o componente', () => {
    expect(buttonColors(lightTheme, 'accent').backgroundColor).toBe(lightTheme.colors.accent);
    expect(buttonColors(darkTheme, 'accent').backgroundColor).toBe(darkTheme.colors.accent);
  });
});
