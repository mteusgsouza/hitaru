import Storage from 'expo-sqlite/kv-store';

/** Preferências só deste aparelho, lidas na hora: servem antes de o banco do app abrir. */
export const deviceStorage = {
  read: (key: string): string | null => Storage.getItemSync(key),
  write: (key: string, value: string): void => Storage.setItemSync(key, value),
};
