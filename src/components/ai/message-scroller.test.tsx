import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRef, useLayoutEffect, type ReactNode } from 'react';
import { MessageScroller, useMessageScroller } from './message-scroller';

function Provider({ resetKey = 'a', children }: { resetKey?: string; children: ReactNode }) {
  return (
    <MessageScroller.Provider autoScroll defaultScrollPosition="end" resetKey={resetKey}>
      <MessageScroller.Root>
        <MessageScroller.Viewport>{children}</MessageScroller.Viewport>
        <MessageScroller.Button />
      </MessageScroller.Root>
    </MessageScroller.Provider>
  );
}

const viewportOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[role="region"]') as HTMLElement;

async function flushFrames(count = 2) {
  for (let index = 0; index < count; index += 1) {
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  }
}

describe('MessageScroller', () => {
  it('clears the pending flag when the reset key flips back before a frame', async () => {
    const view = render(
      <Provider resetKey="a">
        <MessageScroller.Content>Привет</MessageScroller.Content>
      </Provider>
    );
    const viewport = viewportOf(view.container);
    await flushFrames();
    expect(viewport.hasAttribute('data-pending-scroll')).toBe(false);

    act(() => {
      view.rerender(
        <Provider resetKey="b">
          <MessageScroller.Content>Привет</MessageScroller.Content>
        </Provider>
      );
    });
    expect(viewport.hasAttribute('data-pending-scroll')).toBe(true);

    act(() => {
      view.rerender(
        <Provider resetKey="a">
          <MessageScroller.Content>Привет</MessageScroller.Content>
        </Provider>
      );
    });
    expect(viewport.hasAttribute('data-pending-scroll')).toBe(false);

    await flushFrames();
    expect(viewport.hasAttribute('data-pending-scroll')).toBe(false);
  });

  it('keeps the consumer ref working next to the internal one', async () => {
    const ref = createRef<HTMLDivElement>();
    const view = render(
      <MessageScroller.Provider autoScroll defaultScrollPosition="end" resetKey="a">
        <MessageScroller.Root>
          <MessageScroller.Viewport ref={ref}>
            <MessageScroller.Content>Привет</MessageScroller.Content>
          </MessageScroller.Viewport>
        </MessageScroller.Root>
      </MessageScroller.Provider>
    );
    const viewport = viewportOf(view.container);
    expect(ref.current).toBe(viewport);

    await flushFrames();
    expect(viewport.hasAttribute('data-pending-scroll')).toBe(false);
  });

  describe('programmatic scrolling', () => {
    class ResizeObserverMock {
      static callbacks: Array<() => void> = [];
      constructor(callback: () => void) {
        ResizeObserverMock.callbacks.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    beforeEach(() => {
      ResizeObserverMock.callbacks = [];
      vi.stubGlobal('ResizeObserver', ResizeObserverMock);
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('does not stop following when a scroll comes from the component itself', async () => {
      function Controls() {
        const scroller = useMessageScroller();
        return (
          <button type="button" onClick={() => scroller.scrollToEnd()}>
            К концу
          </button>
        );
      }

      const view = render(
        <Provider>
          <MessageScroller.Content>
            <Controls />
          </MessageScroller.Content>
        </Provider>
      );

      const viewport = viewportOf(view.container);
      Object.defineProperty(viewport, 'scrollHeight', { configurable: true, value: 1000 });
      Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: 100 });
      viewport.scrollTop = 0;

      const scrollTo = vi.fn(() => {
        viewport.dispatchEvent(new Event('scroll'));
      });
      Object.defineProperty(viewport, 'scrollTo', { configurable: true, value: scrollTo });

      act(() => ResizeObserverMock.callbacks[0]?.());
      await flushFrames();
      scrollTo.mockClear();

      act(() => {
        view.getByRole('button', { name: 'К концу' }).click();
      });
      await flushFrames();

      Object.defineProperty(viewport, 'scrollHeight', { configurable: true, value: 2000 });
      act(() => ResizeObserverMock.callbacks[0]?.());
      await flushFrames();

      expect(scrollTo).toHaveBeenCalled();
    });
  });
});

type ResizeCallback = ConstructorParameters<typeof ResizeObserver>[0];

const originalResizeObserver = globalThis.ResizeObserver;
let callbacks: ResizeCallback[] = [];

class ResizeObserverProbe {
  constructor(callback: ResizeCallback) {
    callbacks.push(callback);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

const tree = (autoScroll: boolean, ids: string[] = ['one'], preserve = true) => (
  <MessageScroller.Provider autoScroll={autoScroll}>
    <MessageScroller.Viewport preserveScrollOnPrepend={preserve}>
      <MessageScroller.Content>
        {ids.map((id) => (
          <MessageScroller.Item key={id} messageId={id}>
            {id}
          </MessageScroller.Item>
        ))}
      </MessageScroller.Content>
    </MessageScroller.Viewport>
  </MessageScroller.Provider>
);

const flush = (ms = 64) => act(() => vi.advanceTimersByTime(ms));

const mountScroller = (autoScroll: boolean, ids: string[] = ['one'], preserve = true) => {
  const result = render(tree(autoScroll, ids, preserve));
  const viewport = result.getByRole('region', { name: 'Сообщения' });
  const scrollTo = vi.fn();
  let height = 0;
  Object.defineProperty(viewport, 'scrollTo', { configurable: true, value: scrollTo });
  Object.defineProperty(viewport, 'scrollHeight', { configurable: true, get: () => height });
  Object.defineProperty(viewport, 'clientHeight', { configurable: true, get: () => 100 });
  const resize = (next: number) => {
    height = next;
    act(() => {
      for (const callback of callbacks) callback([], {} as ResizeObserver);
    });
  };
  const setHeight = (next: number) => {
    height = next;
  };
  return { ...result, viewport, scrollTo, resize, setHeight };
};

describe('MessageScroller autoScroll', () => {
  beforeEach(() => {
    callbacks = [];
    globalThis.ResizeObserver = ResizeObserverProbe as unknown as typeof ResizeObserver;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    globalThis.ResizeObserver = originalResizeObserver;
  });

  it('follows new content when autoScroll is switched on after mount', () => {
    const { rerender, scrollTo, resize } = mountScroller(false);
    flush();

    rerender(tree(true));
    resize(500);

    expect(scrollTo).toHaveBeenCalledWith({ top: 500, behavior: 'instant' });
  });

  it('keeps the user position when autoScroll stays on after scrolling up', () => {
    const { rerender, viewport, scrollTo, resize, setHeight } = mountScroller(true);
    flush();

    setHeight(400);
    fireEvent.scroll(viewport);
    flush();

    rerender(tree(true));
    resize(600);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('keeps following after a wheel event at the bottom', () => {
    const { viewport, scrollTo, resize, setHeight } = mountScroller(true);
    flush();

    setHeight(500);
    act(() => {
      viewport.scrollTop = 400;
    });
    fireEvent.wheel(viewport, { deltaY: 100 });
    resize(700);

    expect(scrollTo).toHaveBeenCalledWith({ top: 700, behavior: 'instant' });
  });

  it('stops following after an upward wheel event', () => {
    const { viewport, scrollTo, resize, setHeight } = mountScroller(true);
    flush();

    setHeight(500);
    act(() => {
      viewport.scrollTop = 400;
    });
    fireEvent.wheel(viewport, { deltaY: -100 });
    resize(700);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('compensates prepended messages when scrolled away from the edge', async () => {
    const { rerender, viewport, resize } = mountScroller(false);
    flush();

    resize(400);
    act(() => {
      viewport.scrollTop = 150;
    });

    rerender(tree(false, ['old', 'one']));
    resize(600);

    expect(viewport.scrollTop).toBe(350);
    await act(async () => {
      vi.advanceTimersByTime(64);
    });
  });

  it('honours preserveScrollOnPrepend changes after mount', async () => {
    const { rerender, viewport, resize } = mountScroller(false, ['one'], false);
    flush();

    resize(400);
    act(() => {
      viewport.scrollTop = 150;
    });

    rerender(tree(false, ['old', 'one'], false));
    resize(600);
    expect(viewport.scrollTop).toBe(150);

    rerender(tree(false, ['old', 'one'], true));
    rerender(tree(false, ['older', 'old', 'one'], true));
    resize(800);

    expect(viewport.scrollTop).toBe(350);
    await act(async () => {
      vi.advanceTimersByTime(64);
    });
  });

  it('uses a preserve change made in the same commit as the prepend', async () => {
    const { rerender, viewport, resize } = mountScroller(false, ['one']);
    flush();

    resize(400);
    act(() => {
      viewport.scrollTop = 150;
    });

    rerender(tree(false, ['old', 'one'], false));
    resize(600);

    expect(viewport.scrollTop).toBe(150);
    await act(async () => {
      vi.advanceTimersByTime(64);
    });
  });

  it('applies a preserve change before the resize handler runs in the same commit', () => {
    function ResizeProbe({ size }: { size: number }) {
      useLayoutEffect(() => {
        for (const callback of callbacks) callback([], {} as ResizeObserver);
      }, [size]);
      return null;
    }

    let height = 0;
    const view = (preserve: boolean, ids: string[], size: number) => (
      <MessageScroller.Provider autoScroll={false}>
        <MessageScroller.Viewport preserveScrollOnPrepend={preserve}>
          <MessageScroller.Content>
            {ids.map((id) => (
              <MessageScroller.Item key={id} messageId={id}>
                {id}
              </MessageScroller.Item>
            ))}
          </MessageScroller.Content>
        </MessageScroller.Viewport>
        <ResizeProbe size={size} />
      </MessageScroller.Provider>
    );

    const { rerender, getByRole } = render(view(false, ['one'], 0));
    const viewport = getByRole('region', { name: 'Сообщения' });
    Object.defineProperty(viewport, 'scrollTo', { configurable: true, value: vi.fn() });
    Object.defineProperty(viewport, 'scrollHeight', { configurable: true, get: () => height });
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, get: () => 100 });
    flush();

    height = 400;
    act(() => {
      for (const callback of callbacks) callback([], {} as ResizeObserver);
    });
    act(() => {
      viewport.scrollTop = 150;
    });

    height = 600;
    rerender(view(true, ['old', 'one'], 1));

    expect(viewport.scrollTop).toBe(350);
  });
});
