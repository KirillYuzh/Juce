import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type RefObject,
} from 'react';
import { cn } from '../../lib/cn';
import { FOCUSABLE } from '../../lib/focus';
import { useDomId } from '../../lib/use-id';

interface HoverCardContextValue {
  open: boolean;
  scheduleClose: () => void;
  contentId: string;
  triggerId: string;
  triggerRef: RefObject<HTMLSpanElement | null>;
}

const HoverCardContext = createContext<HoverCardContextValue | null>(null);

export interface HoverCardProps extends HTMLAttributes<HTMLSpanElement> {
  defaultOpen?: boolean;
  delay?: number;
  closeDelay?: number;
}

export function HoverCard({
  defaultOpen = false,
  delay = 100,
  closeDelay = 120,
  className,
  children,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: HoverCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reactId = useDomId();
  const contentId = `${reactId}-content`;
  const triggerId = `${reactId}-trigger`;
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const suppressFocusOpen = useRef(false);

  const clearTimers = useCallback(() => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const openWithDelay = useCallback(() => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setOpen(true), delay);
  }, [clearTimers, delay]);

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setOpen(false), closeDelay);
  }, [clearTimers, closeDelay]);

  const openOnFocus = () => {
    if (suppressFocusOpen.current) return;
    clearTimers();
    setOpen(true);
  };

  const closeAndFocusTrigger = useCallback(() => {
    clearTimers();
    const active = document.activeElement;
    const restore = active instanceof Node && rootRef.current?.contains(active) === true;
    setOpen(false);
    if (!restore) return;
    const target = triggerRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    if (!target) return;
    suppressFocusOpen.current = true;
    target.focus();
    suppressFocusOpen.current = false;
  }, [clearTimers]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key !== 'Escape') return;
      event.preventDefault();
      closeAndFocusTrigger();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, closeAndFocusTrigger]);

  return (
    <HoverCardContext.Provider
      value={{
        open,
        scheduleClose,
        contentId,
        triggerId,
        triggerRef,
      }}
    >
      <span
        ref={rootRef}
        data-slot="hover-card"
        className={cn('relative inline-flex', className)}
        {...rest}
        onMouseEnter={(event) => {
          onMouseEnter?.(event);
          if (event.defaultPrevented) return;
          openWithDelay();
        }}
        onMouseLeave={(event) => {
          onMouseLeave?.(event);
          if (event.defaultPrevented) return;
          scheduleClose();
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.defaultPrevented) return;
          openOnFocus();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (event.defaultPrevented) return;
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            scheduleClose();
          }
        }}
      >
        {children}
      </span>
    </HoverCardContext.Provider>
  );
}

function useContextCard(component: string) {
  const context = useContext(HoverCardContext);
  if (!context) throw new Error(`${component} must be used inside <HoverCard>`);
  return context;
}

export function HoverCardTrigger({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLSpanElement>) {
  const { triggerId, triggerRef } = useContextCard('HoverCardTrigger');
  return (
    <span
      ref={triggerRef}
      id={triggerId}
      data-slot="hover-card-trigger"
      className={cn(className)}
      {...rest}
    >
      {children}
    </span>
  );
}

export function HoverCardContent({
  children,
  className,
  'aria-label': ariaLabel,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & {
  'aria-label'?: string;
}) {
  const { open, contentId, triggerId } = useContextCard('HoverCardContent');
  if (!open) return null;
  return (
    <span
      id={contentId}
      data-slot="hover-card-content"
      className={cn(
        'absolute top-full left-0 z-[700] mt-2 m-0 w-max min-w-[260px] max-w-[340px] rounded-popover bg-surface p-4 font-text text-s text-foreground shadow-popover animate-popover-in',
        className
      )}
      role="dialog"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : triggerId}
      {...rest}
    >
      {children}
    </span>
  );
}
