import { createRef, type Ref } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, render, renderHook, screen } from '@testing-library/react';
import { useMergedRef } from './use-merged-ref';

describe('useMergedRef', () => {
  it('пишет узел в локальный и проброшенный object ref и очищает оба', () => {
    const forwarded = createRef<HTMLDivElement>();
    const { result } = renderHook(() => useMergedRef<HTMLDivElement>(forwarded));
    const node = document.createElement('div');

    act(() => result.current[1](node));
    expect(result.current[0].current).toBe(node);
    expect(forwarded.current).toBe(node);

    act(() => result.current[1](null));
    expect(result.current[0].current).toBeNull();
    expect(forwarded.current).toBeNull();
  });

  it('пробрасывает узел в callback ref и переключается на новый ref', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(
      ({ forwarded }: { forwarded: Ref<HTMLDivElement> }) =>
        useMergedRef<HTMLDivElement>(forwarded),
      { initialProps: { forwarded: first as Ref<HTMLDivElement> } }
    );
    const node = document.createElement('div');
    const oldSetter = result.current[1];

    act(() => oldSetter(node));
    expect(first).toHaveBeenCalledWith(node);

    rerender({ forwarded: second });
    act(() => oldSetter(null));
    expect(first).toHaveBeenLastCalledWith(null);
    expect(second).not.toHaveBeenCalled();

    act(() => result.current[1](node));
    expect(second).toHaveBeenCalledWith(node);
    expect(result.current[0].current).toBe(node);
  });

  it('проходит цикл подключения и отключения DOM-ref при смене и размонтировании', () => {
    const first = createRef<HTMLDivElement>();
    const second = createRef<HTMLDivElement>();
    const localRefs: Array<{ current: HTMLDivElement | null }> = [];

    function Probe({
      forwarded,
      onLocal,
    }: {
      forwarded: Ref<HTMLDivElement>;
      onLocal: (ref: { current: HTMLDivElement | null }) => void;
    }) {
      const [local, setRef] = useMergedRef<HTMLDivElement>(forwarded);
      onLocal(local);
      return <div ref={setRef} data-testid="node" />;
    }

    const { rerender, unmount } = render(
      <Probe
        forwarded={first}
        onLocal={(ref) => {
          localRefs.push(ref);
        }}
      />
    );
    const node = screen.getByTestId('node');

    expect(first.current).toBe(node);
    expect(localRefs[0]?.current).toBe(node);

    rerender(
      <Probe
        forwarded={second}
        onLocal={(ref) => {
          localRefs.push(ref);
        }}
      />
    );
    expect(first.current).toBeNull();
    expect(second.current).toBe(node);
    expect(localRefs[localRefs.length - 1]?.current).toBe(node);

    unmount();
    expect(second.current).toBeNull();
    expect(localRefs[localRefs.length - 1]?.current).toBeNull();
  });
});
