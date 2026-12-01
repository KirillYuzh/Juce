import { useCallback, useRef, type Ref } from 'react';

/**
 * Отдаёт локальный ref для чтения DOM и callback для проброса наружу.
 * Нужен компонентам, которым мало forwarded ref: они смотрят размеры сами.
 */
export function useMergedRef<T>(forwarded: Ref<T> | undefined) {
  const local = useRef<T | null>(null);
  const setRef = useCallback(
    (node: T | null) => {
      local.current = node;
      if (typeof forwarded === 'function') forwarded(node);
      else if (forwarded) (forwarded as { current: T | null }).current = node;
    },
    [forwarded]
  );
  return [local, setRef] as const;
}
