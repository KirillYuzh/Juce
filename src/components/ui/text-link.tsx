import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './icon';
import { safeHref } from '../../lib/url';
import { withoutAnchorProps } from '../../lib/link';

export interface TextLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  arrow?: boolean;
  children: ReactNode;
}

const base =
  'rounded-xxs text-link underline-offset-3 transition-colors duration-fast hover:text-link-hover hover:underline focus-visible:focus-outline';
const withArrow = 'inline-flex items-center gap-1.5';

export function TextLink({ arrow, children, className, href, ...rest }: TextLinkProps) {
  const classes = cn(base, arrow && withArrow, className);
  const destination = href === undefined ? undefined : safeHref(href);

  if (href !== undefined && destination === undefined) {
    return (
      <span
        className={classes}
        {...(withoutAnchorProps(rest) as React.HTMLAttributes<HTMLSpanElement>)}
      >
        {children}
        {arrow && <Icon name="arrowRight" size={16} />}
      </span>
    );
  }

  return (
    <a className={classes} href={destination} {...rest}>
      {children}
      {arrow && <Icon name="arrowRight" size={16} />}
    </a>
  );
}
