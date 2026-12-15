import type { ElementType, ReactNode } from 'react';

import { cn } from '../../lib/cn';

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  align?: 'center' | 'left';
  as?: ElementType;
  size?: 'md' | 'lg';
  className?: string;
}

const SIZE_CLASS = {
  md: 'text-[clamp(1.5rem,2.6vw,2rem)]',
  lg: 'text-[clamp(2rem,4.4vw,3.5rem)]',
} as const;

const TEXT_CLASS = 'm-0 font-heading font-semibold uppercase leading-[0.98] tracking-[-0.03em]';

export function SectionHeading({
  title,
  subtitle,
  icon,
  align = 'center',
  as: Tag = 'h2',
  size = 'lg',
  className,
}: SectionHeadingProps) {
  return (
    <div
      data-slot="section-heading"
      className={cn(
        'flex flex-col gap-1',
        align === 'left' ? 'items-start text-left' : 'items-center text-center',
        className
      )}
    >
      {icon && <span className="mb-2 inline-flex -rotate-6 text-[2rem] leading-none">{icon}</span>}
      <Tag className={cn(SIZE_CLASS[size], TEXT_CLASS, 'text-foreground')}>{title}</Tag>
      {subtitle && (
        <p
          className={cn(
            SIZE_CLASS[size],
            TEXT_CLASS,
            'bg-linear-to-b from-gray-500 to-dark-soft bg-clip-text text-transparent'
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
