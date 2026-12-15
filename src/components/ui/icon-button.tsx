import type { ComponentPropsWithRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { Icon, type IconName } from './icon';

export const iconButtonVariants = cva(
  'inline-flex flex-none cursor-pointer items-center justify-center rounded-circle text-foreground transition-colors duration-fast focus-visible:focus-outline',
  {
    variants: {
      size: {
        xs: 'size-7',
        s: 'size-9',
        m: 'size-11',
      },
      variant: {
        neutral: 'bg-gray-100 hover:bg-gray-200',
        plain: 'bg-transparent hover:bg-subtle',
        ghost:
          'bg-transparent text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:text-foreground',
      },
    },
    defaultVariants: {
      size: 'm',
      variant: 'neutral',
    },
  }
);

export type IconButtonSize = NonNullable<VariantProps<typeof iconButtonVariants>['size']>;
export type IconButtonVariant = NonNullable<VariantProps<typeof iconButtonVariants>['variant']>;

export interface IconButtonProps
  extends ComponentPropsWithRef<'button'>,
    VariantProps<typeof iconButtonVariants> {
  icon: IconName;
  label: string;
}

export function IconButton({
  icon,
  label,
  size = 'm',
  variant = 'neutral',
  className,
  ref,
  ...rest
}: IconButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      data-slot="icon-button"
      className={cn(iconButtonVariants({ size, variant }), className)}
      {...rest}
    >
      <Icon name={icon} size={size === 'xs' ? 16 : size === 's' ? 20 : 24} />
    </button>
  );
}
