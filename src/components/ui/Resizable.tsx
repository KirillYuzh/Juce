import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/cn';
import { clamp } from '../../lib/clamp';

export type ResizableOrientation = 'horizontal' | 'vertical';

type SizeMap = Record<string, number>;
type PanelElement = ReactElement<{
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  index?: number;
}>;

export interface ResizableLimits {
  min: number;
  max: number;
}

interface ResizableContextValue {
  orientation: ResizableOrientation;
  sizes: number[];
  setSizes: (sizes: number[]) => void;
  limits: ResizableLimits[];
  panelCount: number;
  register: (index: number, element: HTMLDivElement | null) => void;
}

const ResizableContext = createContext<ResizableContextValue | null>(null);

function useResizable(component: string): ResizableContextValue {
  const context = useContext(ResizableContext);
  if (!context) throw new Error(`${component} must be used inside <ResizablePanelGroup>`);
  return context;
}

const KEYBOARD_STEP = 4;

export function pairRange(sizes: number[], index: number, limits: ResizableLimits[]) {
  const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  const minStart = limits[index]?.min ?? 0;
  const maxStart = limits[index]?.max ?? 100;
  const minEnd = limits[index + 1]?.min ?? 0;
  const maxEnd = limits[index + 1]?.max ?? 100;
  const lower = Math.max(minStart, pair - maxEnd);
  const upper = Math.min(maxStart, pair - minEnd);
  return {
    min: clamp(Math.min(lower, upper), 0, 100),
    max: clamp(Math.max(lower, upper), 0, 100),
  };
}

export function drag(
  sizes: number[],
  index: number,
  delta: number,
  limits: ResizableLimits[]
): number[] {
  const end = index + 1;
  const startSize = sizes[index];
  const endSize = sizes[end];
  if (startSize === undefined || endSize === undefined) return sizes;
  const pair = startSize + endSize;
  const { min, max } = pairRange(sizes, index, limits);
  const left = clamp(startSize + delta, min, max);
  const next = [...sizes];
  next[index] = left;
  next[end] = pair - left;
  return next;
}

const isPanel = (child: ReactNode): child is PanelElement =>
  isValidElement(child) && Boolean((child.type as { isResizablePanel?: boolean }).isResizablePanel);

const isHandle = (child: ReactNode): child is ReactElement<{ index?: number }> =>
  isValidElement(child) &&
  Boolean((child.type as { isResizableHandle?: boolean }).isResizableHandle);

function distributeSizes(panels: PanelElement[], ids: string[]): SizeMap {
  const explicit = panels.map((panel) =>
    typeof panel.props.defaultSize === 'number' ? panel.props.defaultSize : null
  );
  const fixed = explicit.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const flexible = explicit.filter((value) => value === null).length;
  const rest = flexible ? Math.max(100 - fixed, 0) / flexible : 0;
  const raw = explicit.map((value) => value ?? rest);
  const total = raw.reduce((sum, value) => sum + value, 0) || 1;
  const sizes: SizeMap = {};
  ids.forEach((id, index) => {
    sizes[id] = ((raw[index] ?? 0) / total) * 100;
  });
  return sizes;
}

function reconcileSizes(previous: SizeMap, ids: string[]): SizeMap {
  if (ids.length === Object.keys(previous).length && ids.every((id) => id in previous)) {
    return previous;
  }
  const next: SizeMap = {};
  let used = 0;
  ids.forEach((id) => {
    const existing = previous[id];
    if (existing === undefined) return;
    next[id] = clamp(existing, 0, 100);
    used += next[id];
  });
  const missing = ids.filter((id) => !(id in previous));
  if (missing.length > 0) {
    const remainder = clamp(100 - used, 0, 100);
    const share = remainder / missing.length;
    missing.forEach((id) => {
      next[id] = share;
    });
  }
  return next;
}

export interface ResizablePanelGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  orientation?: ResizableOrientation;
  onLayoutChange?: (sizes: number[]) => void;
}

export function ResizablePanelGroup({
  children,
  orientation = 'horizontal',
  onLayoutChange,
  className,
  style,
  ...rest
}: ResizablePanelGroupProps) {
  const items = Children.toArray(children);
  const panels = items.filter(isPanel);
  const panelIds = panels.map((panel, index) => String(panel.key ?? index));
  const signature = panelIds.join('\u0000');

  const [layout, setLayout] = useState(() => ({
    signature,
    sizes: distributeSizes(panels, panelIds),
  }));

  let sizeMap = layout.sizes;
  if (layout.signature !== signature) {
    sizeMap = reconcileSizes(layout.sizes, panelIds);
    setLayout({ signature, sizes: sizeMap });
  }

  const sizes = panelIds.map((id) => sizeMap[id] ?? 0);
  const limits = panels.map((panel) => ({
    min: panel.props.minSize ?? 0,
    max: panel.props.maxSize ?? 100,
  }));

  const elements = useRef(new Map<number, HTMLDivElement>());
  const register = useCallback((index: number, element: HTMLDivElement | null) => {
    if (element) elements.current.set(index, element);
    else elements.current.delete(index);
  }, []);

  const update = (next: number[]) => {
    const nextMap: SizeMap = {};
    panelIds.forEach((id, index) => {
      nextMap[id] = next[index] ?? 0;
    });
    setLayout({ signature, sizes: nextMap });
    onLayoutChange?.(next);
  };

  let panelIndex = 0;
  let handleIndex = 0;
  const mapped = items.map((child) => {
    if (isPanel(child)) return cloneElement(child, { index: panelIndex++ });
    if (isHandle(child)) return cloneElement(child, { index: handleIndex++ });
    return child;
  });

  return (
    <ResizableContext.Provider
      value={{ orientation, sizes, setSizes: update, limits, panelCount: panels.length, register }}
    >
      <div
        data-slot="resizable-panel-group"
        className={cn(
          'flex h-full w-full min-h-0 overflow-hidden',
          orientation === 'vertical' && 'flex-col',
          className
        )}
        data-orientation={orientation}
        style={{ ...style, '--panel-count': panels.length } as CSSProperties}
        {...rest}
      >
        {mapped}
      </div>
    </ResizableContext.Provider>
  );
}

export interface ResizablePanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  index?: number;
}

function PanelImpl({
  children,
  minSize,
  maxSize,
  className,
  style,
  index = 0,
  ...rest
}: ResizablePanelProps) {
  const { sizes, register } = useResizable('ResizablePanel');
  const size = sizes[index] ?? 100 / Math.max(sizes.length, 1);

  return (
    <div
      ref={(element) => register(index, element)}
      data-slot="resizable-panel"
      className={cn('min-h-0 min-w-0 shrink-0 grow-0 overflow-auto', className)}
      style={{ flexBasis: `${size}%`, ...style }}
      data-min-size={minSize}
      data-max-size={maxSize}
      {...rest}
    >
      {children}
    </div>
  );
}
export const ResizablePanel = Object.assign(PanelImpl, { isResizablePanel: true });

export interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  withHandle?: boolean;
  index?: number;
}

function HandleImpl({
  withHandle,
  className,
  index = 0,
  onKeyDown: onKeyDownProp,
  onPointerDown: onPointerDownProp,
  ...rest
}: ResizableHandleProps) {
  const { orientation, sizes, setSizes, limits, panelCount } = useResizable('ResizableHandle');
  const detach = useRef<(() => void) | null>(null);
  const valid = index + 1 < panelCount;

  useEffect(() => () => detach.current?.(), []);

  const stop = () => {
    detach.current?.();
    detach.current = null;
  };

  if (!valid) return null;

  const range = pairRange(sizes, index, limits);
  const horizontal = orientation === 'horizontal';

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const group = event.currentTarget.parentElement;
    if (!group) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const rect = group.getBoundingClientRect();
    const total = horizontal ? rect.width : rect.height;
    const start = horizontal ? event.clientX : event.clientY;
    const initial = sizes;

    const move = (moveEvent: PointerEvent) => {
      if (!total) return;
      const position = horizontal ? moveEvent.clientX : moveEvent.clientY;
      const delta = ((position - start) / total) * 100;
      setSizes(drag(initial, index, delta, limits));
    };

    const end = () => stop();

    stop();
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    detach.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;
    const back = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const forward = horizontal ? 'ArrowRight' : 'ArrowDown';
    const current = sizes[index] ?? 0;
    let delta: number | null = null;
    if (event.key === back) delta = -KEYBOARD_STEP;
    else if (event.key === forward) delta = KEYBOARD_STEP;
    else if (event.key === 'Home') delta = range.min - current;
    else if (event.key === 'End') delta = range.max - current;
    if (delta === null) return;
    event.preventDefault();
    setSizes(drag(sizes, index, delta, limits));
  };

  return (
    <div
      data-slot="resizable-handle"
      className={cn(
        'relative flex flex-none items-center justify-center bg-border transition-colors duration-fast outline-none hover:bg-primary focus-visible:bg-primary focus-visible:focus-outline',
        horizontal
          ? 'w-px cursor-col-resize before:absolute before:inset-y-0 before:-inset-x-3'
          : 'h-px w-full cursor-row-resize before:absolute before:inset-x-0 before:-inset-y-3',
        className
      )}
      role="separator"
      aria-orientation={horizontal ? 'vertical' : 'horizontal'}
      aria-valuenow={Math.round(sizes[index] ?? 0)}
      aria-valuemin={Math.round(range.min)}
      aria-valuemax={Math.round(range.max)}
      tabIndex={0}
      {...rest}
      onPointerDown={(event) => {
        onPointerDownProp?.(event);
        if (!event.defaultPrevented) onPointerDown(event);
      }}
      onKeyDown={onKeyDown}
    >
      {withHandle && (
        <span
          data-slot="resizable-grip"
          className={cn(
            'relative z-[1] flex items-center justify-center gap-0.5 rounded-xxs bg-surface inset-ring-1 inset-ring-border',
            horizontal ? 'h-6 w-3' : 'h-3 w-6 flex-col'
          )}
          aria-hidden="true"
        >
          <span className={cn('rounded-xxs bg-gray-400', horizontal ? 'h-3 w-0.5' : 'h-0.5 w-3')} />
          <span className={cn('rounded-xxs bg-gray-400', horizontal ? 'h-3 w-0.5' : 'h-0.5 w-3')} />
          <span className={cn('rounded-xxs bg-gray-400', horizontal ? 'h-3 w-0.5' : 'h-0.5 w-3')} />
        </span>
      )}
    </div>
  );
}
export const ResizableHandle = Object.assign(HandleImpl, { isResizableHandle: true });
