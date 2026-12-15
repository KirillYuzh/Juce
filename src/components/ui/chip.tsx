import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/cn';

const chipVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-chip transition-[background-color,color,box-shadow] duration-fast focus-visible:focus-outline',
  {
    variants: {
      size: {
        s: 'h-8 px-3 text-s',
        m: 'h-10 px-4 text-m',
        l: 'h-12 px-5 text-l',
      },
      variant: {
        solid: '',
        outline: '',
      },
      tone: {
        light: '',
        dark: '',
      },
      active: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'solid',
        tone: 'light',
        active: false,
        class: 'bg-surface text-foreground inset-ring-1 inset-ring-border-control hover:bg-hover',
      },
      {
        variant: 'solid',
        tone: 'light',
        active: true,
        class: 'bg-primary text-primary-foreground inset-ring-0 hover:bg-primary-hover',
      },
      {
        variant: 'solid',
        tone: 'dark',
        active: false,
        class: 'bg-dark-soft text-inverse inset-ring-0 hover:bg-secondary hover:text-link',
      },
      {
        variant: 'solid',
        tone: 'dark',
        active: true,
        class: 'bg-dark-soft text-inverse inset-ring-0 hover:bg-secondary hover:text-link',
      },
      {
        variant: 'outline',
        active: false,
        tone: 'light',
        class:
          'bg-transparent text-muted-foreground inset-ring-1 inset-ring-border-control hover:bg-transparent hover:text-foreground hover:inset-ring-border-strong',
      },
      {
        variant: 'outline',
        active: false,
        tone: 'dark',
        class:
          'bg-transparent text-muted-foreground inset-ring-1 inset-ring-border-control hover:bg-transparent hover:text-foreground hover:inset-ring-border-strong',
      },
      {
        variant: 'outline',
        active: true,
        tone: 'light',
        class:
          'bg-primary/12 text-link inset-ring-1 inset-ring-primary hover:bg-primary/18 hover:text-link hover:inset-ring-primary',
      },
      {
        variant: 'outline',
        active: true,
        tone: 'dark',
        class:
          'bg-primary/12 text-link inset-ring-1 inset-ring-primary hover:bg-primary/18 hover:text-link hover:inset-ring-primary',
      },
    ],
    defaultVariants: {
      size: 'm',
      variant: 'solid',
      tone: 'light',
    },
  }
);

export type ChipVariant = 'solid' | 'outline';
export type ChipSize = 's' | 'm' | 'l';
export type ChipTone = 'light' | 'dark';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: ChipTone;
  variant?: ChipVariant;
  size?: ChipSize;
  children: ReactNode;
}

export function Chip({
  active,
  tone = 'light',
  variant = 'solid',
  size = 'm',
  className,
  children,
  ...rest
}: ChipProps) {
  return (
    <button
      type="button"
      data-slot="chip"
      className={cn(chipVariants({ size, variant, tone, active: Boolean(active) }), className)}
      aria-pressed={active ?? undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
