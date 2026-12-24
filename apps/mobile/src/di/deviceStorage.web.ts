export const deviceStorage = {
  read: (key: string): string | null => window.localStorage.getItem(key),
  write: (key: string, value: string): void => window.localStorage.setItem(key, value),
};
