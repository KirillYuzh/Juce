import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import styles from './Popover.module.css';
import { cx } from '../../../lib/cx';
import { useDomId } from '../../../lib/use-id';
import { useDismiss, type DismissReason } from '../../../lib/use-dismiss';

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  contentId: string;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopover(component: string): PopoverContextValue {
  const context = useContext(PopoverContext);
  if (!context) throw new Error(`${component} must be used inside <Popover>`);
  return context;
}

export interface PopoverProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...rest
}: PopoverProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const open = openProp ?? innerOpen;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const contentId = useDomId();

  const rawSetOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange]
  );

  const setOpen = useCallback(
    (next: boolean) => {
      if (!next) {
        restoreFocus.current = contentRef.current?.contains(document.activeElement) === true;
      }
      rawSetOpen(next);
    },
    [rawSetOpen]
  );

  useEffect(() => {
    if (!open) return;
    const content = contentRef.current;
    if (!content || content.contains(document.activeElement)) return;
    const target = content.querySelector<HTMLElement>('[data-popover-autofocus]') ?? content;
    target.focus();
  }, [open]);

  const dismiss = useCallback(
    (reason: DismissReason) => {
      restoreFocus.current = reason === 'escape';
      rawSetOpen(false);
    },
    [rawSetOpen]
  );
  useDismiss({ open, onDismiss: dismiss, ref: wrapperRef });

  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open && restoreFocus.current) {
      triggerRef.current?.focus();
    }
    restoreFocus.current = false;
    wasOpen.current = open;
  }, [open]);

  return (
    <PopoverContext.Provider
      value={{ open, setOpen, wrapperRef, triggerRef, contentRef, contentId }}
    >
      <div ref={wrapperRef} className={cx(styles.wrapper, className)} {...rest}>
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

export interface PopoverTriggerProps extends React.ComponentPropsWithRef<'button'> {
  children: ReactNode;
}

export function PopoverTrigger({
  className,
  children,
  onClick,
  ref: forwardedRef,
  'aria-haspopup': ariaHaspopup = 'dialog',
  ...rest
}: PopoverTriggerProps) {
  const popover = usePopover('PopoverTrigger');
  return (
    <button
      {...rest}
      ref={(node) => {
        popover.triggerRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef)
          (forwardedRef as { current: HTMLButtonElement | null }).current = node;
      }}
      type="button"
      className={cx(styles.trigger, className)}
      aria-haspopup={ariaHaspopup}
      aria-expanded={popover.open}
      aria-controls={popover.open ? popover.contentId : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) popover.setOpen(!popover.open);
      }}
    >
      {children}
    </button>
  );
}

export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function PopoverContent({
  id,
  tabIndex,
  className,
  role = 'dialog',
  children,
  ...rest
}: PopoverContentProps) {
  const popover = usePopover('PopoverContent');
  if (!popover.open) return null;

  return (
    <div
      {...rest}
      ref={popover.contentRef}
      id={id ?? popover.contentId}
      role={role}
      tabIndex={tabIndex ?? -1}
      className={cx(styles.content, className)}
    >
      {children}
    </div>
  );
}
