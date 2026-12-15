import type { HTMLAttributes, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Icon, type IconName } from './icon';
import { Button } from './button';

export type CalloutTone = 'info' | 'note' | 'important' | 'warning' | 'error' | 'success';

const calloutIcon: Record<CalloutTone, IconName> = {
  info: 'info',
  note: 'info',
  important: 'alertCircle',
  warning: 'alertCircle',
  error: 'alertCircle',
  success: 'checkCircle',
};

export const calloutVariants = cva(
  'flex gap-3 rounded-control border border-border bg-muted p-4 font-text text-m text-foreground',
  {
    variants: {
      tone: {
        info: '',
        note: '',
        important:
          'data-[tone=important]:border-accent-text/24 data-[tone=important]:bg-accent-soft data-[tone=important]:text-accent-text',
        warning:
          'data-[tone=warning]:border-warning/40 data-[tone=warning]:bg-warning/16 data-[tone=warning]:text-warning-text',
        error:
          'data-[tone=error]:border-error-text/24 data-[tone=error]:bg-error-soft data-[tone=error]:text-error-text',
        success:
          'data-[tone=success]:border-success-text/24 data-[tone=success]:bg-success-soft data-[tone=success]:text-success-text',
      },
    },
    defaultVariants: {
      tone: 'note',
    },
  }
);

export type CalloutToneVariant = NonNullable<VariantProps<typeof calloutVariants>['tone']>;

export interface CalloutAction {
  label: ReactNode;
  onClick: () => void;
}

export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: CalloutTone;
  title?: ReactNode;
  icon?: ReactNode;
  action?: CalloutAction;
}

export function Callout({
  tone = 'note',
  title,
  icon,
  action,
  role,
  className,
  children,
  ...rest
}: CalloutProps) {
  return (
    <div
      {...rest}
      data-slot="callout"
      className={[calloutVariants({ tone }), className].filter(Boolean).join(' ')}
      data-tone={tone}
      role={role ?? (tone === 'error' ? 'alert' : 'note')}
    >
      <span className="inline-flex h-6 flex-none items-center justify-center">
        {icon ?? <Icon name={calloutIcon[tone]} size={20} />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title ? (
          <p className="m-0 font-text text-m leading-[22px] font-semibold">{title}</p>
        ) : null}
        <div data-slot="callout-row" className="flex items-end gap-3">
          <div className="min-w-0 flex-1">{children}</div>
          {action ? (
            <Button size="s" className="ml-auto flex-none" onClick={action.onClick}>
              {action.label}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
