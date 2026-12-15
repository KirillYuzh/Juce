import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useLayoutEffect,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';
import { getModalLayer, getServerModalLayer, subscribeModalLayer } from '../../lib/modal-layer';
import {
  ToastView,
  type ToastApi,
  type ToastItem,
  type ToastOptions,
  type ToastPosition,
  type ToastProviderProps,
} from './toast';

export type {
  ToastAction,
  ToastApi,
  ToastOptions,
  ToastPosition,
  ToastProviderProps,
  ToastTone,
} from './toast';

const DEFAULT_DURATION = 5000;
const DEFAULT_MAX = 3;

const REGION_POSITION: Record<ToastPosition, string> = {
  'top-right': 'top-6 right-6 items-end',
  'bottom-right': 'right-6 bottom-6 items-end',
  'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2 items-center',
};

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({
  children,
  position = 'bottom-right',
  max = DEFAULT_MAX,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const baseId = useDomId();
  const nextIndex = useRef(0);
  const limit = Math.max(1, max);

  const dismiss = useCallback((id?: string) => {
    setToasts((current) => (id === undefined ? [] : current.filter((toast) => toast.id !== id)));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = `${baseId}-${nextIndex.current}`;
      nextIndex.current += 1;
      const item: ToastItem = {
        ...options,
        id,
        tone: options.tone ?? 'neutral',
        duration: options.duration ?? DEFAULT_DURATION,
      };
      setToasts((current) => [...current, item].slice(-limit));
      return id;
    },
    [baseId, limit]
  );

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  const modalLayer = useSyncExternalStore(subscribeModalLayer, getModalLayer, getServerModalLayer);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const target = modalLayer ?? document.body;
    if (host.parentElement !== target) target.appendChild(host);
    return () => {
      if (host.parentElement !== document.body) document.body.appendChild(host);
    };
  }, [modalLayer]);

  const region = mounted
    ? createPortal(
        <div ref={hostRef} data-slot="toast-host">
          <div
            className={cn(
              'pointer-events-none fixed inset-auto z-[800] m-0 flex w-[min(360px,calc(100vw_-_var(--tb-space-12)))] flex-col gap-3 overflow-visible border-0 bg-transparent p-0 text-foreground',
              REGION_POSITION[position]
            )}
            data-slot="toast-region"
            data-position={position}
          >
            {toasts.map((item) => (
              <ToastView key={item.id} item={item} onDismiss={dismiss} />
            ))}
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <ToastContext.Provider value={api}>
      {children}
      {region}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast доступен только внутри ToastProvider');
  return api;
}
