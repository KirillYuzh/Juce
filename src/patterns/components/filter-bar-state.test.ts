import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import {
  activeFiltersOf,
  filterBarFromSearchParams,
  filterBarToSearchParams,
  normalizeFilterValues,
  useFilterBar,
  type FilterBarField,
} from './filter-bar-state';

const fields: FilterBarField[] = [
  {
    key: 'type',
    label: 'Тип',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'article', label: 'Статья' },
      { value: 'report', label: 'Доклад' },
    ],
  },
  {
    key: 'status',
    label: 'Проверка',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'verified', label: 'Подтверждено' },
    ],
  },
];

const sortOptions = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'popular', label: 'Популярные' },
];

describe('filter-bar-state', () => {
  it('нормализует значения и считает активные фильтры', () => {
    const values = { type: 'report', status: 'all', missing: 'x' };

    expect(normalizeFilterValues(fields, values)).toEqual({ type: 'report' });
    expect(activeFiltersOf(fields, values)).toEqual([
      expect.objectContaining({ key: 'type', value: 'report', label: 'Доклад' }),
    ]);
  });

  it('сериализует и читает query-параметры, сохраняя прочие поля', () => {
    const params = filterBarToSearchParams(
      {
        fields,
        values: { type: 'report', status: 'all' },
        sortOptions,
        sort: 'popular',
        defaultSort: 'newest',
      },
      'page=3&type=article'
    );

    expect(params.get('page')).toBe('3');
    expect(params.get('type')).toBe('report');
    expect(params.get('status')).toBeNull();
    expect(params.get('sort')).toBe('popular');

    expect(filterBarFromSearchParams(params, { fields, sortOptions, defaultSort: 'newest' })).toEqual(
      { values: { type: 'report' }, sort: 'popular' }
    );
  });

  it('не пишет sort, если он равен дефолтному, и игнорирует неизвестный sort в URL', () => {
    const params = filterBarToSearchParams({
      fields,
      values: {},
      sortOptions,
      sort: 'newest',
      defaultSort: 'newest',
    });

    expect(params.has('sort')).toBe(false);
    expect(
      filterBarFromSearchParams('status=verified&sort=unknown', {
        fields,
        sortOptions,
        defaultSort: 'newest',
      })
    ).toEqual({ values: { status: 'verified' }, sort: 'newest' });
  });

  it('хук управляет фильтрами, сортировкой, сбросом и URL-параметрами', () => {
    const changes: string[] = [];
    const { result } = renderHook(() =>
      useFilterBar({
        fields,
        sortOptions,
        defaultSort: 'newest',
        onValuesChange: (values) => changes.push(JSON.stringify(values)),
      })
    );

    expect(result.current.values).toEqual({});
    expect(result.current.sort).toBe('newest');
    expect(result.current.isDirty).toBe(false);

    act(() => result.current.setFilter('status', 'verified'));
    expect(result.current.values).toEqual({ status: 'verified' });
    expect(result.current.isSortActive).toBe(false);
    expect(result.current.isDirty).toBe(true);
    expect(result.current.activeFilters[0]?.label).toBe('Подтверждено');

    act(() => result.current.setSort('popular'));
    expect(result.current.sort).toBe('popular');
    expect(result.current.isSortActive).toBe(true);

    expect(result.current.toSearchParams('page=2').toString()).toBe(
      'page=2&status=verified&sort=popular'
    );

    act(() => result.current.reset());
    expect(result.current.values).toEqual({});
    expect(result.current.sort).toBe('newest');
    expect(result.current.isDirty).toBe(false);
    expect(changes.at(-1)).toBe('{}');
  });
});
