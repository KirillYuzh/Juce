import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';
import { lockScroll } from '../../lib/scroll-lock';
import { registerModalLayer } from '../../lib/modal-layer';
import { hasOpenDismissLayer } from '../../lib/use-dismiss';
import { Button } from './button';
import { IconButton } from './icon-button';

export type DialogSize = 's' | 'm' | 'l';
export type DialogRole = 'dialog' | 'alertdialog';

export interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string | null;
  descriptionId: string | null;
  setTitleId: (id: string | null) => void;
  setDescriptionId: (id: string | null) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialog(part: string): DialogContextValue {
  const value = useContext(DialogContext);
  if (!value) throw new Error(`<${part}> рендерится только внутри <Dialog>`);
  return value;
}

export function useDialogContext(): DialogContextValue {
  return useDialog('useDialogContext');
}

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  const [titleId, setTitleIdState] = useState<string | null>(null);
  const [descriptionId, setDescriptionIdState] = useState<string | null>(null);

  const value = useMemo<DialogContextValue>(
    () => ({
      open,
      setOpen: onOpenChange,
      titleId,
      descriptionId,
      setTitleId: setTitleIdState,
      setDescriptionId: setDescriptionIdState,
    }),
    [open, onOpenChange, titleId, descriptionId]
  );

  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
}

export const dialogContentVariants = cva(
  'w-[calc(100%-32px)] rounded-popover border-0 bg-surface p-0 text-foreground shadow-modal backdrop:bg-overlay',
  {
    variants: {
      size: {
        s: 'max-w-[400px]',
        m: 'max-w-[560px]',
        l: 'max-w-[800px]',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  }
);

export function DialogTrigger({
  children,
  className,
  onClick,
  ...rest
}: ComponentProps<typeof Button>) {
  const { open, setOpen } = useDialog('DialogTrigger');

  return (
    <Button
      {...rest}
      data-slot="dialog-trigger"
      aria-haspopup="dialog"
      aria-expanded={open}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!open);
      }}
    >
      {children}
    </Button>
  );
}

export interface DialogContentProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'children'> {
  children: ReactNode;
  size?: DialogSize;
  role?: DialogRole;
  /** Можно ли закрыть пользователем: Esc, клик мимо панели и кнопка «Закрыть». По умолчанию да. */
  closable?: boolean;
}

export function DialogContent({
  children,
  size = 'm',
  role = 'dialog',
  closable = true,
  className,
  onClick,
  ...rest
}: DialogContentProps) {
  const labels = useLabels();
  const { open, setOpen, titleId, descriptionId } = useDialog('DialogContent');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    if (!dialog.open) {
      restoreRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    }

    const unregister = registerModalLayer(dialog);

    return () => {
      unregister();
      if (dialog.open) dialog.close();
      const restore = restoreRef.current;
      restoreRef.current = null;
      if (restore?.isConnected) restore.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    return lockScroll();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const cancel = (event: Event) => {
      event.preventDefault();
      if (hasOpenDismissLayer(dialog)) return;
      if (closable) setOpen(false);
    };

    dialog.addEventListener('cancel', cancel);
    return () => dialog.removeEventListener('cancel', cancel);
  }, [closable, setOpen]);

  return (
    <dialog
      ref={dialogRef}
      className={cn(dialogContentVariants({ size }), 'group', className)}
      data-slot="dialog-content"
      data-size={size}
      data-closable={closable || undefined}
      role={role}
      aria-modal="true"
      aria-labelledby={titleId ?? undefined}
      aria-describedby={descriptionId ?? undefined}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (event.target === event.currentTarget && closable) setOpen(false);
      }}
    >
      <div className="relative">
        {closable && (
          <IconButton
            className="absolute top-2 right-2"
            data-slot="dialog-close"
            icon="close"
            label={labels.close}
            size="s"
            variant="ghost"
            onClick={() => setOpen(false)}
          />
        )}
        <div className="flex max-h-[calc(100dvh-64px)] flex-col gap-4 overflow-auto p-6">
          {open ? children : null}
        </div>
      </div>
    </dialog>
  );
}

export function DialogHeader({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col gap-2 group-data-[closable=true]:pr-10', className)}
      data-slot="dialog-header"
      {...rest}
    >
      {children}
    </div>
  );
}

export function DialogTitle({ children, className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  const { setTitleId } = useDialog('DialogTitle');
  const id = useDomId();

  useEffect(() => {
    setTitleId(id);
    return () => setTitleId(null);
  }, [id, setTitleId]);

  return (
    <h2
      id={id}
      className={cn('m-0 font-heading text-h4 font-bold tracking-snug text-balance', className)}
      data-slot="dialog-title"
      {...rest}
    >
      {children}
    </h2>
  );
}

export function DialogDescription({ children, className, ...rest }: HTMLAttributes<HTMLElement>) {
  const { setDescriptionId } = useDialog('DialogDescription');
  const id = useDomId();

  useEffect(() => {
    setDescriptionId(id);
    return () => setDescriptionId(null);
  }, [id, setDescriptionId]);

  return (
    <p
      id={id}
      className={cn('m-0 font-text text-m text-muted-foreground', className)}
      data-slot="dialog-description"
      {...rest}
    >
      {children}
    </p>
  );
}

export function DialogFooter({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-center justify-end gap-3', className)}
      data-slot="dialog-footer"
      {...rest}
    >
      {children}
    </div>
  );
}

export function DialogClose({
  children,
  className,
  onClick,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const labels = useLabels();
  const { setOpen } = useDialog('DialogClose');
  const close = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) setOpen(false);
  };

  if (children) {
    return (
      <Button
        variant="secondary"
        size="m"
        data-slot="dialog-close"
        className={className}
        onClick={close}
        {...rest}
      >
        {children}
      </Button>
    );
  }

  return (
    <IconButton
      data-slot="dialog-close"
      className={className}
      icon="close"
      label={labels.close}
      variant="ghost"
      onClick={close}
      {...rest}
    />
  );
}
