import { useCallback, useEffect, useRef, useState } from 'react';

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
  const lastControlled = useRef<T | undefined>(value);
  if (controlled) lastControlled.current = value;
  const wasControlled = useRef(controlled);

  useEffect(() => {
    if (wasControlled.current && !controlled && lastControlled.current !== undefined) {
      setInner(lastControlled.current as T);
    }
    wasControlled.current = controlled;
  }, [controlled]);

  const current = controlled ? (value as T) : inner;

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
