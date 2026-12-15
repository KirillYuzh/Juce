import { useEffect, useRef, type RefObject } from 'react';

export type DismissReason = 'escape' | 'outside';

export interface DismissOptions {
  open: boolean;
  onDismiss: (reason: DismissReason) => void;
  ref: RefObject<HTMLElement | null>;
  outside?: boolean;
  escape?: boolean;
}

interface Layer {
  id: symbol;
  element: HTMLElement | null;
  order: number;
}

const layers: Layer[] = [];
let order = 0;

function topLayer(): Layer | undefined {
  let top: Layer | undefined;
  for (const layer of layers) {
    if (!top) {
      top = layer;
      continue;
    }
    const a = layer.element;
    const b = top.element;
    if (a && b && a !== b) {
      if (b.contains(a)) {
        top = layer;
        continue;
      }
      if (a.contains(b)) continue;
    }
    if (layer.order > top.order) top = layer;
  }
  return top;
}

export function hasOpenDismissLayer(container?: HTMLElement | null): boolean {
  if (!container) return layers.length > 0;
  return layers.some((layer) => {
    const element = layer.element;
    return element !== null && (container.contains(element) || element.contains(container));
  });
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

    const layer: Layer = {
      id: Symbol('dismiss-layer'),
      element: ref.current,
      order: (order += 1),
    };
    layers.push(layer);
    const isTop = () => topLayer() === layer;

    const handlePointerDown = (event: PointerEvent) => {
      if (!isTop()) return;
      const root = ref.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        dismissRef.current('outside');
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        event.isComposing ||
        !isTop()
      ) {
        return;
      }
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
