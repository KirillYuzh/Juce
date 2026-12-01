import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import styles from './Dialog.module.css';
import { Button, IconButton } from '../Button';
import { cx } from '../../../lib/cx';
import { useDomId } from '../../../lib/use-id';
import { useLabels } from '../../../lib/labels';
import { lockScroll } from '../../../lib/scroll-lock';
import { registerModalLayer } from '../../../lib/modal-layer';
import { hasOpenDismissLayer } from '../../../lib/use-dismiss';
import { Heading, Text } from '../Typography';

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

export function DialogTrigger({
  children,
  className,
  onClick,
  ...rest
}: React.ComponentProps<typeof Button>) {
  const { open, setOpen } = useDialog('DialogTrigger');

  return (
    <Button
      {...rest}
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

export interface DialogContentProps extends Omit<
  React.HTMLAttributes<HTMLDialogElement>,
  'children'
> {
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
      if (hasOpenDismissLayer()) return;
      if (closable) setOpen(false);
    };

    dialog.addEventListener('cancel', cancel);
    return () => dialog.removeEventListener('cancel', cancel);
  }, [closable, setOpen]);

  return (
    <dialog
      ref={dialogRef}
      className={cx(styles.dialog, className)}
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
      <div className={styles.panel}>
        {closable && (
          <IconButton
            className={styles.close}
            icon="close"
            label={labels.close}
            size="s"
            variant="ghost"
            onClick={() => setOpen(false)}
          />
        )}
        <div className={styles.content}>{open ? children : null}</div>
      </div>
    </dialog>
  );
}

export function DialogHeader({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.header, className)} data-slot="dialog-header" {...rest}>
      {children}
    </div>
  );
}

export function DialogTitle({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLHeadingElement>) {
  const { setTitleId } = useDialog('DialogTitle');
  const id = useDomId();

  useEffect(() => {
    setTitleId(id);
    return () => setTitleId(null);
  }, [id, setTitleId]);

  return (
    <Heading
      level={2}
      id={id}
      className={cx(styles.title, className)}
      data-slot="dialog-title"
      {...rest}
    >
      {children}
    </Heading>
  );
}

export function DialogDescription({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  const { setDescriptionId } = useDialog('DialogDescription');
  const id = useDomId();

  useEffect(() => {
    setDescriptionId(id);
    return () => setDescriptionId(null);
  }, [id, setDescriptionId]);

  return (
    <Text id={id} tone="secondary" className={className} data-slot="dialog-description" {...rest}>
      {children}
    </Text>
  );
}

export function DialogFooter({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.footer, className)} data-slot="dialog-footer" {...rest}>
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
      <Button variant="secondary" size="m" className={className} onClick={close} {...rest}>
        {children}
      </Button>
    );
  }

  return (
    <IconButton
      className={className}
      icon="close"
      label={labels.close}
      variant="ghost"
      onClick={close}
      {...rest}
    />
  );
}
