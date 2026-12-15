import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const headingTag: Record<HeadingLevel, 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
};

export const headingLevelClass: Record<HeadingLevel, string> = {
  1: 'text-h1 font-extrabold tracking-tight',
  2: 'text-h2 tracking-tight',
  3: 'text-h3 tracking-snug',
  4: 'text-h4 font-semibold',
  5: 'text-h5 font-semibold',
  6: 'text-h6 font-semibold tracking-wide',
};

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: HeadingLevel;
  as?: ElementType;
}

export function Heading({ level = 2, as, className, children, ...rest }: HeadingProps) {
  const Tag: ElementType = as ?? headingTag[level];

  return (
    <Tag
      data-slot="heading"
      className={cn('m-0 font-heading font-bold text-balance', headingLevelClass[level], className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}
