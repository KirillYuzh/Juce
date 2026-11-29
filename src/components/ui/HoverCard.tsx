import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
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

export interface HoverCardProps {
  defaultOpen?: boolean;
  delay?: number;
  closeDelay?: number;
  children: ReactNode;
}

export function HoverCard({
  defaultOpen = false,
  delay = 100,
  closeDelay = 120,
  children,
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

  const closeAndFocusTrigger = () => {
    clearTimers();
    setOpen(false);
    const target = triggerRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    if (!target) return;
    suppressFocusOpen.current = true;
    target.focus();
    suppressFocusOpen.current = false;
  };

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
        className={styles.trigger}
        onMouseEnter={openWithDelay}
        onMouseLeave={scheduleClose}
        onFocus={openOnFocus}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            scheduleClose();
          }
        }}
        onKeyDown={(event) => {
          if (!open || event.key !== 'Escape') return;
          event.preventDefault();
          closeAndFocusTrigger();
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

export function HoverCardTrigger({ children }: { children: ReactNode }) {
  const { triggerId, triggerRef } = useContextCard('HoverCardTrigger');
  return (
    <span ref={triggerRef} id={triggerId}>
      {children}
    </span>
  );
}

export function HoverCardContent({
  children,
  className,
  'aria-label': ariaLabel,
}: {
  children: ReactNode;
  className?: string;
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
    >
      {children}
    </Text>
  );
}
