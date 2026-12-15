import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { Icon, type IconName } from './icon';
import { Spinner } from './spinner';
import { safeHref } from '../../lib/url';
import { useNestedRadius } from '../../lib/radius';
import { useMergedRef } from '../../lib/use-merged-ref';

export const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-tb-control font-text text-m leading-5 font-medium transition-colors duration-fast focus-visible:focus-outline disabled:cursor-default disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active',
        secondary: 'bg-secondary text-foreground hover:bg-secondary-hover',
        outline:
          'bg-transparent text-foreground inset-ring-1 inset-ring-border-strong hover:bg-subtle',
        neutral:
          'bg-transparent text-foreground inset-ring-1 inset-ring-border-strong hover:bg-subtle',
        ghost: 'bg-transparent text-foreground hover:bg-subtle',
        accent: 'bg-accent text-accent-foreground hover:bg-accent-hover',
        danger: 'bg-error text-error-foreground hover:bg-error-text',
      },
      size: {
        auto: '',
        l: 'h-14 px-6',
        m: 'h-11 px-4',
        s: 'h-8 px-3 rounded-tb-control text-s leading-4',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'l',
    },
  }
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;

export interface ButtonProps
  extends Omit<ComponentPropsWithRef<'button'>, 'children'>, VariantProps<typeof buttonVariants> {
  loading?: boolean;
  iconLeft?: IconName;
  iconRight?: IconName;
  children?: ReactNode;
  href?: string;
}

export function Button({
  variant = 'primary',
  size = 'l',
  fullWidth,
  loading,
  iconLeft,
  iconRight,
  children,
  className,
  href,
  disabled,
  type = 'button',
  ref,
  ...rest
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className);
  const [localRef, setRef] = useMergedRef<HTMLElement>(ref);
  useNestedRadius(localRef, true);
  const iconSize = size === 's' ? 16 : 20;
  const content = (
    <>
      {loading && (
        <span className="inline-flex flex-none">
          <Spinner size={16} aria-hidden="true" />
        </span>
      )}
      {!loading && iconLeft && (
        <span className="inline-flex flex-none">
          <Icon name={iconLeft} size={iconSize} />
        </span>
      )}
      {children}
      {!loading && iconRight && (
        <span className="inline-flex flex-none">
          <Icon name={iconRight} size={iconSize} />
        </span>
      )}
    </>
  );

  const unavailable = Boolean(disabled || loading);

  if (href) {
    const destination = safeHref(href);
    if (destination === undefined) {
      return (
        <button
          {...rest}
          ref={setRef as React.Ref<HTMLButtonElement>}
          className={classes}
          type="button"
          aria-busy={loading || undefined}
          disabled
        >
          {content}
        </button>
      );
    }

    const anchorRest = rest as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        {...anchorRest}
        ref={setRef as React.Ref<HTMLAnchorElement>}
        className={classes}
        href={destination}
        aria-disabled={unavailable || undefined}
        aria-busy={loading || undefined}
        tabIndex={unavailable ? -1 : anchorRest.tabIndex}
        onClick={(event) => {
          if (unavailable) {
            event.preventDefault();
            return;
          }
          anchorRest.onClick?.(event);
        }}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={setRef as React.Ref<HTMLButtonElement>}
      className={classes}
      type={type}
      disabled={unavailable}
      {...rest}
      aria-busy={loading || undefined}
    >
      {content}
    </button>
  );
}
