import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import type { InputSize } from './field';

export type { InputSize } from './field';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: ReactNode;
  size?: InputSize;
}

interface SwitchSizeClasses {
  label: string;
  track: string;
  knob: string;
}

const SWITCH_SIZE: Record<InputSize, SwitchSizeClasses> = {
  s: {
    label: 'gap-2 text-s leading-5',
    track: 'h-6 w-10 peer-checked:after:translate-x-4',
    knob: 'after:size-5',
  },
  m: {
    label: 'gap-3 text-m leading-6',
    track: 'h-7 w-12 peer-checked:after:translate-x-5',
    knob: 'after:size-6',
  },
  l: {
    label: 'gap-3 text-l leading-6',
    track: 'h-8 w-14 peer-checked:after:translate-x-6',
    knob: 'after:size-7',
  },
};

export function Switch({ label, className, size = 'm', ...rest }: SwitchProps) {
  const metrics = SWITCH_SIZE[size];

  return (
    <label
      data-slot="switch"
      className={cn(
        'inline-flex cursor-pointer items-center font-text text-foreground',
        metrics.label,
        className
      )}
    >
      <input type="checkbox" role="switch" className="peer absolute size-px opacity-0" {...rest} />
      <span
        aria-hidden="true"
        className={cn(
          "relative flex-none rounded-switch bg-gray-500 transition-colors duration-fast ease-standard after:absolute after:left-0.5 after:top-0.5 after:rounded-circle after:bg-white after:shadow-control after:transition-[background-color,transform] after:duration-base after:ease-standard after:content-[''] peer-checked:bg-primary peer-checked:after:bg-primary-foreground peer-focus-visible:focus-outline",
          metrics.track,
          metrics.knob
        )}
      />
      {label && <span>{label}</span>}
    </label>
  );
}
