import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export function Divider({ className, ...rest }: HTMLAttributes<HTMLHRElement>) {
  return <hr data-slot="divider" className={cn('m-0 h-px border-0 bg-border', className)} {...rest} />;
}
