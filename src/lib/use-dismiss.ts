import { useEffect, useRef, type RefObject } from 'react';

export interface DismissOptions {
  open: boolean;
  onDismiss: () => void;
  ref: RefObject<HTMLElement | null>;
  outside?: boolean;
  escape?: boolean;
}

export interface UseDismissOptions {
  onDismiss: () => void;
  enabled?: boolean;
  escape?: boolean;
  pointer?: boolean;
}

interface ResolvedDismiss {
  ref: RefObject<HTMLElement | null>;
  open: boolean;
  onDismiss: () => void;
  outside: boolean;
  escape: boolean;
}

function resolve(
  first: DismissOptions | RefObject<HTMLElement | null>,
  second?: UseDismissOptions
): ResolvedDismiss {
  if (second) {
    return {
      ref: first as RefObject<HTMLElement | null>,
      open: second.enabled ?? true,
      onDismiss: second.onDismiss,
      outside: second.pointer ?? true,
      escape: second.escape ?? true,
    };
  }

  const options = first as DismissOptions;
  return {
    ref: options.ref,
    open: options.open,
    onDismiss: options.onDismiss,
    outside: options.outside ?? true,
    escape: options.escape ?? true,
  };
}

export function useDismiss(options: DismissOptions): void;
export function useDismiss<T extends HTMLElement>(
  ref: RefObject<T | null>,
  options: UseDismissOptions
): void;
export function useDismiss(
  first: DismissOptions | RefObject<HTMLElement | null>,
  second?: UseDismissOptions
): void {
  const { ref, open, onDismiss, outside, escape } = resolve(first, second);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const root = ref.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        dismissRef.current();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissRef.current();
    };

    if (outside) document.addEventListener('pointerdown', handlePointerDown);
    if (escape) document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (outside) document.removeEventListener('pointerdown', handlePointerDown);
      if (escape) document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, ref, outside, escape]);
}
