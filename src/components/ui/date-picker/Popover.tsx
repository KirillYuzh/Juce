import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../../lib/cn';
import { useDomId } from '../../../lib/use-id';
import { useDismiss, type DismissReason } from '../../../lib/use-dismiss';
import { Button } from '../button';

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

export interface PopoverProps extends HTMLAttributes<HTMLDivElement> {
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
      <div
        ref={wrapperRef}
        data-slot="popover"
        className={cn('relative inline-block min-w-[280px]', className)}
        {...rest}
      >
        {children}
      </div>
    </PopoverContext.Provider>
  );
}

export interface PopoverTriggerProps extends ComponentPropsWithRef<'button'> {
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
    <Button
      {...rest}
      ref={(node) => {
        popover.triggerRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef)
          (forwardedRef as { current: HTMLButtonElement | null }).current = node;
      }}
      type="button"
      variant="ghost"
      size="auto"
      data-slot="popover-trigger"
      className={cn(
        'inline-block justify-start gap-0 rounded-none whitespace-normal font-normal leading-normal hover:bg-transparent',
        'w-full',
        className
      )}
      aria-haspopup={ariaHaspopup}
      aria-expanded={popover.open}
      aria-controls={popover.open ? popover.contentId : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) popover.setOpen(!popover.open);
      }}
    >
      {children}
    </Button>
  );
}

export interface PopoverContentProps extends HTMLAttributes<HTMLDivElement> {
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
      data-slot="popover-content"
      className={cn(
        'absolute top-full left-0 z-[600] mt-2 min-w-full rounded-popover bg-surface shadow-popover outline-none focus-visible:focus-outline',
        className
      )}
    >
      {children}
    </div>
  );
}
