import type { ElementType, HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { linkProps } from '../../lib/link';

export type TextSize = 'm' | 's' | 'xs' | 'l' | 'xl';
export type TextTone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'muted'
  | 'inverse'
  | 'error'
  | 'link';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type TextLinkVariant = 'underline' | 'hover';

export const textVariants = cva('m-0 font-text', {
  variants: {
    size: {
      xs: 'text-xs',
      s: 'text-s',
      m: 'text-m',
      l: 'text-l',
      xl: 'text-xl',
    },
    tone: {
      primary: 'text-foreground',
      secondary: 'text-muted-foreground',
      tertiary: 'text-subtle-foreground',
      muted: 'text-faint-foreground',
      inverse: 'text-inverse',
      error: 'text-error-text',
      link: 'text-link',
    },
    weight: {
      regular: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
  },
  defaultVariants: {
    size: 'm',
    weight: 'regular',
  },
});

export type TextVariantProps = VariantProps<typeof textVariants>;

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  size?: TextSize;
  tone?: TextTone;
  weight?: TextWeight;
  href?: string;
  /** Ссылка: подчёркивание всегда или только при наведении */
  variant?: TextLinkVariant;
}

export function Text({
  as,
  size = 'm',
  tone,
  weight = 'regular',
  href,
  variant = 'underline',
  className,
  children,
  ...rest
}: TextProps) {
  const link = href === undefined ? undefined : linkProps(href);
  const Tag: ElementType = as ?? (link ? 'a' : 'p');
  const isAnchor = Tag === 'a' && link !== undefined;
  const resolvedTone: TextTone = tone ?? (isAnchor ? 'link' : 'primary');

  const linkClass = isAnchor
    ? cn(
        'underline underline-offset-3 transition-colors duration-fast focus-visible:rounded-xxs focus-visible:focus-outline',
        variant === 'hover' && 'no-underline hover:underline',
        resolvedTone === 'link' && 'hover:text-link-hover'
      )
    : undefined;
  const classes = [textVariants({ size, tone: resolvedTone, weight }), linkClass, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      data-slot="text"
      className={classes}
      href={isAnchor ? link?.href : undefined}
      target={isAnchor ? link?.target : undefined}
      rel={isAnchor ? link?.rel : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
