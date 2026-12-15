import { useCallback, useEffect, useRef, type KeyboardEvent } from 'react';

export interface RovingFocusOptions {
  count: number;
  index: number;
  orientation?: 'horizontal' | 'vertical' | 'both';
  loop?: boolean;
  onMove: (index: number) => void;
  getItem?: (index: number) => Element | null;
}

function isDisabled(item: Element): boolean {
  return (
    ('disabled' in item && item.disabled === true) || item.getAttribute('aria-disabled') === 'true'
  );
}

export function useRovingFocus({
  count,
  index,
  orientation = 'horizontal',
  loop = true,
  onMove,
  getItem,
}: RovingFocusOptions): (event: KeyboardEvent) => void {
  const moveRef = useRef(onMove);
  useEffect(() => {
    moveRef.current = onMove;
  }, [onMove]);
  const itemRef = useRef(getItem);
  itemRef.current = getItem;

  return useCallback(
    (event: KeyboardEvent) => {
      if (count === 0 || event.defaultPrevented || event.nativeEvent?.isComposing) return;

      const slots: number[] = [];
      for (let slot = 0; slot < count; slot += 1) {
        const item = itemRef.current?.(slot);
        if (itemRef.current) {
          if (!item || isDisabled(item)) continue;
        } else if (item && isDisabled(item)) {
          continue;
        }
        slots.push(slot);
      }
      const first = slots[0];
      const last = slots[slots.length - 1];
      if (first === undefined || last === undefined) return;

      const move = (delta: number): number => {
        if (index < 0) return delta > 0 ? first : last;
        const position = slots.indexOf(index);
        if (position < 0) {
          const neighbor =
            delta > 0
              ? slots.find((slot) => slot > index)
              : [...slots].reverse().find((slot) => slot < index);
          if (neighbor !== undefined) return neighbor;
          return delta > 0 ? (loop ? first : last) : loop ? last : first;
        }
        const next = position + delta;
        const wrapped = loop
          ? (next + slots.length) % slots.length
          : Math.min(Math.max(next, 0), slots.length - 1);
        return slots[wrapped] ?? index;
      };

      let next: number;
      switch (event.key) {
        case 'ArrowRight':
          if (orientation === 'vertical') return;
          next = move(1);
          break;
        case 'ArrowLeft':
          if (orientation === 'vertical') return;
          next = move(-1);
          break;
        case 'ArrowDown':
          if (orientation === 'horizontal') return;
          next = move(1);
          break;
        case 'ArrowUp':
          if (orientation === 'horizontal') return;
          next = move(-1);
          break;
        case 'Home':
          next = first;
          break;
        case 'End':
          next = last;
          break;
        default:
          return;
      }

      event.preventDefault();
      moveRef.current(next);
    },
    [count, index, orientation, loop]
  );
}
