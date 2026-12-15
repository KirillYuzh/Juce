import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './icon';
import { Stack } from './stack';
import { Text } from './text';

export type StateMessageTone = 'neutral' | 'error';

export interface StateMessageProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  tone?: StateMessageTone;
  icon?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
}

export function StateMessage({
  tone = 'neutral',
  icon,
  title,
  text,
  action,
  className,
  ...rest
}: StateMessageProps) {
  return (
    <Stack
      gap="4"
      align="center"
      role={tone === 'error' ? 'alert' : 'status'}
      data-slot="state-message"
      data-tone={tone}
      className={cn('px-4 py-8 text-center', className)}
      {...rest}
    >
      <span
        data-slot="state-message-icon"
        className={cn('inline-flex', tone === 'error' ? 'text-error' : 'text-muted-foreground')}
      >
        {icon ?? <Icon name={tone === 'error' ? 'alertCircle' : 'info'} size={32} />}
      </span>
      <Stack gap="2" align="center">
        <Text as="p" size="l" weight="medium">
          {title}
        </Text>
        {text ? <Text tone="secondary">{text}</Text> : null}
      </Stack>
      {action ? (
        <div data-slot="state-message-action" className="flex justify-center">
          {action}
        </div>
      ) : null}
    </Stack>
  );
}
