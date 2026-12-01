import { useEffect, useRef, useState } from 'react';
import styles from './Calendar.module.css';
import { Icon } from '../Icon';
import { Text } from '../Typography';
import {
  MONTHS_NOMINATIVE,
  WEEKDAYS_SHORT,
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
import { cx } from '../../../lib/cx';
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

export interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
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

  const rovingDay: Date | null = isSameMonth(focusedDay, visibleMonth)
    ? focusedDay
    : firstEnabledDay(visibleMonth, min, max);

  useEffect(() => {
    if (rovingDay && !isSameMonth(focusedDay, visibleMonth)) setFocusedDay(rovingDay);
  }, [focusedDay, rovingDay, visibleMonth]);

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

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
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
    <div className={cx(styles.calendar, className)} {...rest}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.navButton}
          aria-label={labels.previousMonth}
          disabled={!canGoPrev}
          onClick={() => goMonth(-1)}
        >
          <Icon name="chevronLeft" size={20} />
        </button>
        <Text
          as="div"
          size="m"
          weight="medium"
          id={titleId}
          className={styles.title}
          aria-live="polite"
        >
          {`${MONTHS_NOMINATIVE[visibleMonth.getMonth()]} ${visibleMonth.getFullYear()}`}
        </Text>
        <button
          type="button"
          className={styles.navButton}
          aria-label={labels.nextMonth}
          disabled={!canGoNext}
          onClick={() => goMonth(1)}
        >
          <Icon name="chevronRight" size={20} />
        </button>
      </div>

      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAYS_SHORT.map((weekday) => (
          <span key={weekday} className={styles.weekday}>
            {weekday}
          </span>
        ))}
      </div>

      <div className={styles.grid} role="grid" aria-labelledby={titleId} onKeyDown={handleKeyDown}>
        {getMonthWeeks(visibleMonth).map((week, weekIndex) => (
          <div key={weekIndex} role="row" className={styles.row}>
            {week.map((day, dayIndex) => {
              if (!day) {
                return (
                  <span
                    key={`empty-${weekIndex}-${dayIndex}`}
                    className={styles.empty}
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
                  className={cx(
                    styles.cell,
                    inRange && styles.cellInRange,
                    isFrom && styles.cellStart,
                    isTo && styles.cellEnd
                  )}
                >
                  <button
                    ref={(element) => {
                      if (element) dayRefs.current.set(key, element);
                      else dayRefs.current.delete(key);
                    }}
                    type="button"
                    tabIndex={rovingDay && isSameDay(day, rovingDay) ? 0 : -1}
                    aria-disabled={disabled || undefined}
                    aria-label={`${formatDateFull(day)}${suffix}`}
                    className={cx(
                      styles.day,
                      isSelected && styles.selected,
                      dateKey(day) === todayKey && styles.today
                    )}
                    onClick={() => {
                      if (disabled) return;
                      setFocusedDay(day);
                      selectDay(day);
                    }}
                  >
                    {day.getDate()}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
