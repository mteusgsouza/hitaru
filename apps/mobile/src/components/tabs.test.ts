import { isFocusRoute, tabOf, tabPath } from './tabs';

describe('abas', () => {
  it('liga endereço e aba nos dois sentidos', () => {
    expect(tabPath('index')).toBe('/');
    expect(tabOf('/')).toBe('index');
    expect(tabOf(tabPath('diary'))).toBe('diary');
    expect(tabOf('/deck/deck-n5')).toBeNull();
  });

  it('só estudo e simulado escondem a navegação', () => {
    expect(isFocusRoute('/study')).toBe(true);
    expect(isFocusRoute('/exam')).toBe(true);
    expect(isFocusRoute('/schedule')).toBe(false);
  });
});
