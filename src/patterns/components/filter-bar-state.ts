import { useCallback, useMemo } from 'react';
import { useControllableState } from '../../lib/use-controllable-state';

export const FILTER_BAR_DEFAULT = 'all';
export const FILTER_BAR_SORT_PARAM = 'sort';

export interface FilterBarOption {
  value: string;
  label: string;
}

export interface FilterBarField {
  key: string;
  label: string;
  options: FilterBarOption[];
  defaultValue?: string;
}

export interface FilterBarActiveFilter {
  field: FilterBarField;
  key: string;
  value: string;
  label: string;
}

export const fieldDefaultValue = (field: FilterBarField): string =>
  field.defaultValue ?? FILTER_BAR_DEFAULT;

export function normalizeFilterValues(
  fields: FilterBarField[],
  values?: Record<string, string>
): Record<string, string> {
  const normalized: Record<string, string> = {};
  if (!values) return normalized;

  for (const field of fields) {
    const value = values[field.key];
    if (value === undefined || value === '' || value === fieldDefaultValue(field)) continue;
    normalized[field.key] = value;
  }

  return normalized;
}

export function activeFiltersOf(
  fields: FilterBarField[],
  values?: Record<string, string>
): FilterBarActiveFilter[] {
  return fields.flatMap((field) => {
    const value = values?.[field.key];
    if (value === undefined || value === '' || value === fieldDefaultValue(field)) return [];
    const label = field.options.find((option) => option.value === value)?.label ?? value;
    return [{ field, key: field.key, value, label }];
  });
}

export const sortDefaultValue = (
  options: FilterBarOption[] | undefined,
  defaultValue?: string
): string => defaultValue ?? options?.[0]?.value ?? '';

export interface UseFilterBarOptions {
  fields: FilterBarField[];
  values?: Record<string, string>;
  defaultValues?: Record<string, string>;
  onValuesChange?: (values: Record<string, string>) => void;
  sortOptions?: FilterBarOption[];
  sort?: string;
  defaultSort?: string;
  onSortChange?: (sort: string) => void;
}

export interface UseFilterBarResult {
  values: Record<string, string>;
  sort: string;
  defaultValues: Record<string, string>;
  sortDefault: string;
  activeFilters: FilterBarActiveFilter[];
  hasActiveFilters: boolean;
  isSortActive: boolean;
  isDirty: boolean;
  setFilter: (key: string, value: string) => void;
  setFilters: (values: Record<string, string>) => void;
  clearFilter: (key: string) => void;
  setSort: (value: string) => void;
  reset: () => void;
  toSearchParams: (
    base?: URLSearchParams | string,
    options?: { sortParam?: string }
  ) => URLSearchParams;
}

/** Headless-состояние фильтров и сортировки: подходит для URL-синхронизации и ссылок. */
export function useFilterBar({
  fields,
  values,
  defaultValues,
  onValuesChange,
  sortOptions,
  sort,
  defaultSort,
  onSortChange,
}: UseFilterBarOptions): UseFilterBarResult {
  const normalizedValueProp = useMemo(
    () => (values === undefined ? undefined : normalizeFilterValues(fields, values)),
    [fields, values]
  );
  const normalizedDefaultValues = useMemo(
    () => normalizeFilterValues(fields, defaultValues),
    [fields, defaultValues]
  );
  const [currentValues, setCurrentValues] = useControllableState<Record<string, string>>({
    value: normalizedValueProp,
    defaultValue: normalizedDefaultValues,
    onChange: onValuesChange,
  });

  const resolvedSortDefault = sortDefaultValue(sortOptions, defaultSort);
  const [currentSort, setCurrentSort] = useControllableState<string>({
    value: sort,
    defaultValue: resolvedSortDefault,
    onChange: onSortChange,
  });

  const defaults = useMemo(
    () => Object.fromEntries(fields.map((field) => [field.key, fieldDefaultValue(field)])),
    [fields]
  );
  const activeFilters = useMemo(
    () => activeFiltersOf(fields, currentValues),
    [fields, currentValues]
  );
  const isSortActive = Boolean(sortOptions?.length) && currentSort !== resolvedSortDefault;
  const isDirty = activeFilters.length > 0 || isSortActive;

  const setFilter = useCallback(
    (key: string, value: string) => {
      setCurrentValues((prev) => normalizeFilterValues(fields, { ...prev, [key]: value }));
    },
    [fields, setCurrentValues]
  );

  const setFilters = useCallback(
    (next: Record<string, string>) => {
      setCurrentValues(normalizeFilterValues(fields, next));
    },
    [fields, setCurrentValues]
  );

  const clearFilter = useCallback(
    (key: string) => {
      setCurrentValues((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [setCurrentValues]
  );

  const reset = useCallback(() => {
    setCurrentValues({});
    setCurrentSort(resolvedSortDefault);
  }, [resolvedSortDefault, setCurrentSort, setCurrentValues]);

  const toSearchParams = useCallback(
    (base?: URLSearchParams | string, options?: { sortParam?: string }) =>
      filterBarToSearchParams(
        {
          fields,
          values: currentValues,
          sortOptions,
          sort: currentSort,
          defaultSort,
          sortParam: options?.sortParam,
        },
        base
      ),
    [currentSort, currentValues, defaultSort, fields, sortOptions]
  );

  return {
    values: currentValues,
    sort: currentSort,
    defaultValues: defaults,
    sortDefault: resolvedSortDefault,
    activeFilters,
    hasActiveFilters: activeFilters.length > 0,
    isSortActive,
    isDirty,
    setFilter,
    setFilters,
    clearFilter,
    setSort: setCurrentSort,
    reset,
    toSearchParams,
  };
}

export interface FilterBarToSearchParamsOptions {
  fields: FilterBarField[];
  values?: Record<string, string>;
  sortOptions?: FilterBarOption[];
  sort?: string;
  defaultSort?: string;
  sortParam?: string;
}

function toParams(searchParams?: URLSearchParams | string): URLSearchParams {
  if (searchParams === undefined) return new URLSearchParams();
  if (typeof searchParams === 'string') {
    return new URLSearchParams(searchParams.replace(/^\?/, ''));
  }
  return new URLSearchParams(searchParams);
}

/** Собирает query-параметры только из не-дефолтных фильтров и сортировки; прочие параметры base сохраняются. */
export function filterBarToSearchParams(
  {
    fields,
    values,
    sortOptions,
    sort,
    defaultSort,
    sortParam = FILTER_BAR_SORT_PARAM,
  }: FilterBarToSearchParamsOptions,
  base?: URLSearchParams | string
): URLSearchParams {
  const params = toParams(base);
  const normalized = normalizeFilterValues(fields, values);

  for (const field of fields) params.delete(field.key);
  params.delete(sortParam);
  for (const [key, value] of Object.entries(normalized)) params.set(key, value);

  if (sortOptions?.length) {
    const defaultSortValue = sortDefaultValue(sortOptions, defaultSort);
    const currentSort = sort ?? defaultSortValue;
    if (currentSort && currentSort !== defaultSortValue) params.set(sortParam, currentSort);
  }

  return params;
}

export interface FilterBarFromSearchParamsOptions {
  fields: FilterBarField[];
  sortOptions?: FilterBarOption[];
  defaultSort?: string;
  sortParam?: string;
}

export interface FilterBarStateSnapshot {
  values: Record<string, string>;
  sort: string;
}

/** Читает фильтры и сортировку из query-параметров для ссылок и URL-синхронизации. */
export function filterBarFromSearchParams(
  searchParams: URLSearchParams | string,
  {
    fields,
    sortOptions,
    defaultSort,
    sortParam = FILTER_BAR_SORT_PARAM,
  }: FilterBarFromSearchParamsOptions
): FilterBarStateSnapshot {
  const params = toParams(searchParams);
  const raw: Record<string, string> = {};

  for (const field of fields) {
    const value = params.get(field.key);
    if (value !== null) raw[field.key] = value;
  }

  const defaultSortValue = sortDefaultValue(sortOptions, defaultSort);
  const rawSort = params.get(sortParam);
  const sort =
    rawSort !== null && (!sortOptions || sortOptions.some((option) => option.value === rawSort))
      ? rawSort
      : defaultSortValue;

  return { values: normalizeFilterValues(fields, raw), sort };
}
