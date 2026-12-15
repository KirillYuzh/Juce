import { useRef, useState, type HTMLAttributes } from 'react';
import { Icon } from '../icon';
import { Button } from '../button';
import { Calendar, type CalendarMode } from './calendar';
import { isDateRange } from './date-range';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import {
  addDays,
  clampDate,
  formatDate,
  formatDateRange,
  startOfMonth,
  today,
  type DateRange,
} from '../../../lib/date';
import { cn } from '../../../lib/cn';
import { useControllableState } from '../../../lib/use-controllable-state';
import { defaultLabels, useLabels, type Labels } from '../../../lib/labels';

export interface DateRangePreset {
  label: string;
  getRange: () => DateRange;
}

export function rangePresets(labels: Labels = defaultLabels): DateRangePreset[] {
  return [
    {
      label: labels.rangeToday,
      getRange: () => {
        const day = today();
        return { from: day, to: day };
      },
    },
    {
      label: labels.rangeLastWeek,
      getRange: () => {
        const day = today();
        return { from: addDays(day, -6), to: day };
      },
    },
    {
      label: labels.rangeThisMonth,
      getRange: () => {
        const day = today();
        return { from: startOfMonth(day), to: day };
      },
    },
  ];
}

export const defaultRangePresets: DateRangePreset[] = rangePresets();

interface DatePickerBaseProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  placeholder?: string;
  presets?: DateRangePreset[];
  inline?: boolean;
  min?: Date;
  max?: Date;
  disabled?: boolean;
  id?: string;
  size?: 'm' | 'l';
  label?: string;
  'aria-label'?: string;
}

export type DatePickerProps =
  | ({
      mode?: 'single';
      value?: Date | null;
      onChange?: (value: Date | null) => void;
    } & DatePickerBaseProps)
  | ({
      mode: 'range';
      value?: DateRange | null;
      onChange?: (value: DateRange | null) => void;
    } & DatePickerBaseProps);

export function DatePicker(props: DatePickerProps) {
  const {
    mode: requestedMode = 'single',
    value: controlledValue,
    onChange,
    placeholder,
    presets,
    inline,
    min,
    max,
    disabled,
    id,
    className,
    size = 'l',
    label,
    'aria-label': ariaLabel,
    ...rest
  } = props;
  const labels = useLabels();
  const binding = {
    mode: requestedMode,
    onSelect: onChange as ((value: Date | DateRange | null) => void) | undefined,
  };
  const mode: CalendarMode = binding.mode;

  const [value, setValue] = useControllableState<Date | DateRange | null>({
    value: controlledValue,
    defaultValue: null,
  });
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const commit = (next: Date | DateRange | null) => {
    setValue(next);
    if (binding.mode === 'range') {
      binding.onSelect?.(isDateRange(next) ? next : null);
    } else {
      binding.onSelect?.(next instanceof Date ? next : null);
    }
  };

  const handleSelect = (next: Date | DateRange | null) => {
    commit(next);
    const complete =
      binding.mode === 'range'
        ? isDateRange(next) && Boolean(next.from && next.to)
        : next instanceof Date;
    if (complete) close();
  };

  const applyPreset = (preset: DateRangePreset) => {
    const next = preset.getRange();
    commit({
      from: next.from ? clampDate(next.from, min, max) : null,
      to: next.to ? clampDate(next.to, min, max) : null,
    });
    close();
  };

  const text =
    binding.mode === 'range'
      ? formatDateRange(isDateRange(value) ? value : null, labels)
      : value instanceof Date
        ? formatDate(value, labels)
        : '';
  const display =
    text || placeholder || (mode === 'range' ? labels.selectPeriod : labels.selectDate);
  const presetItems = binding.mode === 'range' ? (presets ?? rangePresets(labels)) : [];

  const body = (
    <div className="flex items-stretch gap-2">
      {presetItems.length > 0 && (
        <div
          className="flex min-w-[152px] flex-col gap-0.5 border-r border-border pe-3"
          role="group"
          aria-label={labels.quickPeriod}
        >
          {presetItems.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="ghost"
              size="auto"
              className="h-8 justify-start gap-0 rounded-xs whitespace-normal border-0 bg-transparent px-2 text-left font-normal leading-normal transition-colors duration-fast hover:bg-subtle focus-visible:focus-outline focus-visible:-outline-offset-1"
              onClick={() => applyPreset(preset)}
            >
              <span className="font-text text-s text-foreground">{preset.label}</span>
            </Button>
          ))}
        </div>
      )}
      <Calendar
        mode={mode}
        value={value}
        onChange={handleSelect}
        min={min}
        max={max}
        autoFocus={!inline}
        className="pr-1"
      />
    </div>
  );

  if (inline) {
    return (
      <div
        className={cn(
          'inline-block rounded-popover bg-surface p-4 inset-ring-1 inset-ring-border',
          className
        )}
        role="group"
        aria-label={mode === 'range' ? labels.periodSelection : labels.dateSelection}
        {...rest}
      >
        {body}
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen} className={className} {...rest}>
      <PopoverTrigger
        ref={triggerRef}
        id={id}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        className={cn(
          'inline-flex cursor-pointer items-center gap-3 rounded-control border-0 bg-transparent px-4 text-left inset-ring-1 inset-ring-border-strong transition-[background-color,box-shadow] duration-fast ease-standard focus-visible:focus-outline disabled:cursor-default disabled:opacity-45',
          size === 'm' ? 'h-11' : 'h-14',
          !disabled && 'hover:bg-subtle'
        )}
      >
        <span className="inline-flex flex-none text-muted-foreground" aria-hidden="true">
          <Icon name="calendar" size={20} />
        </span>
        <span
          className={cn(
            'overflow-hidden text-ellipsis whitespace-nowrap font-text text-m',
            text ? 'font-medium text-foreground' : 'font-normal text-faint-foreground'
          )}
        >
          {display}
        </span>
      </PopoverTrigger>

      <PopoverContent
        className="p-4"
        role="dialog"
        aria-label={mode === 'range' ? labels.periodSelection : labels.dateSelection}
      >
        {body}
      </PopoverContent>
    </Popover>
  );
}
