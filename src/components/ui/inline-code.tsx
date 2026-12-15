import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export function InlineCode({ className, children, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <code
      data-slot="inline-code"
      className={cn(
        'rounded-xxs bg-subtle px-1.5 py-0.5 font-mono text-s leading-5 font-normal',
        className
      )}
      {...rest}
    >
      {children}
    </code>
  );
}
