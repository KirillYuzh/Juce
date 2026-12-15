import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FilterBar } from './FilterBar';
import type { FilterBarField, FilterBarOption } from './filter-bar-state';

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

const sortOptions: FilterBarOption[] = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'popular', label: 'Популярные' },
];

describe('FilterBar', () => {
  it('показывает индикатор у фильтров, когда выбран не-дефолтный фильтр', () => {
    const onChange = vi.fn();
    const { container } = render(
      <FilterBar fields={fields} defaultValues={{ status: 'verified' }} onChange={onChange} />
    );

    expect(container.querySelector('[data-indicator="filters"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Подтверждено' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Подтверждено' }));
    expect(onChange).toHaveBeenCalledWith('status', 'all');
  });

  it('даёт выбрать фильтр в панели и снимает индикатор после возврата к дефолту', () => {
    const { container } = render(<FilterBar fields={fields} />);

    expect(container.querySelector('[data-indicator="filters"]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Фильтры' }));
    const dialog = screen.getByRole('dialog', { name: 'Фильтры' });
    fireEvent.click(screen.getByRole('button', { name: 'Доклад' }));

    expect(dialog).toBeTruthy();
    expect(container.querySelector('[data-indicator="filters"]')).not.toBeNull();
    expect(screen.getAllByRole('button', { name: 'Доклад' })).toHaveLength(2);

    fireEvent.click(screen.getAllByRole('button', { name: 'Все' })[0]!);
    expect(container.querySelector('[data-indicator="filters"]')).toBeNull();
  });

  it('добавляет опциональную кнопку сортировки с меню и индикатором не-дефолтной сортировки', () => {
    const onSortChange = vi.fn();
    const { container } = render(
      <FilterBar
        fields={fields}
        sortOptions={sortOptions}
        defaultSortValue="newest"
        onSortChange={onSortChange}
      />
    );

    const trigger = screen.getByRole('button', { name: 'Сортировка' });
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(container.querySelector('[data-indicator="sort"]')).toBeNull();

    fireEvent.click(trigger);
    expect(screen.getByRole('menu', { name: 'Сортировка' })).toBeTruthy();
    expect(
      screen.getByRole('menuitemradio', { name: 'Сначала новые' }).getAttribute('aria-checked')
    ).toBe('true');

    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Популярные' }));
    expect(onSortChange).toHaveBeenCalledWith('popular');
    expect(container.querySelector('[data-indicator="sort"]')).not.toBeNull();
  });

  it('не показывает кнопку сортировки без sortOptions', () => {
    render(<FilterBar fields={fields} />);

    expect(screen.queryByRole('button', { name: 'Сортировка' })).toBeNull();
  });
});
