import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';
import { Icon, type IconName } from './icon';
import { Button } from './button';
import { IconButton } from './icon-button';
import { Text } from './text';

export type ToastTone = 'neutral' | 'success' | 'error' | 'warning';
export type ToastPosition = 'top-right' | 'bottom-right' | 'bottom-center';

export interface ToastAction {
  label: ReactNode;
  onClick: () => void;
}

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  duration?: number;
  action?: ToastAction;
}

export interface ToastApi {
  toast: (options: ToastOptions) => string;
  dismiss: (id?: string) => void;
}

export interface ToastProviderProps {
  children?: ReactNode;
  position?: ToastPosition;
  max?: number;
}

export interface ToastItem extends ToastOptions {
  id: string;
  tone: ToastTone;
  duration: number;
}

const TOAST_ICONS: Record<ToastTone, IconName> = {
  neutral: 'info',
  success: 'checkCircle',
  error: 'alertCircle',
  warning: 'info',
};

const TOAST_ICON_TONE: Record<ToastTone, string> = {
  neutral: 'text-link',
  success: 'text-success',
  error: 'text-error',
  warning: 'text-warning-text',
};

export function ToastView({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id?: string) => void;
}) {
  const labels = useLabels();
  const { id, title, description, tone, duration, action } = item;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const remaining = useRef(duration);
  const started = useRef(0);

  useEffect(() => {
    if (paused) return;
    started.current = Date.now();
    const timer = setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started.current));
    };
  }, [paused, id, onDismiss]);

  return (
    <div
      className="pointer-events-auto flex w-full animate-toast-in items-start gap-3 rounded-surface bg-surface p-4 shadow-popover"
      data-slot="toast"
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (!(next instanceof Node && event.currentTarget.contains(next))) setFocused(false);
      }}
    >
      <span
        className={cn('mt-0.5 inline-flex flex-none', TOAST_ICON_TONE[tone])}
        data-slot="toast-icon"
      >
        <Icon name={TOAST_ICONS[tone]} size={20} />
      </span>
      <div
        className="flex min-w-0 flex-1 flex-col gap-0 [overflow-wrap:anywhere]"
        data-slot="toast-body"
      >
        <div className="flex items-start gap-2 align-center" data-slot="toast-head">
          <Text as="p" size="m" weight="medium" className="min-w-0 flex-1">
            {title}
          </Text>
          <IconButton
            icon="close"
            label={labels.closeNotification}
            size="xs"
            variant="plain"
            className="-mt-1.5 -mr-1.5"
            onClick={() => onDismiss(id)}
          />
        </div>
        {description || action ? (
          <div className="flex items-end gap-3" data-slot="toast-footer">
            {description ? (
              <Text as="p" size="s" tone="secondary" className="min-w-0 flex-1">
                {description}
              </Text>
            ) : null}
            {action ? (
              <Button
                variant="outline"
                size="s"
                className="ml-auto flex-none self-end"
                onClick={action.onClick}
              >
                {action.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
