import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';

export const badgeVariants = cva(
  'inline-flex w-fit items-center gap-1 rounded-xs px-2 py-0.5 text-s leading-4.5 font-medium whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-subtle text-muted-foreground',
        accent: 'bg-accent text-accent-foreground',
        success: 'bg-success-soft text-success-text',
        error: 'bg-error-soft text-error-text',
        warning: 'bg-warning/20 text-warning-text',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  }
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>['tone']>;

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  variant?: 'default' | 'glow';
}

const SPARK_PATH =
  'M5.62782 0.250811C5.79018 -0.0836008 6.20987 -0.0836049 6.37223 0.250807C7.43837 2.44673 8.96106 4.274 10.791 5.55335C11.0697 5.74819 11.0697 6.25181 10.791 6.44664C8.96106 7.726 7.43837 9.55327 6.37223 11.7492C6.20987 12.0836 5.79018 12.0836 5.62782 11.7492C4.56169 9.55328 3.0389 7.72601 1.20899 6.44663C0.930319 6.2518 0.930319 5.7482 1.20899 5.55337C3.0389 4.27399 4.56169 2.44672 5.62782 0.250811Z';

export function Badge({
  tone = 'neutral',
  variant = 'default',
  className,
  children,
  ...rest
}: BadgeProps) {
  const domId = useDomId();
  const sparkId = `${domId}-spark`;
  const sparkClipId = `${domId}-spark-shape`;

  if (variant === 'glow') {
    return (
      <span
        data-slot="badge"
        data-variant="glow"
        className={cn(
          'relative flex h-6 w-fit shrink-0 items-center gap-1 overflow-clip rounded-pill border border-white/50 px-2',
          className
        )}
        style={{
          background:
            'linear-gradient(164.61deg, color-mix(in srgb, var(--tb-primary) 20%, transparent) 15.72%, color-mix(in srgb, var(--tb-primary-active) 20%, transparent) 84.28%), var(--tb-dark)',
          boxShadow: '0 4px 16px color-mix(in srgb, var(--tb-accent) 15%, transparent)',
        }}
        {...rest}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          className="size-3 shrink-0"
        >
          <defs>
            <clipPath id={sparkClipId}>
              <path d={SPARK_PATH} />
            </clipPath>
            <linearGradient
              id={sparkId}
              x1="4.43488"
              y1="-1.25234"
              x2="4.43923"
              y2="12.5756"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0.164925" style={{ stopColor: 'var(--tb-primary)' }} />
              <stop offset="0.852503" style={{ stopColor: 'var(--tb-primary-active)' }} />
            </linearGradient>
          </defs>
          <path d={SPARK_PATH} fill={`url(#${sparkId})`} />
          <g clipPath={`url(#${sparkClipId})`} stroke="var(--tb-white)" strokeLinejoin="round">
            <path d={SPARK_PATH} strokeWidth="3.6" strokeOpacity="0.12" />
            <path d={SPARK_PATH} strokeWidth="2.4" strokeOpacity="0.18" />
            <path d={SPARK_PATH} strokeWidth="1.2" strokeOpacity="0.3" />
          </g>
        </svg>
        <span className="bg-linear-to-r from-white to-white/75 bg-clip-text px-1 text-s leading-4 font-bold tracking-[0.84px] text-transparent tabular-nums">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-pill"
          style={{
            boxShadow:
              'inset 0 1px 3px color-mix(in srgb, var(--tb-primary) 80%, transparent), inset 0 4px 8px -2px color-mix(in srgb, var(--tb-primary) 50%, transparent), inset 0 -2px 3px -2px var(--tb-primary-active), inset 0 -3px 8px -2px var(--tb-primary), inset 0 0 2px color-mix(in srgb, var(--tb-white) 20%, transparent)',
          }}
        />
      </span>
    );
  }

  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...rest}>
      {children}
    </span>
  );
}
