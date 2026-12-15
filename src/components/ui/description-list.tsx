import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Text } from './text';

export interface DescriptionListItem {
  id?: string;
  label: ReactNode;
  value: ReactNode;
}

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  items: DescriptionListItem[];
  columns?: 1 | 2 | 3 | 4;
}

const columnsClass: Record<1 | 2 | 3 | 4, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

export function DescriptionList({ items, columns = 1, className, ...rest }: DescriptionListProps) {
  return (
    <dl
      data-slot="description-list"
      className={cn(
        'm-0 grid gap-x-8 gap-y-4 max-md:grid-cols-1',
        columnsClass[columns],
        className
      )}
      data-columns={columns}
      {...rest}
    >
      {items.map((item, index) => (
        <div
          key={item.id ?? index}
          data-slot="description-pair"
          className="flex min-w-0 flex-col gap-1"
        >
          <Text as="dt" size="s" tone="secondary">
            {item.label}
          </Text>
          <Text as="dd" className="wrap-anywhere">
            {item.value}
          </Text>
        </div>
      ))}
    </dl>
  );
}
