import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../components/Button';
import { ThemeProvider, useThemePreference } from './ThemeProvider';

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
