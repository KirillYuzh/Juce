import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { Text } from '../ui/text';
import type { TraceStatus } from './trace';

export function TraceLine({
  children,
  status,
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { status?: TraceStatus }) {
  return (
    <span
      data-slot="trace-line"
      className={cn(
        'group/trace-line flex min-h-7 items-center gap-2 font-text text-s leading-5 text-muted-foreground data-[status=error]:text-error-text',
        className
      )}
      data-status={status}
      {...rest}
    >
      {children}
    </span>
  );
}

export function TraceIcon({ className, children, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="trace-icon"
      className={cn(
        'inline-flex size-4.5 flex-none items-center justify-center text-faint-foreground group-data-[status=error]/trace-line:text-error',
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export function TraceTitle({ className, children, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="trace-title"
      className={cn(
        'min-w-0 truncate group-data-[status=running]/trace-line:text-foreground',
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export function TraceDescription({ className, children, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <Text
      as="span"
      size="xs"
      tone="muted"
      data-slot="trace-description"
      className={cn('flex-none', className)}
      {...rest}
    >
      {children}
    </Text>
  );
}
