import { cn } from '../../lib/cn';
import { CHOICE_SIZE, type ChoiceProps } from './checkbox';

export type { ChoiceProps } from './checkbox';
export type { InputSize } from './field';

export type RadioProps = ChoiceProps;

export function Radio({ label, className, size = 'm', ...rest }: RadioProps) {
  const metrics = CHOICE_SIZE[size];

  return (
    <label
      data-slot="radio"
      className={cn(
        'inline-flex cursor-pointer items-start font-text text-foreground',
        metrics.label,
        className
      )}
    >
      <input
        type="radio"
        className="peer absolute size-px opacity-0 pointer-events-none"
        {...rest}
      />
      <span
        aria-hidden="true"
        className={cn(
          "relative flex-none rounded-circle bg-surface inset-ring-1 inset-ring-border-control transition-[background-color,box-shadow] duration-fast ease-standard after:absolute after:left-1/2 after:top-1/2 after:h-[42%] after:w-[42%] after:-translate-x-1/2 after:-translate-y-1/2 after:scale-0 after:rounded-circle after:bg-foreground after:content-[''] after:transition-[background-color,transform] after:duration-fast after:ease-standard peer-checked:bg-primary peer-checked:inset-ring-0 peer-checked:after:bg-primary-foreground peer-checked:after:scale-100 peer-focus-visible:focus-outline peer-disabled:opacity-40",
          metrics.box
        )}
      />
      <span>{label}</span>
    </label>
  );
}
