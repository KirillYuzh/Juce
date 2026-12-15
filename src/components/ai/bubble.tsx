import type { HTMLAttributes } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/cn';

export type MessageAlign = 'start' | 'end';
export type BubbleVariant = 'muted' | 'accent' | 'outline';

const bubbleVariants = cva('max-w-full rounded-popover px-4 py-2.5', {
  variants: {
    align: {
      start: '',
      end: 'rounded-br-xxs',
    },
    variant: {
      muted: 'bg-secondary-soft',
      accent: 'bg-primary text-primary-foreground',
      outline: 'bg-transparent inset-ring-1 inset-ring-border',
    },
  },
  compoundVariants: [{ align: 'end', variant: 'muted', class: 'bg-secondary' }],
  defaultVariants: {
    align: 'start',
    variant: 'muted',
  },
});

export interface BubbleProps extends HTMLAttributes<HTMLDivElement> {
  align?: MessageAlign;
  variant?: BubbleVariant;
}

export function Bubble({
  align = 'start',
  variant = 'muted',
  children,
  className,
  ...rest
}: BubbleProps) {
  return (
    <div
      data-slot="bubble"
      className={cn(bubbleVariants({ align, variant }), className)}
      data-align={align}
      data-variant={variant}
      {...rest}
    >
      {children}
    </div>
  );
}

export function BubbleContent({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="bubble-content"
      className={cn('wrap-anywhere whitespace-pre-wrap', className)}
      {...rest}
    >
      {children}
    </div>
  );
}
