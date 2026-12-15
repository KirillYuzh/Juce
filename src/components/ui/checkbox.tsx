import { useEffect, useRef } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import type { InputSize } from './field';

export type { InputSize } from './field';

export interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: ReactNode;
  size?: InputSize;
}

export interface CheckboxProps extends ChoiceProps {
  indeterminate?: boolean;
}

export const CHOICE_SIZE: Record<InputSize, { label: string; box: string }> = {
  s: { label: 'gap-2 py-0.5 text-s leading-5', box: 'size-5' },
  m: { label: 'gap-3 text-m leading-6', box: 'size-6' },
  l: { label: 'gap-3 text-l leading-6', box: 'size-7' },
};

export function Checkbox({ label, className, size = 'm', indeterminate, ...rest }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  const metrics = CHOICE_SIZE[size];

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  return (
    <label
      data-slot="checkbox"
      className={cn(
        'inline-flex cursor-pointer items-start font-text text-foreground',
        metrics.label,
        className
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        className="peer absolute size-px opacity-0 pointer-events-none"
        {...rest}
      />
      <span
        aria-hidden="true"
        className={cn(
          "relative flex-none rounded-xs bg-surface inset-ring-1 inset-ring-border-control transition-[background-color,box-shadow] duration-fast ease-standard after:absolute after:left-1/2 after:top-1/2 after:h-1/2 after:w-1/4 after:-translate-x-1/2 after:-translate-y-[55%] after:rotate-45 after:scale-0 after:border-solid after:border-y-0 after:border-l-0 after:border-r-2 after:border-b-2 after:border-foreground after:content-[''] after:transition-[border-color,transform] after:duration-fast after:ease-standard peer-checked:bg-primary peer-checked:inset-ring-0 peer-checked:after:border-primary-foreground peer-checked:after:scale-100 peer-focus-visible:focus-outline peer-disabled:opacity-40",
          metrics.box,
          indeterminate &&
            'bg-primary inset-ring-0 after:left-1/2 after:top-1/2 after:h-0 after:w-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-0 after:scale-100 after:border-r-0 after:border-b-2 after:border-l-0 after:border-t-0 after:border-primary-foreground'
        )}
      />
      {label != null && <span>{label}</span>}
    </label>
  );
}
