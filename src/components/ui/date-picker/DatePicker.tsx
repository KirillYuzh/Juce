import { useRef, useState } from 'react';
import styles from './DatePicker.module.css';
import { Icon } from '../Icon';
import { Text } from '../Typography';
import { Calendar, type CalendarMode } from './Calendar';
import { isDateRange } from './date-range';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';
import {
  addDays,
  clampDate,
  formatDate,
  formatDateRange,
  startOfMonth,
  today,
  type DateRange,
} from '../../../lib/date';
import { cx } from '../../../lib/cx';
import { useControllableState } from '../../../lib/use-controllable-state';
import { useLabels } from '../../../lib/labels';

export interface DateRangePreset {
  label: string;
  getRange: () => DateRange;
}

export const defaultRangePresets: DateRangePreset[] = [
  {
    label: 'Сегодня',
    getRange: () => {
      const day = today();
      return { from: day, to: day };
    },
  },
  {
    label: 'Последние 7 дней',
    getRange: () => {
      const day = today();
      return { from: addDays(day, -6), to: day };
    },
  },
  {
    label: 'Этот месяц',
    getRange: () => {
      const day = today();
      return { from: startOfMonth(day), to: day };
    },
  },
];

interface DatePickerBaseProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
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
      ? formatDateRange(isDateRange(value) ? value : null)
      : value instanceof Date
        ? formatDate(value)
        : '';
  const display =
    text || placeholder || (mode === 'range' ? labels.selectPeriod : labels.selectDate);
  const presetItems = binding.mode === 'range' ? (presets ?? defaultRangePresets) : [];

  const body = (
    <div className={styles.body}>
      {presetItems.length > 0 && (
        <div className={styles.presets} role="group" aria-label={labels.quickPeriod}>
          {presetItems.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={styles.preset}
              onClick={() => applyPreset(preset)}
            >
              <Text as="span" size="s">
                {preset.label}
              </Text>
            </button>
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
        className={styles.calendar}
      />
    </div>
  );

  if (inline) {
    return (
      <div
        className={cx(styles.inline, className)}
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
        className={cx(styles.trigger, styles[`size-${size}`])}
      >
        <span className={styles.icon} aria-hidden="true">
          <Icon name="calendar" size={20} />
        </span>
        <Text
          as="span"
          size="m"
          weight={text ? 'medium' : 'regular'}
          tone={text ? undefined : 'muted'}
          className={styles.value}
        >
          {display}
        </Text>
      </PopoverTrigger>

      <PopoverContent
        className={styles.popover}
        role="dialog"
        aria-label={mode === 'range' ? labels.periodSelection : labels.dateSelection}
      >
        {body}
      </PopoverContent>
    </Popover>
  );
}
