import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet } from 'react-native';
import { Button } from '../components/Button';
import { Text } from '../components/Text';
import { ThemeProvider, useThemePreference } from './ThemeProvider';
import { lightTheme } from './themes';

function Toggle() {
  const [preference, setPreference] = useThemePreference();
  return <Button title={preference} onPress={() => setPreference('light')} />;
}

it('parte da preferência guardada e avisa quando ela muda', async () => {
  const onChange = jest.fn();
  await render(
    <ThemeProvider initialPreference="dark" onPreferenceChange={onChange}>
      <Toggle />
    </ThemeProvider>,
  );
  expect(onChange).not.toHaveBeenCalled();

  await fireEvent.press(screen.getByRole('button', { name: 'dark' }));

  expect(screen.getByRole('button', { name: 'light' })).toBeOnTheScreen();
  expect(onChange).toHaveBeenCalledWith('light');
});

describe('texto conforme a largura da tela', () => {
  const original = Dimensions.get('window');
  afterEach(() => Dimensions.set({ window: original }));

  const sizesAt = async (width: number) => {
    Dimensions.set({ window: { ...original, width } });
    await render(
      <ThemeProvider initialPreference="light">
        <Text variant="title">Título</Text>
        <Text variant="kanji">学</Text>
      </ThemeProvider>,
    );
    return ['Título', '学'].map((text) => StyleSheet.flatten(screen.getByText(text).props.style).fontSize);
  };

  it('usa a escala normal acima de 360', async () => {
    const { title, kanji } = lightTheme.typography;
    expect(await sizesAt(361)).toEqual([title.fontSize, kanji.fontSize]);
  });

  it('encolhe na tela estreita, menos o kanji do estudo', async () => {
    expect(await sizesAt(360)).toEqual([22, lightTheme.typography.kanji.fontSize]);
  });
});
