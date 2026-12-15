import { useState, type HTMLAttributes } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import { Badge } from './badge';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';

export interface AvatarProps extends HTMLAttributes<HTMLElement> {
  src?: string;
  alt?: string;
  initials?: string;
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  variant?: 'default' | 'gradient';
  rating?: number;
  ratingLabel?: string;
}

const SIZES = {
  xs: 'size-5 text-[8px]',
  s: 'size-8 text-xs',
  m: 'size-10 text-m',
  l: 'size-12 text-l',
  xl: 'size-24 text-[26px]',
} as const;

const BASE =
  'inline-flex flex-none items-center justify-center overflow-hidden rounded-avatar bg-subtle font-medium text-muted-foreground';

export function Avatar({
  src,
  alt = '',
  initials,
  size = 'm',
  variant = 'default',
  rating,
  ratingLabel,
  className,
  ...rest
}: AvatarProps) {
  const labels = useLabels();
  const domId = useDomId();
  const ringId = `${domId}-rating-ring`;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const isLargeGradient = variant === 'gradient' && size === 'xl';
  const innerClass = cn(
    BASE,
    SIZES[size],
    variant === 'default' && [className],
    variant === 'gradient' && isLargeGradient && 'rounded-circle font-semibold'
  );

  const content =
    showImage && src ? (
      <img
        data-slot={variant === 'default' ? 'avatar' : undefined}
        className={cn('object-cover', innerClass)}
        src={src}
        alt={alt}
        onError={() => setFailedSrc(src)}
        {...rest}
      />
    ) : (
      <span
        data-slot={variant === 'default' ? 'avatar' : undefined}
        className={innerClass}
        role={alt || initials ? 'img' : undefined}
        aria-label={alt || initials || undefined}
        aria-hidden={alt || initials ? undefined : true}
        {...rest}
      >
        {initials}
      </span>
    );

  if (variant === 'default') return content;

  if (isLargeGradient) {
    return (
      <span
        data-slot="avatar"
        className={cn('relative block w-fit shrink-0 rounded-circle p-3', className)}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
          <svg
            aria-hidden="true"
            viewBox="0 0 116 116"
            fill="none"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <defs>
              <linearGradient
                id={ringId}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2="116"
              >
                <stop offset="0" style={{ stopColor: 'var(--tb-primary)' }} />
                <stop offset="0.35" style={{ stopColor: 'var(--tb-primary)', stopOpacity: 0.6 }} />
                <stop offset="0.75" style={{ stopColor: 'var(--tb-primary-active)' }} />
                <stop
                  offset="0.9"
                  style={{ stopColor: 'var(--tb-primary-active)', stopOpacity: 0 }}
                />
              </linearGradient>
            </defs>
            <circle cx="58" cy="58" r="56" stroke={`url(#${ringId})`} strokeWidth="4" />
          </svg>
        </span>
        <span className="relative block">
          <span className="relative block shrink-0 rounded-circle size-24">{content}</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-circle border border-white/25"
            style={{
              boxShadow:
                'inset 0 0 8px color-mix(in srgb, var(--tb-white) 25%, transparent), inset 0 0 2px color-mix(in srgb, var(--tb-white) 20%, transparent)',
            }}
          />
        </span>
        {rating !== undefined && (
          <span className="pointer-events-none absolute inset-0">
            <span
              role="img"
              aria-label={ratingLabel ?? labels.rating(rating)}
              className="pointer-events-auto absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-pill outline-none transition-[filter,scale] duration-fast ease-out hover:brightness-125 focus-visible:focus-outline active:scale-95 motion-reduce:transition-none"
            >
              <Badge variant="glow">{rating}</Badge>
            </span>
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      data-slot="avatar"
      className={cn(
        'relative inline-flex w-fit flex-none rounded-circle bg-linear-to-b from-accent via-primary/60 to-primary/0',
        'p-0.5',
        className
      )}
    >
      {content}
      {rating !== undefined && (
        <span
          className="absolute -bottom-1 left-1/2 flex h-6 -translate-x-1/2 items-center rounded-pill border border-border-strong bg-muted bg-linear-to-r from-accent/20 to-primary/20 px-2 shadow-card"
          aria-label={ratingLabel ?? labels.rating(rating)}
        >
          <StarIcon width={12} height={12} aria-hidden="true" className="text-accent" />
          <span className="bg-linear-to-r from-accent to-accent-hover bg-clip-text px-1 text-s leading-4 font-bold tracking-wide text-transparent tabular-nums">
            {rating}
          </span>
        </span>
      )}
    </span>
  );
}
