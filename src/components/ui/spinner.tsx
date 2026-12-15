import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: number;
}

export function Spinner({ size = 24, className, style, ...rest }: SpinnerProps) {
  const labels = useLabels();
  return (
    <span
      data-slot="spinner"
      className={cn(
        'inline-block animate-spin rounded-circle border-2 border-current border-r-transparent tb-motion-essential',
        className
      )}
      style={{
        ...style,
        width: size,
        height: size,
        borderWidth: Math.max(2, Math.round(size / 10)),
      }}
      role="status"
      aria-label={labels.loading}
      {...rest}
    />
  );
}
