import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';

export interface LogoProps extends HTMLAttributes<HTMLSpanElement> {
  label?: string;
}

export function Logo({ className, label, ...rest }: LogoProps) {
  const labels = useLabels();
  return (
    <span data-slot="logo" className={cn('inline-flex items-center gap-2.5 text-link', className)} {...rest}>
      <span className="font-heading text-xl leading-none font-bold tracking-snug">{label ?? labels.logo}</span>
    </span>
  );
}
