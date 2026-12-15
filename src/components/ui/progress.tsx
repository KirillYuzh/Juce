import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { clamp } from '../../lib/clamp';
import { useLabels } from '../../lib/labels';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  tone?: 'accent' | 'brand';
  label?: string;
}

export function Progress({ value, tone = 'accent', label, className, ...rest }: ProgressProps) {
  const labels = useLabels();
  const clamped = clamp(value, 0, 100);
  return (
    <div
      data-slot="progress"
      className={cn('h-1 w-full overflow-hidden rounded-pill bg-gray-200', className)}
      role="progressbar"
      aria-label={label ?? labels.progress}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      {...rest}
    >
      <div
        className={cn(
          'h-full rounded-pill bg-accent-hover transition-[width] duration-slow',
          tone === 'brand' && 'bg-primary'
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
