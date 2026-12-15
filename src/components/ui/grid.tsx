import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { stackGapClass, type Space } from './stack';

export type GridColumns = 1 | 2 | 3 | 4 | 6;
export type GridMinItemWidth = 's' | 'm' | 'l';

const columnsClass: Record<GridColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  6: 'grid-cols-6',
};

const minItemWidthClass: Record<GridMinItemWidth, string> = {
  s: 'grid-cols-[repeat(auto-fill,minmax(min(100%,160px),1fr))]',
  m: 'grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))]',
  l: 'grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))]',
};

export interface GridProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  columns?: GridColumns;
  gap?: Space;
  minItemWidth?: GridMinItemWidth;
}

export function Grid({
  as: Tag = 'div',
  columns = 1,
  gap = '4',
  minItemWidth,
  className,
  children,
  ...rest
}: GridProps) {
  return (
    <Tag
      data-slot="grid"
      data-min-item-width={minItemWidth}
      className={cn(
        'grid',
        stackGapClass[gap],
        minItemWidth ? minItemWidthClass[minItemWidth] : columnsClass[columns],
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
