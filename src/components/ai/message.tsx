import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import type { MessageAlign } from './bubble';

export type { BubbleVariant, MessageAlign } from './bubble';

export function Message({
  align = 'start',
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { align?: MessageAlign }) {
  return (
    <div
      data-slot="message"
      className={cn(
        "group/message relative z-0 flex min-w-0 flex-col gap-2 font-text text-m text-foreground before:absolute before:-inset-2 before:-z-1 before:content-[''] data-[align=end]:items-end",
        className
      )}
      data-align={align}
      {...rest}
    >
      {children}
    </div>
  );
}

export function MessageContent({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        'flex max-w-[88%] min-w-0 flex-col gap-2 group-data-[align=end]/message:items-end',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function MessageFooter({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="message-footer"
      className={cn(
        'flex flex-wrap items-center gap-0.5 opacity-0 pointer-events-none transition-opacity duration-fast ease-out group-data-[align=end]/message:justify-end group-hover/message:pointer-events-auto group-hover/message:opacity-100 group-has-[:focus-visible]/message:pointer-events-auto group-has-[:focus-visible]/message:opacity-100 [&_button]:text-subtle-foreground [&_button]:hover:text-foreground [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
