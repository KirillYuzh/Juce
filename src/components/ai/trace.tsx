import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export type TraceStatus = 'running' | 'error';

export function Trace({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="trace"
      className={cn('m-0 flex list-none flex-col gap-0.5 p-0', className)}
      {...rest}
    >
      {children}
    </div>
  );
}
