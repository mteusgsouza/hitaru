import { socialProviders } from './cloud';

afterEach(() => Reflect.deleteProperty(globalThis, '__TAURI_INTERNALS__'));

it('só oferece os serviços configurados', () => {
  expect(socialProviders(undefined)).toEqual([]);
  expect(socialProviders('')).toEqual([]);
  expect(socialProviders(' Apple, google, outro')).toEqual(['google', 'apple']);
});

it('no desktop, só há contas por e-mail', () => {
  Object.assign(globalThis, { __TAURI_INTERNALS__: {} });
  expect(socialProviders('google')).toEqual([]);
});
