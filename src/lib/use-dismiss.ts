import { useEffect, useRef, type RefObject } from 'react';

export type DismissReason = 'escape' | 'outside';

export interface DismissOptions {
  open: boolean;
  onDismiss: (reason: DismissReason) => void;
  ref: RefObject<HTMLElement | null>;
  outside?: boolean;
  escape?: boolean;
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

    const handlePointerDown = (event: PointerEvent) => {
      const root = ref.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        dismissRef.current('outside');
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissRef.current('escape');
    };

    if (outside) document.addEventListener('pointerdown', handlePointerDown);
    if (escape) document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (outside) document.removeEventListener('pointerdown', handlePointerDown);
      if (escape) document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, ref, outside, escape]);
}
