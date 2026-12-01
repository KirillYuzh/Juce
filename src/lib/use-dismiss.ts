import { useEffect, useRef, type RefObject } from 'react';

export type DismissReason = 'escape' | 'outside';

export interface DismissOptions {
  open: boolean;
  onDismiss: (reason: DismissReason) => void;
  ref: RefObject<HTMLElement | null>;
  outside?: boolean;
  escape?: boolean;
}

const layers: symbol[] = [];

export function hasOpenDismissLayer(): boolean {
  return layers.length > 0;
}

export function useDismiss({
  open,
  onDismiss,
  ref,
  outside = true,
  escape = true,
}: DismissOptions): void {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (!open) return;

    const layer = Symbol('dismiss-layer');
    layers.push(layer);
    const isTop = () => layers[layers.length - 1] === layer;

    const handlePointerDown = (event: PointerEvent) => {
      if (!isTop()) return;
      const root = ref.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        dismissRef.current('outside');
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !isTop()) return;
      event.preventDefault();
      dismissRef.current('escape');
    };

    if (outside) document.addEventListener('pointerdown', handlePointerDown);
    if (escape) document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (outside) document.removeEventListener('pointerdown', handlePointerDown);
      if (escape) document.removeEventListener('keydown', handleKeyDown);
      const index = layers.indexOf(layer);
      if (index !== -1) layers.splice(index, 1);
    };
  }, [open, ref, outside, escape]);
}
