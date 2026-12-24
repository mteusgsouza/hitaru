import { renderHook } from '@testing-library/react-native';
import { actionFor, numberKeys, ratingKeys, type KeyPress, type Shortcuts } from './keys';
import { useShortcuts } from './useShortcuts.web';

const press = (key: string, extra: Partial<KeyPress> = {}): KeyPress => ({
  key, repeat: false, ctrlKey: false, metaKey: false, altKey: false, ...extra,
});

describe('teclas', () => {
  it('responde com 1 a 4, e Espaço ou Enter valem "Acertei"', () => {
    const onRate = jest.fn();
    for (const key of ['1', '2', '3', '4', ' ', 'Enter']) actionFor(press(key), ratingKeys(onRate))?.();
    expect(onRate.mock.calls.flat()).toEqual(['again', 'hard', 'good', 'easy', 'good', 'good']);
  });

  it('ignora tecla segurada, combinações e teclas sem ação', () => {
    const shortcuts: Shortcuts = { G: jest.fn(), Enter: null };
    expect(actionFor(press('g'), shortcuts)).toBe(shortcuts.G);
    expect(actionFor(press('g', { repeat: true }), shortcuts)).toBeNull();
    expect(actionFor(press('g', { ctrlKey: true }), shortcuts)).toBeNull();
    expect(actionFor(press('Enter'), shortcuts)).toBeNull();
    expect(actionFor(press('x'), shortcuts)).toBeNull();
  });

  it('numera no máximo nove itens', () => {
    const onPick = jest.fn();
    const keys = numberKeys([...'abcdefghijk'], onPick);
    expect(Object.keys(keys)).toHaveLength(9);
    keys['2']?.();
    expect(onPick).toHaveBeenCalledWith('b', 1);
  });
});

describe('useShortcuts na web', () => {
  class FakeElement {
    blur = jest.fn();
    constructor(private readonly tag: string) {}
    matches = (selector: string) => selector.split(', ').includes(this.tag);
  }
  const body = new FakeElement('body');
  const listeners = new Map<string, (event: unknown) => void>();
  const names = ['Element', 'HTMLElement', 'document', 'addEventListener', 'removeEventListener'] as const;
  const saved = names.map((name) => [name, (globalThis as Record<string, unknown>)[name]] as const);

  beforeEach(() => {
    Object.assign(globalThis, {
      Element: FakeElement,
      HTMLElement: FakeElement,
      document: { body },
      addEventListener: (type: string, listener: (event: unknown) => void) => listeners.set(type, listener),
      removeEventListener: (type: string) => listeners.delete(type),
    });
  });
  afterEach(() => Object.assign(globalThis, Object.fromEntries(saved)));

  const send = (key: string, target: FakeElement = body) => {
    const event = { ...press(key), target, isComposing: false, preventDefault: jest.fn(), stopPropagation: jest.fn() };
    listeners.get('keydown')?.(event);
    return event;
  };

  it('usa a ação do último render e segura o efeito padrão da tecla', async () => {
    const [first, second] = [jest.fn(), jest.fn()];
    const view = await renderHook(({ action }: { action: () => void }) => useShortcuts({ ' ': action }), {
      initialProps: { action: first },
    });
    await view.rerender({ action: second });
    expect(send(' ').preventDefault).toHaveBeenCalled();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);

    await view.unmount();
    expect(listeners.size).toBe(0);
  });

  it('não atrapalha quem digita nem quem navega por Tab', async () => {
    const [enter, one] = [jest.fn(), jest.fn()];
    const view = await renderHook(() => useShortcuts({ Enter: enter, 1: one }));
    const button = new FakeElement('button');

    send('1', new FakeElement('textarea'));
    expect(one).not.toHaveBeenCalled();

    send('Tab', button);
    send('Enter', button);
    expect(enter).not.toHaveBeenCalled();
    send('1', button);
    expect(one).toHaveBeenCalledTimes(1);

    // Depois de um clique, o botão focado não segura mais a tecla.
    listeners.get('pointerdown')?.({});
    send('Enter', button);
    expect(enter).toHaveBeenCalledTimes(1);
    await view.unmount();
  });
});
