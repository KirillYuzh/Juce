import type { HTMLAttributes, ReactNode } from 'react';
import { useDomId } from '../../lib/use-id';
import { Chip } from './chip';
import { FieldShell, describedBy } from './field';
import type { InputSize } from './field';

export type { InputSize } from './field';

export interface ChipSelectOption {
  value: string;
  label: string;
}

export interface ChipSelectProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: ChipSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
  hint?: string;
  error?: ReactNode;
  required?: boolean;
  requiredMark?: boolean;
  size?: InputSize;
  fieldClassName?: string;
  'aria-label'?: string;
}

export function ChipSelect({
  options,
  value,
  onChange,
  label,
  hint,
  error,
  required,
  requiredMark = true,
  size = 'm',
  className,
  fieldClassName,
  id,
  'aria-label': ariaLabel,
  ...rest
}: ChipSelectProps) {
  const generated = useDomId();
  const controlId = id ?? generated;

  const toggle = (option: string) => {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  };

  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredMark={requiredMark}
      id={controlId}
      className={fieldClassName}
      controlClassName="flex flex-wrap gap-2"
      controlProps={{
        ...rest,
        id: controlId,
        role: 'group',
        'data-slot': 'chip-select',
        className,
        'aria-label': label ? undefined : ariaLabel,
        'aria-labelledby': label ? `${controlId}-label` : undefined,
        'aria-describedby': describedBy(controlId, hint, error),
        'aria-invalid': error ? true : undefined,
      }}
    >
      {options.map((option) => (
        <Chip
          key={option.value}
          variant="outline"
          size={size}
          active={value.includes(option.value)}
          onClick={() => toggle(option.value)}
        >
          {option.label}
        </Chip>
      ))}
    </FieldShell>
  );
}
