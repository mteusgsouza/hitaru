import { ThemeProvider } from '@hitaru/ui';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { DateField } from './DateField';

const now = new Date(2026, 11, 24, 15);

function Field({ initial = '', error = null }: { initial?: string; error?: string | null }) {
  const [value, setValue] = useState(initial);
  return (
    <ThemeProvider>
      <DateField label="Data da prova" value={value} onChange={setValue} error={error} now={now} />
    </ThemeProvider>
  );
}
const field = () => screen.getByLabelText('Data da prova');
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

describe('DateField', () => {
  it('formata o que a pessoa digita', async () => {
    await render(<Field />);
    await fireEvent.changeText(field(), '04072027');
    expect(field()).toHaveDisplayValue('04/07/2027');
  });

  it('escolher um dia no calendário preenche o campo e fecha', async () => {
    await render(<Field />);
    await press('Abrir o calendário');
    expect(screen.getByText('Dezembro 2026')).toBeOnTheScreen();
    await press('Mês seguinte');
    await press('10 de janeiro de 2027');
    expect(field()).toHaveDisplayValue('10/01/2027');
    expect(screen.queryByText('Janeiro 2027')).toBeNull();
  });

  it('abre no mês da data que já está no campo e não oferece dias que passaram', async () => {
    const { unmount } = await render(<Field initial="04/07/2027" />);
    await press('Abrir o calendário');
    expect(screen.getByRole('button', { name: '4 de julho de 2027' })).toBeSelected();
    await unmount();

    await render(<Field />);
    await press('Abrir o calendário');
    expect(screen.getByRole('button', { name: '23 de dezembro de 2026' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '24 de dezembro de 2026' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Mês anterior' })).toBeDisabled();
  });

  it('não reclama de uma data pela metade enquanto ela é digitada', async () => {
    await render(<Field initial="04/0" error="Escreva a data." />);
    await fireEvent(field(), 'focus');
    expect(screen.queryByText('Escreva a data.')).toBeNull();
    await fireEvent(field(), 'blur');
    expect(screen.getByText('Escreva a data.')).toBeOnTheScreen();
  });
});
