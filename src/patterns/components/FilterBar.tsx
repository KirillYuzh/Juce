import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AdjustmentsHorizontalIcon,
  ArrowsUpDownIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

import { Button } from '../../components/ui/button';
import { Chip } from '../../components/ui/chip';
import { Input } from '../../components/ui/input';
import { Stack } from '../../components/ui/stack';
import { Text } from '../../components/ui/text';
import { cn } from '../../lib/cn';
import { useControllableState } from '../../lib/use-controllable-state';
import { useDismiss } from '../../lib/use-dismiss';
import { useDomId } from '../../lib/use-id';
import {
  activeFiltersOf,
  fieldDefaultValue,
  normalizeFilterValues,
  sortDefaultValue,
  type FilterBarField,
  type FilterBarOption,
} from './filter-bar-state';

export type { FilterBarActiveFilter, FilterBarField, FilterBarOption } from './filter-bar-state';
export {
  activeFiltersOf,
  fieldDefaultValue,
  filterBarFromSearchParams,
  filterBarToSearchParams,
  normalizeFilterValues,
  sortDefaultValue,
  useFilterBar,
} from './filter-bar-state';

export interface FilterBarProps {
  fields: FilterBarField[];
  values?: Record<string, string>;
  defaultValues?: Record<string, string>;
  onChange?: (key: string, value: string) => void;
  onReset?: () => void;
  sortOptions?: FilterBarOption[];
  sortValue?: string;
  defaultSortValue?: string;
  onSortChange?: (value: string) => void;
  sortLabel?: string;
  triggerLabel?: string;
  resetLabel?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  className?: string;
}

export function FilterBar({
  fields,
  values,
  defaultValues,
  onChange,
  onReset,
  sortOptions,
  sortValue,
  defaultSortValue,
  onSortChange,
  sortLabel = 'Сортировка',
  triggerLabel = 'Фильтры',
  resetLabel = 'Сбросить',
  searchPlaceholder = 'Найти фильтр',
  emptyLabel = 'Ничего не найдено',
  className,
}: FilterBarProps) {
  const [open, setOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const sortRootRef = useRef<HTMLDivElement>(null);
  const panelId = useDomId();
  const sortPanelId = useDomId();

  const normalizedValuesProp = useMemo(
    () => (values === undefined ? undefined : normalizeFilterValues(fields, values)),
    [fields, values]
  );
  const [currentValues, setCurrentValues] = useControllableState<Record<string, string>>({
    value: normalizedValuesProp,
    defaultValue: normalizeFilterValues(fields, defaultValues),
  });

  const hasSort = Boolean(sortOptions?.length);
  const resolvedSortDefault = sortDefaultValue(sortOptions, defaultSortValue);
  const [innerSort, setInnerSort] = useState(resolvedSortDefault);
  const currentSort = sortValue ?? innerSort;
  const isSortActive = hasSort && currentSort !== resolvedSortDefault;

  useDismiss({ open: sortOpen, onDismiss: () => setSortOpen(false), ref: sortRootRef });

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const commitValues = (next: Record<string, string>) => {
    const normalized = normalizeFilterValues(fields, next);
    for (const field of fields) {
      const previous = currentValues[field.key] ?? fieldDefaultValue(field);
      const value = normalized[field.key] ?? fieldDefaultValue(field);
      if (previous !== value) onChange?.(field.key, value);
    }
    if (normalizedValuesProp === undefined) setCurrentValues(normalized);
  };

  const commitSort = (next: string) => {
    if (sortValue === undefined) setInnerSort(next);
    onSortChange?.(next);
  };

  const active = activeFiltersOf(fields, currentValues);

  const needle = query.trim().toLocaleLowerCase();
  const groups = fields
    .map((field) => ({
      field,
      options: field.options.filter(
        (option) => !needle || option.label.toLocaleLowerCase().includes(needle)
      ),
    }))
    .filter((group) => group.options.length > 0);

  const reset = () => {
    if (onReset) {
      onReset();
      return;
    }
    commitValues({});
    if (hasSort) commitSort(resolvedSortDefault);
  };

  const onQueryChange = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value);

  return (
    <div
      ref={rootRef}
      data-slot="filter-bar"
      className={cn('relative flex items-center justify-end gap-2', className)}
    >
      {active.length > 0 && (
        <Stack direction="row" gap="2" align="center" className="overflow-x-auto">
          {active.map(({ field, value, label }) => (
            <Chip
              key={`${field.key}-${value}`}
              variant="outline"
              size="m"
              onClick={() =>
                commitValues({ ...currentValues, [field.key]: fieldDefaultValue(field) })
              }
            >
              {label}
              <XMarkIcon width={20} height={20} aria-hidden="true" />
            </Chip>
          ))}
        </Stack>
      )}

      <div className="relative inline-flex">
        <Button
          variant="secondary"
          size="m"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            setOpen((value) => !value);
            setSortOpen(false);
          }}
        >
          <AdjustmentsHorizontalIcon width={20} height={20} aria-hidden="true" />
          {triggerLabel}
        </Button>
        {active.length > 0 && (
          <span
            data-slot="filter-bar-indicator"
            data-indicator="filters"
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 size-2.5 rounded-circle bg-accent"
          />
        )}

        {open && (
          <Stack
            gap="3"
            id={panelId}
            role="dialog"
            aria-label={triggerLabel}
            className="absolute end-0 top-full z-20 mt-2 w-90 max-w-[90vw] rounded-popover border border-border bg-surface p-2 text-foreground shadow-popover"
          >
            <Input
              size="s"
              value={query}
              placeholder={searchPlaceholder}
              onChange={onQueryChange}
            />

            <Stack gap="4" className="max-h-[60vh] overflow-auto">
              {groups.length === 0 && (
                <Text size="s" tone="tertiary">
                  {emptyLabel}
                </Text>
              )}

              {groups.map(({ field, options }) => (
                <Stack key={field.key} gap="2">
                  <Text size="xs" tone="tertiary">
                    {field.label}
                  </Text>
                  <Stack direction="row" gap="2" wrap>
                    {options.map((option) => (
                      <Chip
                        key={option.value}
                        variant="outline"
                        size="s"
                        active={
                          (currentValues[field.key] ?? fieldDefaultValue(field)) === option.value
                        }
                        onClick={() =>
                          commitValues({ ...currentValues, [field.key]: option.value })
                        }
                      >
                        {option.label}
                      </Chip>
                    ))}
                  </Stack>
                </Stack>
              ))}
            </Stack>

            <Stack direction="row" justify="end" className="border-t border-border pt-2">
              <Button variant="ghost" size="s" onClick={reset}>
                {resetLabel}
              </Button>
            </Stack>
          </Stack>
        )}
      </div>

      {hasSort && (
        <div ref={sortRootRef} className="relative inline-flex">
          <Button
            variant="secondary"
            size="m"
            data-slot="filter-bar-sort-trigger"
            aria-label={sortLabel}
            aria-haspopup="menu"
            aria-expanded={sortOpen}
            aria-controls={sortPanelId}
            onClick={() => {
              setSortOpen((value) => !value);
              setOpen(false);
            }}
          >
            <ArrowsUpDownIcon width={20} height={20} aria-hidden="true" />
          </Button>
          {isSortActive && (
            <span
              data-slot="filter-bar-indicator"
              data-indicator="sort"
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -right-1 size-2.5 rounded-circle bg-accent"
            />
          )}

          {sortOpen && (
            <div
              id={sortPanelId}
              role="menu"
              aria-label={sortLabel}
              className="absolute end-0 top-full z-20 mt-2 min-w-44 rounded-popover border border-border bg-surface p-1 text-foreground shadow-popover"
            >
              {(sortOptions ?? []).map((option) => {
                const selected = option.value === currentSort;
                return (
                  <Button
                    key={option.value}
                    variant="ghost"
                    size="auto"
                    role="menuitemradio"
                    aria-checked={selected}
                    onClick={() => {
                      commitSort(option.value);
                      setSortOpen(false);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-3 rounded-control px-2.5 py-2 text-left font-text text-s leading-5 font-normal transition-colors duration-fast focus-visible:focus-outline',
                      selected
                        ? 'bg-option-selected text-foreground hover:bg-option-selected'
                        : 'text-muted-foreground hover:bg-option-hover hover:text-foreground'
                    )}
                  >
                    <span>{option.label}</span>
                    {selected && <CheckIcon width={16} height={16} aria-hidden="true" />}
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
