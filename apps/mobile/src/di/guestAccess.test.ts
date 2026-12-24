import { Platform } from 'react-native';
import { guestAccess } from './guestAccess';

const os = Platform.OS;
const on = (name: typeof os) => Object.defineProperty(Platform, 'OS', { configurable: true, value: name });

afterEach(() => {
  on(os);
  Reflect.deleteProperty(globalThis, '__TAURI_INTERNALS__');
});

it('só o site e o desenvolvimento local dispensam conta', () => {
  on('android');
  expect(guestAccess(false)).toBe(false);
  expect(guestAccess(true)).toBe(true);
  on('web');
  expect(guestAccess(false)).toBe(true);
  Object.assign(globalThis, { __TAURI_INTERNALS__: {} });
  expect(guestAccess(false)).toBe(false);
});
