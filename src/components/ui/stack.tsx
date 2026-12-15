import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export type Space =
  | 'none'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '8'
  | '10'
  | '12'
  | '16'
  | '20'
  | '24'
  | '32';

export type StackDirection = 'column' | 'row';
export type StackAlign = 'stretch' | 'start' | 'center' | 'end' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around';

export const stackGapClass: Record<Space, string> = {
  none: 'gap-0',
  '1': 'gap-1',
  '2': 'gap-2',
  '3': 'gap-3',
  '4': 'gap-4',
  '5': 'gap-5',
  '6': 'gap-6',
  '8': 'gap-8',
  '10': 'gap-10',
  '12': 'gap-12',
  '16': 'gap-16',
  '20': 'gap-20',
  '24': 'gap-24',
  '32': 'gap-32',
};

const directionClass: Record<StackDirection, string> = {
  column: 'flex-col',
  row: 'flex-row',
};

const alignClass: Record<StackAlign, string> = {
  stretch: 'items-stretch',
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
};

const justifyClass: Record<StackJustify, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
};

export interface StackProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  direction?: StackDirection;
  gap?: Space;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
}

export function Stack({
  as: Tag = 'div',
  direction = 'column',
  gap = '4',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  className,
  children,
  ...rest
}: StackProps) {
  return (
    <Tag
      data-slot="stack"
      data-direction={direction}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap || undefined}
      className={cn(
        'flex flex-nowrap',
        directionClass[direction],
        stackGapClass[gap],
        alignClass[align],
        justifyClass[justify],
        wrap && 'flex-wrap',
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
