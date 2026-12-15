import { useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { Button } from '../button';
import { IconButton } from '../icon-button';
import {
  addDays,
  addMonths,
  clampDate,
  dateKey,
  daysInMonth,
  endOfMonth,
  endOfWeek,
  formatDateFull,
  getMonthWeeks,
  isBefore,
  isDateDisabled,
  isSameDay,
  isSameMonth,
  isWithinRange,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toValidDate,
  type DateRange,
} from '../../../lib/date';
import { cn } from '../../../lib/cn';
import { useDomId } from '../../../lib/use-id';
import { useLabels } from '../../../lib/labels';
import { isDateRange } from './date-range';

export type CalendarMode = 'single' | 'range';

function assertModeMatchesValue(mode: CalendarMode, value: Date | DateRange | null | undefined) {
  if (value == null) return;
  if (mode === 'range' && !isDateRange(value)) {
    throw new Error('Calendar: режим "range" ожидает DateRange, а получил Date');
  }
  if (mode === 'single' && isDateRange(value)) {
    throw new Error('Calendar: режим "single" ожидает Date, а получил DateRange');
  }
}

export function shiftFocusedDay(day: Date, months: number, min?: Date, max?: Date): Date {
  return clampDate(addMonths(day, months), min, max);
}

function firstEnabledDay(month: Date, min?: Date, max?: Date): Date | null {
  const total = daysInMonth(month);
  for (let day = 1; day <= total; day += 1) {
    const candidate = new Date(month.getFullYear(), month.getMonth(), day);
    if (!isDateDisabled(candidate, min, max)) return candidate;
  }
  return null;
}

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  mode?: CalendarMode;
  value?: Date | DateRange | null;
  onChange?: (value: Date | DateRange | null) => void;
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  min?: Date;
  max?: Date;
  autoFocus?: boolean;
}

export function Calendar({
  mode = 'single',
  value,
  onChange,
  month,
  defaultMonth,
  onMonthChange,
  min,
  max,
  autoFocus = true,
  className,
  ...rest
}: CalendarProps) {
  const labels = useLabels();
  assertModeMatchesValue(mode, value);
  const selectedDay = mode === 'single' ? toValidDate(isDateRange(value) ? null : value) : null;
  const rangeValue = mode === 'range' && isDateRange(value) ? value : null;
  const range: DateRange | null = rangeValue
    ? { from: toValidDate(rangeValue.from), to: toValidDate(rangeValue.to) }
    : null;
  const safeMonth = toValidDate(month);
  const safeDefaultMonth = toValidDate(defaultMonth);
  const safeMin = toValidDate(min) ?? undefined;
  const safeMax = toValidDate(max) ?? undefined;

  const [innerMonth, setInnerMonth] = useState(() =>
    startOfMonth(safeDefaultMonth ?? selectedDay ?? range?.from ?? new Date())
  );
  const visibleMonth = safeMonth ? startOfMonth(safeMonth) : innerMonth;

  const [focusedDay, setFocusedDay] = useState(() =>
    startOfDay(selectedDay ?? range?.from ?? new Date())
  );

  const rovingDay: Date | null =
    isSameMonth(focusedDay, visibleMonth) && !isDateDisabled(focusedDay, safeMin, safeMax)
      ? focusedDay
      : firstEnabledDay(visibleMonth, safeMin, safeMax);

  useEffect(() => {
    if (rovingDay && !isSameDay(focusedDay, rovingDay)) setFocusedDay(rovingDay);
  }, [focusedDay, rovingDay]);

  const selectedTime =
    mode === 'single' ? (selectedDay?.getTime() ?? null) : (range?.from?.getTime() ?? null);

  useEffect(() => {
    if (selectedTime === null) return;
    setFocusedDay(startOfDay(new Date(selectedTime)));
  }, [selectedTime]);

  const titleId = useDomId();
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());
  const wantFocus = useRef(true);

  const setMonth = (next: Date) => {
    if (!safeMonth) setInnerMonth(next);
    onMonthChange?.(next);
  };

  const moveFocus = (next: Date) => {
    const target = clampDate(next, safeMin, safeMax);
    wantFocus.current = true;
    setFocusedDay(target);
    if (!isSameMonth(target, visibleMonth)) setMonth(startOfMonth(target));
  };

  useEffect(() => {
    if (!autoFocus || !wantFocus.current || !rovingDay) return;
    wantFocus.current = false;
    dayRefs.current.get(dateKey(rovingDay))?.focus();
  }, [rovingDay, autoFocus]);

  const goMonth = (amount: number) => {
    setFocusedDay(
      shiftFocusedDay(rovingDay ?? startOfMonth(visibleMonth), amount, safeMin, safeMax)
    );
    setMonth(addMonths(visibleMonth, amount));
  };

  const selectDay = (day: Date) => {
    if (mode === 'range') {
      if (!range?.from || range.to) {
        onChange?.({ from: day, to: null });
      } else if (isBefore(day, range.from)) {
        onChange?.({ from: day, to: range.from });
      } else {
        onChange?.({ from: range.from, to: day });
      }
      return;
    }
    onChange?.(day);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!rovingDay) return;
    let next: Date | null = null;
    switch (event.key) {
      case 'ArrowLeft':
        next = addDays(rovingDay, -1);
        break;
      case 'ArrowRight':
        next = addDays(rovingDay, 1);
        break;
      case 'ArrowUp':
        next = addDays(rovingDay, -7);
        break;
      case 'ArrowDown':
        next = addDays(rovingDay, 7);
        break;
      case 'Home':
        next = startOfWeek(rovingDay);
        break;
      case 'End':
        next = endOfWeek(rovingDay);
        break;
      case 'PageUp':
        next = addMonths(rovingDay, event.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        next = addMonths(rovingDay, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(next);
  };

  const canGoPrev = !safeMin || isBefore(safeMin, startOfMonth(visibleMonth));
  const canGoNext = !safeMax || isBefore(endOfMonth(visibleMonth), safeMax);
  const todayKey = dateKey(new Date());

  return (
    <div data-slot="calendar" className={cn('flex flex-col gap-2', className)} {...rest}>
      <div className="flex items-center gap-1">
        <IconButton
          icon="chevronLeft"
          label={labels.previousMonth}
          size="s"
          variant="ghost"
          className={cn(
            'size-8 rounded-xs bg-transparent text-foreground disabled:cursor-default disabled:opacity-35',
            canGoPrev && 'hover:bg-subtle'
          )}
          disabled={!canGoPrev}
          onClick={() => goMonth(-1)}
        />
        <div
          id={titleId}
          aria-live="polite"
          className="flex-1 text-center whitespace-nowrap font-text text-m font-medium text-foreground"
        >
          {`${labels.monthsNominative[visibleMonth.getMonth()]} ${visibleMonth.getFullYear()}`}
        </div>
        <IconButton
          icon="chevronRight"
          label={labels.nextMonth}
          size="s"
          variant="ghost"
          className={cn(
            'size-8 rounded-xs bg-transparent text-foreground disabled:cursor-default disabled:opacity-35',
            canGoNext && 'hover:bg-subtle'
          )}
          disabled={!canGoNext}
          onClick={() => goMonth(1)}
        />
      </div>

      <div className="grid grid-cols-[repeat(7,40px)]" aria-hidden="true">
        {labels.weekdaysShort.map((weekday) => (
          <span
            key={weekday}
            className="flex h-6 items-center justify-center font-text text-xs leading-4 text-faint-foreground"
          >
            {weekday}
          </span>
        ))}
      </div>

      <div
        className="flex flex-col"
        role="grid"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
      >
        {getMonthWeeks(visibleMonth).map((week, weekIndex) => (
          <div key={weekIndex} role="row" className="grid grid-cols-[repeat(7,40px)]">
            {week.map((day, dayIndex) => {
              if (!day) {
                return (
                  <span
                    key={`empty-${weekIndex}-${dayIndex}`}
                    className="h-10"
                    aria-hidden="true"
                  />
                );
              }

              const key = dateKey(day);
              const disabled = isDateDisabled(day, safeMin, safeMax);
              const isFrom = mode === 'range' && !!range?.from && isSameDay(day, range.from);
              const isTo = mode === 'range' && !!range?.to && isSameDay(day, range.to);
              const isSelected =
                mode === 'single' ? !!selectedDay && isSameDay(day, selectedDay) : isFrom || isTo;
              const inRange =
                mode === 'range' && !!range?.from && !!range?.to
                  ? isWithinRange(day, range.from, range.to)
                  : false;
              const suffix =
                isFrom && isTo
                  ? labels.dateRange
                  : isFrom
                    ? labels.dateRangeStart
                    : isTo
                      ? labels.dateRangeEnd
                      : '';

              return (
                <div
                  key={key}
                  role="gridcell"
                  aria-selected={isSelected}
                  className={cn(
                    'relative flex min-w-0',
                    inRange &&
                      "before:absolute before:inset-0 before:bg-secondary before:content-['']",
                    isFrom && 'before:left-1/2 before:rounded-l-xs',
                    isTo && 'before:right-1/2 before:rounded-r-xs'
                  )}
                >
                  <Button
                    ref={(element) => {
                      if (element) dayRefs.current.set(key, element);
                      else dayRefs.current.delete(key);
                    }}
                    type="button"
                    variant="ghost"
                    size="auto"
                    tabIndex={rovingDay && isSameDay(day, rovingDay) ? 0 : -1}
                    aria-disabled={disabled || undefined}
                    aria-label={`${formatDateFull(day, labels)}${suffix}`}
                    className={cn(
                      'gap-0 font-normal whitespace-normal',
                      'relative flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xs bg-transparent text-foreground font-text text-s leading-none transition-colors duration-fast ease-standard focus-visible:focus-outline focus-visible:-outline-offset-2',
                      isSelected && 'bg-primary text-primary-foreground hover:bg-primary',
                      !isSelected && !disabled && 'hover:bg-secondary-hover',
                      disabled && !isSelected && 'hover:bg-transparent',
                      disabled && 'cursor-default text-subtle-foreground',
                      key === todayKey && !isSelected && 'inset-ring-2 inset-ring-primary'
                    )}
                    onClick={() => {
                      if (disabled) return;
                      setFocusedDay(day);
                      selectDay(day);
                    }}
                  >
                    {day.getDate()}
                  </Button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
