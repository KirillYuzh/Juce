import { afterEach, describe, expect, it, vi } from 'vitest';
import { lockScroll } from './scroll-lock';

function stubViewport(clientWidth: number, innerWidth: number) {
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    value: clientWidth,
  });
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: innerWidth });
}

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(document.documentElement, 'clientWidth');
  Reflect.deleteProperty(window, 'innerWidth');
  document.body.removeAttribute('style');
});

describe('lockScroll', () => {
  it('ставит overflow: hidden и снимает при отпускании', () => {
    const release = lockScroll();

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('');

    release();

    expect(document.body.style.overflow).toBe('');
  });

  it('держит блокировку, пока открыт хотя бы один слой', () => {
    const first = lockScroll();
    const second = lockScroll();

    first();
    expect(document.body.style.overflow).toBe('hidden');

    second();
    expect(document.body.style.overflow).toBe('');
  });

  it('компенсирует ширину скроллбара', () => {
    stubViewport(1000, 1015);

    const release = lockScroll();

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('15px');

    release();

    expect(document.body.style.paddingRight).toBe('');
  });

  it('возвращает прежний inline padding-right', () => {
    document.body.style.paddingRight = '7px';
    stubViewport(1000, 1015);

    const release = lockScroll();
    expect(document.body.style.paddingRight).toBe('22px');

    release();
    expect(document.body.style.paddingRight).toBe('7px');
  });

  it('добавляет gutter к вычисленному padding-right', () => {
    document.body.style.paddingRight = '1rem';
    stubViewport(1000, 1015);
    vi.spyOn(window, 'getComputedStyle').mockImplementation(
      (element: Element) =>
        ({ paddingRight: element === document.body ? '16px' : '' }) as CSSStyleDeclaration
    );

    const release = lockScroll();
    expect(document.body.style.paddingRight).toBe('31px');

    release();
    expect(document.body.style.paddingRight).toBe('1rem');
  });

  it('не падает до появления document.body', () => {
    Object.defineProperty(document, 'body', { configurable: true, get: () => null });
    try {
      const release = lockScroll();
      expect(() => release()).not.toThrow();
    } finally {
      Reflect.deleteProperty(document, 'body');
    }
  });

  it('переживает повторное отпускание', () => {
    const first = lockScroll();
    const second = lockScroll();

    first();
    first();
    expect(document.body.style.overflow).toBe('hidden');

    second();
    second();
    expect(document.body.style.overflow).toBe('');

    const again = lockScroll();
    expect(document.body.style.overflow).toBe('hidden');
    again();
    expect(document.body.style.overflow).toBe('');
  });
});
