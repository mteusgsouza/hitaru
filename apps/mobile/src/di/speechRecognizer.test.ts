import { createSpeechRecognizer } from './speechRecognizer';

describe('createSpeechRecognizer', () => {
  afterEach(() => Reflect.deleteProperty(globalThis, '__TAURI_INTERNALS__'));

  it('no desktop, o modo Falar fica na autoavaliação', async () => {
    Object.assign(globalThis, { __TAURI_INTERNALS__: {} });
    const speech = await createSpeechRecognizer();
    expect(speech.isAvailable()).toBe(false);
    expect(await speech.listen()).toEqual({ failure: 'unavailable' });
  });
});
