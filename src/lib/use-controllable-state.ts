import { useCallback, useRef, useState } from 'react';

export interface ControllableStateOptions<T> {
  value?: T;
  defaultValue: T;
  onChange?: (next: T) => void;
}

export type ControllableStateUpdater<T> = T | ((prev: T) => T);

export type ControllableState<T> = [current: T, set: (next: ControllableStateUpdater<T>) => void];

export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<T>): ControllableState<T> {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  if (controlled && inner !== value) setInner(value);

  const current = controlled ? value : inner;

  const valueRef = useRef<T>(value ?? defaultValue);
  if (value !== undefined) valueRef.current = value;
  const innerRef = useRef(inner);
  innerRef.current = inner;
  const controlledRef = useRef(controlled);
  controlledRef.current = controlled;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const set = useCallback((next: ControllableStateUpdater<T>) => {
    const base = controlledRef.current ? valueRef.current : innerRef.current;
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(base) : next;
    if (!controlledRef.current) {
      innerRef.current = resolved;
      setInner(resolved);
    }
    onChangeRef.current?.(resolved);
  }, []);

  return [current, set];
}
