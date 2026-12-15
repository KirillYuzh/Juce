import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/cn';
import { Button } from './button';
import { IconButton } from './icon-button';
import { clamp } from '../../lib/clamp';
import { useLabels } from '../../lib/labels';

export type CarouselOrientation = 'horizontal' | 'vertical';
export type CarouselEvent = 'select';

export interface CarouselOptions {
  align?: 'start' | 'center' | 'end';
  loop?: boolean;
}

export interface CarouselApi {
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  selectedScrollSnap: () => number;
  scrollSnapList: () => number[];
  canScrollPrev: () => boolean;
  canScrollNext: () => boolean;
  on: (event: CarouselEvent, handler: () => void) => () => void;
  off: (event: CarouselEvent, handler: () => void) => void;
}

interface CarouselContextValue {
  orientation: CarouselOrientation;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  trackRef: React.RefObject<HTMLDivElement | null>;
  api: CarouselApi;
  atStart: boolean;
  atEnd: boolean;
  slideRoleDescription: string;
}

const CarouselContext = createContext<CarouselContextValue | null>(null);

function useCarousel(component: string): CarouselContextValue {
  const context = useContext(CarouselContext);
  if (!context) throw new Error(`${component} must be used inside <Carousel>`);
  return context;
}

const ITEM_SELECTOR = '[data-carousel-item]';

export interface CarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  orientation?: CarouselOrientation;
  opts?: CarouselOptions;
  setApi?: (api: CarouselApi) => void;
  roleDescription?: string;
  slideRoleDescription?: string;
}

export function Carousel({
  children,
  orientation = 'horizontal',
  opts,
  setApi,
  className,
  'aria-label': ariaLabel,
  roleDescription,
  slideRoleDescription,
  ...rest
}: CarouselProps) {
  const labels = useLabels();
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const handlers = useRef(new Map<CarouselEvent, Set<() => void>>());
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const loop = opts?.loop ?? false;
  const align = opts?.align ?? 'start';

  const items = useCallback(
    () => Array.from(trackRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
    []
  );

  const offset = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return 0;
    return orientation === 'horizontal' ? viewport.scrollLeft : viewport.scrollTop;
  }, [orientation]);

  const itemStart = useCallback(
    (item: HTMLElement) => (orientation === 'horizontal' ? item.offsetLeft : item.offsetTop),
    [orientation]
  );

  const currentIndex = useCallback(() => {
    const list = items();
    if (!list.length) return 0;
    const position = offset();
    let closest = 0;
    let distance = Number.POSITIVE_INFINITY;
    list.forEach((item, index) => {
      const delta = Math.abs(itemStart(item) - position);
      if (delta < distance) {
        distance = delta;
        closest = index;
      }
    });
    return closest;
  }, [items, itemStart, offset]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const list = items();
      const viewport = viewportRef.current;
      if (!list.length || !viewport) return;
      const target = clamp(index, 0, list.length - 1);
      const item = list[target];
      if (!item) return;
      const base = itemStart(item);
      const horizontal = orientation === 'horizontal';
      const viewportSize = horizontal ? viewport.clientWidth : viewport.clientHeight;
      const itemSize = horizontal ? item.offsetWidth : item.offsetHeight;
      const shift =
        align === 'center' ? (viewportSize - itemSize) / 2 : align === 'end' ? viewportSize - itemSize : 0;
      const start = Math.max(0, base - shift);
      viewport.scrollTo(horizontal ? { left: start } : { top: start });
    },
    [align, items, itemStart, orientation]
  );

  const api = useMemo<CarouselApi>(() => {
    const canScrollNext = () => {
      const viewport = viewportRef.current;
      if (!viewport) return false;
      if (loop) return true;
      const size = orientation === 'horizontal' ? viewport.clientWidth : viewport.clientHeight;
      const total = orientation === 'horizontal' ? viewport.scrollWidth : viewport.scrollHeight;
      return offset() + size < total - 4;
    };
    const canScrollPrev = () => loop || offset() > 4;

    return {
      scrollPrev: () => {
        const list = items();
        if (!list.length) return;
        const index = currentIndex();
        if (index === 0) {
          if (loop) scrollToIndex(list.length - 1);
          return;
        }
        scrollToIndex(index - 1);
      },
      scrollNext: () => {
        const list = items();
        if (!list.length) return;
        const index = currentIndex();
        if (index >= list.length - 1) {
          if (loop) scrollToIndex(0);
          return;
        }
        scrollToIndex(index + 1);
      },
      scrollTo: scrollToIndex,
      selectedScrollSnap: currentIndex,
      scrollSnapList: () => items().map((_, index) => index),
      canScrollPrev,
      canScrollNext,
      on: (event, handler) => {
        const set = handlers.current.get(event) ?? new Set<() => void>();
        handlers.current.set(event, set);
        set.add(handler);
        return () => set.delete(handler);
      },
      off: (event, handler) => {
        handlers.current.get(event)?.delete(handler);
      },
    };
  }, [currentIndex, items, loop, offset, orientation, scrollToIndex]);

  useEffect(() => {
    setApi?.(api);
  }, [api, setApi]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let frame = 0;
    const notify = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        setAtStart(!api.canScrollPrev());
        setAtEnd(!api.canScrollNext());
        handlers.current.get('select')?.forEach((handler) => handler());
      });
    };
    notify();
    viewport.addEventListener('scroll', notify, { passive: true });
    const observer = new ResizeObserver(notify);
    observer.observe(viewport);
    return () => {
      window.cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', notify);
      observer.disconnect();
    };
  }, [api]);

  return (
    <CarouselContext.Provider
      value={{
        orientation,
        viewportRef,
        trackRef,
        api,
        atStart,
        atEnd,
        slideRoleDescription: slideRoleDescription ?? labels.slideRole,
      }}
    >
      <div
        data-slot="carousel"
        className={cn('relative', className)}
        data-orientation={orientation}
        role="region"
        aria-roledescription={roleDescription ?? labels.carouselRole}
        aria-label={ariaLabel ?? labels.carousel}
        {...rest}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

export interface CarouselContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CarouselContent({
  children,
  className,
  onKeyDown: onKeyDownProp,
  ...rest
}: CarouselContentProps) {
  const { orientation, viewportRef, trackRef, api } = useCarousel('CarouselContent');
  const slides = Children.toArray(children);
  const total = slides.length;
  const vertical = orientation === 'vertical';

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;
    if (event.target !== event.currentTarget) return;
    const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
    const next = vertical ? 'ArrowDown' : 'ArrowRight';
    if (event.key === previous) {
      event.preventDefault();
      api.scrollPrev();
    }
    if (event.key === next) {
      event.preventDefault();
      api.scrollNext();
    }
    if (event.key === 'Home') {
      event.preventDefault();
      api.scrollTo(0);
    }
    if (event.key === 'End') {
      event.preventDefault();
      api.scrollTo(api.scrollSnapList().length - 1);
    }
  };

  return (
    <div
      ref={viewportRef}
      data-slot="carousel-content"
      className={cn(
        '[border-radius:inherit] [scrollbar-width:none] outline-none [&::-webkit-scrollbar]:hidden focus-visible:focus-outline',
        vertical
          ? 'h-full overflow-x-hidden overflow-y-auto snap-y snap-mandatory'
          : 'overflow-x-auto overflow-y-hidden snap-x snap-mandatory',
        className
      )}
      tabIndex={0}
      {...rest}
      onKeyDown={onKeyDown}
    >
      <div
        ref={trackRef}
        data-slot="carousel-track"
        className={cn('relative flex gap-4', vertical && 'flex-col')}
      >
        {slides.map((child, index) =>
          isValidElement(child) && child.type === CarouselItem
            ? cloneElement(child as ReactElement<CarouselItemProps>, {
                position: index,
                total,
              })
            : child
        )}
      </div>
    </div>
  );
}

export interface CarouselItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  basis?: string;
  position?: number;
  total?: number;
}

export function CarouselItem({
  children,
  basis = '100%',
  className,
  style,
  position,
  total,
  ...rest
}: CarouselItemProps) {
  const labels = useLabels();
  const { slideRoleDescription } = useCarousel('CarouselItem');
  const label = position !== undefined && total ? labels.slideOf(position + 1, total) : undefined;

  return (
    <div
      data-carousel-item
      data-slot="carousel-item"
      className={cn('min-w-0 shrink-0 grow-0 basis-full snap-start', className)}
      style={{ flexBasis: basis, ...style }}
      role="group"
      aria-roledescription={slideRoleDescription}
      aria-label={label}
      {...rest}
    >
      {children}
    </div>
  );
}

function navClass(orientation: CarouselOrientation, side: 'prev' | 'next', className?: string) {
  return cn(
    'absolute z-[2] rounded-circle bg-surface shadow-control inset-ring-1 inset-ring-border-control transition-shadow duration-fast hover:bg-surface enabled:hover:shadow-card enabled:hover:inset-ring-border-strong disabled:opacity-40',
    orientation === 'horizontal'
      ? 'top-1/2 -translate-y-1/2'
      : 'left-1/2 -translate-x-1/2 [&_svg]:rotate-90',
    orientation === 'horizontal'
      ? side === 'prev'
        ? 'left-2'
        : 'right-2'
      : side === 'prev'
        ? 'top-2'
        : 'bottom-2',
    className
  );
}

export function CarouselPrevious({
  label,
  className,
  ...rest
}: Omit<React.ComponentProps<typeof IconButton>, 'icon' | 'label'> & { label?: string }) {
  const labels = useLabels();
  const { api, atStart, orientation } = useCarousel('CarouselPrevious');
  return (
    <IconButton
      {...rest}
      icon="chevronLeft"
      label={label ?? labels.previousSlide}
      className={navClass(orientation, 'prev', className)}
      data-orientation={orientation}
      disabled={atStart}
      onClick={api.scrollPrev}
    />
  );
}

export function CarouselNext({
  label,
  className,
  ...rest
}: Omit<React.ComponentProps<typeof IconButton>, 'icon' | 'label'> & { label?: string }) {
  const labels = useLabels();
  const { api, atEnd, orientation } = useCarousel('CarouselNext');
  return (
    <IconButton
      {...rest}
      icon="chevronRight"
      label={label ?? labels.nextSlide}
      className={navClass(orientation, 'next', className)}
      data-orientation={orientation}
      disabled={atEnd}
      onClick={api.scrollNext}
    />
  );
}

export function CarouselDots({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const labels = useLabels();
  const { api } = useCarousel('CarouselDots');
  const [state, setState] = useState({ index: 0, count: 0 });

  useEffect(() => {
    const sync = () =>
      setState({ index: api.selectedScrollSnap(), count: api.scrollSnapList().length });
    sync();
    return api.on('select', sync);
  }, [api]);

  if (state.count < 2) return null;

  const active = Math.min(state.index, state.count - 1);

  return (
    <div
      data-slot="carousel-dots"
      className={cn('mt-4 flex justify-center gap-5', className)}
      {...rest}
    >
      {Array.from({ length: state.count }, (_, dot) => (
        <Button
          key={dot}
          variant="ghost"
          size="s"
          data-slot="carousel-dot"
          className={cn(
            'relative h-1.5 w-1.5 cursor-pointer rounded-circle border-0 bg-gray-500 p-0 transition-[width,background-color] duration-base after:absolute after:-inset-2.5 hover:bg-foreground focus-visible:focus-outline',
            dot === active && 'w-[18px] rounded-xxs bg-primary hover:bg-primary'
          )}
          aria-label={labels.slide(dot + 1)}
          aria-current={dot === active}
          onClick={() => api.scrollTo(dot)}
        />
      ))}
    </div>
  );
}
