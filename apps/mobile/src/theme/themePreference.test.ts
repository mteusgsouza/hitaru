import { loadThemePreference, saveThemePreference } from './themePreference';

const mockSaved = new Map<string, string>();
jest.mock('@/di/deviceStorage', () => ({
  deviceStorage: {
    read: (key: string) => mockSaved.get(key) ?? null,
    write: (key: string, value: string) => void mockSaved.set(key, value),
  },
}));

it('sem escolha segue o sistema; a escolha volta ao reabrir', () => {
  expect(loadThemePreference()).toBe('system');
  saveThemePreference('dark');
  expect(loadThemePreference()).toBe('dark');
});

it('um valor desconhecido não quebra a abertura', () => {
  mockSaved.set([...mockSaved.keys()][0]!, 'roxo');
  expect(loadThemePreference()).toBe('system');
});
