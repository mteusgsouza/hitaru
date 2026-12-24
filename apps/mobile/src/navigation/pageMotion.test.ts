import { enterMotion, nativeAnimation, returnMotion } from './pageMotion';

describe('movimento das telas', () => {
  it.each([
    ['deck/[id]', 'default', 'forward', 'back'],
    ['progress/index', 'default', 'forward', 'back'],
    ['entry/form', 'slide_from_bottom', 'sheet', 'fade'],
    ['study', 'fade_from_bottom', 'dive', 'fade'],
  ])('%s: %s no celular, %s e %s na web', (name, native, enter, back) => {
    expect(nativeAnimation(name, false)).toBe(native);
    expect(enterMotion(name)).toBe(enter);
    expect(returnMotion(name)).toBe(back);
  });

  it('com movimento reduzido, toda tela do celular só esmaece', () => {
    expect(['deck/[id]', 'entry/form', 'study'].map((name) => nativeAnimation(name, true))).toEqual(['fade', 'fade', 'fade']);
  });
});
