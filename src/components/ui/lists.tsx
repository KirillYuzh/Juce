import type { HTMLAttributes, LiHTMLAttributes, OlHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const listBase = 'm-0 pl-5.5 font-text text-m text-foreground';

export function OrderedList({
  start,
  className,
  children,
  ...rest
}: OlHTMLAttributes<HTMLOListElement>) {
  return (
    <ol
      start={start}
      data-slot="ordered-list"
      className={['list-decimal', listBase, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </ol>
  );
}

export function UnorderedList({ className, children, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      data-slot="unordered-list"
      className={['list-disc', listBase, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </ul>
  );
}

export function ListItem({ className, children, ...rest }: LiHTMLAttributes<HTMLLIElement>) {
  return (
    <li
      data-slot="list-item"
      className={cn('marker:text-faint-foreground [&+&]:mt-1', className)}
      {...rest}
    >
      {children}
    </li>
  );
}
