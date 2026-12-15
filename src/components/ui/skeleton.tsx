import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { radiusStyle, type RadiusValue } from '../../lib/radius';

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  width?: number | string;
  height?: number | string;
  radius?: RadiusValue;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius,
  className,
  style,
  ...rest
}: SkeletonProps) {
  return (
    <span
      data-slot="skeleton"
      className={cn(
        'block animate-shimmer rounded-tb-xxs bg-linear-to-r from-skeleton via-skeleton-highlight to-skeleton bg-size-[400%_100%] tb-motion-decorative',
        className
      )}
      style={radiusStyle(radius, { width, height, ...style })}
      {...rest}
    />
  );
}
