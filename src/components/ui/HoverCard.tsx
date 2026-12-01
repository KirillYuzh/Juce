import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import styles from './HoverCard.module.css';
import { Text } from './Typography';
import { cx } from '../../lib/cx';
import { FOCUSABLE } from '../../lib/focus';
import { useDomId } from '../../lib/use-id';

interface HoverCardContextValue {
  open: boolean;
  scheduleClose: () => void;
  contentId: string;
  triggerId: string;
  triggerRef: React.RefObject<HTMLSpanElement | null>;
}

const HoverCardContext = createContext<HoverCardContextValue | null>(null);

export interface HoverCardProps extends React.HTMLAttributes<HTMLSpanElement> {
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
  ...rest
}: HoverCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const reactId = useDomId();
  const contentId = `${reactId}-content`;
  const triggerId = `${reactId}-trigger`;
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
    setOpen(false);
    const target = triggerRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    if (!target) return;
    suppressFocusOpen.current = true;
    target.focus();
    suppressFocusOpen.current = false;
  }, [clearTimers]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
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
        className={cx(styles.trigger, className)}
        {...rest}
        onMouseEnter={openWithDelay}
        onMouseLeave={scheduleClose}
        onFocus={openOnFocus}
        onBlur={(event) => {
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
}: React.HTMLAttributes<HTMLSpanElement>) {
  const { triggerId, triggerRef } = useContextCard('HoverCardTrigger');
  return (
    <span ref={triggerRef} id={triggerId} className={className} {...rest}>
      {children}
    </span>
  );
}

export function HoverCardContent({
  children,
  className,
  'aria-label': ariaLabel,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement> & {
  'aria-label'?: string;
}) {
  const { open, contentId, triggerId } = useContextCard('HoverCardContent');
  if (!open) return null;
  return (
    <Text
      as="span"
      size="s"
      id={contentId}
      className={cx(styles.card, className)}
      role="dialog"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : triggerId}
      {...rest}
    >
      {children}
    </Text>
  );
}
