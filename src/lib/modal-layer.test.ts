import { afterEach, describe, expect, it, vi } from 'vitest';
import { getModalLayer, registerModalLayer, subscribeModalLayer } from './modal-layer';

const mounted: Array<() => void> = [];

function mount(element: HTMLElement) {
  document.body.append(element);
  const unregister = registerModalLayer(element);
  mounted.push(unregister);
  return unregister;
}

afterEach(() => {
  while (mounted.length > 0) mounted.pop()?.();
  document.body.innerHTML = '';
});

describe('modal-layer', () => {
  it('returns null without registered layers', () => {
    expect(getModalLayer()).toBeNull();
  });

  it('keeps the topmost layer when dialogs are nested', () => {
    const outer = document.createElement('dialog');
    const inner = document.createElement('dialog');
    outer.append(inner);

    mount(outer);
    const unregisterInner = mount(inner);

    expect(getModalLayer()).toBe(inner);

    unregisterInner();
    expect(getModalLayer()).toBe(outer);
  });

  it('prefers the last opened sibling layer', () => {
    const first = document.createElement('dialog');
    const second = document.createElement('dialog');

    mount(first);
    mount(second);

    expect(getModalLayer()).toBe(second);
  });

  it('notifies subscribers on register and unregister', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeModalLayer(listener);
    const dialog = document.createElement('dialog');

    const unregister = mount(dialog);
    expect(listener).toHaveBeenCalledTimes(1);

    unregister();
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    mount(document.createElement('dialog'));
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
