import type { HTMLAttributes } from 'react';

export interface QuoteProps extends HTMLAttributes<HTMLElement> {
  cite?: string;
}

export function Quote({ cite, className, children, ...rest }: QuoteProps) {
  return (
    <blockquote
      data-slot="quote"
      className={[
        'm-0 border-l-2 border-secondary pl-4 font-quote text-l leading-7 text-muted-foreground',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
      {cite ? (
        <footer className="mt-2 font-text text-s font-normal not-italic text-subtle-foreground">
          <cite>{cite}</cite>
        </footer>
      ) : null}
    </blockquote>
  );
}
