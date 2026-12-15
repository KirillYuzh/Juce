import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
  Table,
  type TableColumn,
  type TableFilters,
  type TableNodeColumn,
  type TableSort,
  type TableValueColumn,
} from './table';

interface User {
  id: number;
  name: string;
  score: number | null;
  status: string;
}

const rows: User[] = [
  { id: 1, name: 'Ада', score: 30, status: 'Активен' },
  { id: 2, name: 'Грейс', score: null, status: 'Отпуск' },
  { id: 3, name: 'Алан', score: 10, status: 'Активен' },
];

const rowKey = (row: User) => row.id;

const dataRows = () => Array.from(document.querySelectorAll<HTMLTableRowElement>('tbody tr'));

function makeColumns(): TableColumn<User>[] {
  return [
    {
      kind: 'value',
      id: 'name',
      header: 'Имя',
      filterable: true,
      value: (row) => row.name,
      cell: (row) => <strong>{row.name}</strong>,
    },
    {
      kind: 'value',
      id: 'score',
      header: 'Баллы',
      filterable: true,
      value: (row) => row.score,
    },
    {
      kind: 'node',
      id: 'status',
      header: 'Статус',
      cell: (row) => <span>{row.status}</span>,
    },
  ];
}

function SortableTable() {
  const [sort, setSort] = useState<TableSort | null>(null);
  return (
    <Table columns={makeColumns()} rows={rows} rowKey={rowKey} sort={sort} onSortChange={setSort} />
  );
}

function FilterableTable() {
  const [filters, setFilters] = useState<TableFilters>({});
  return (
    <Table
      columns={makeColumns()}
      rows={rows}
      rowKey={rowKey}
      filters={filters}
      onFiltersChange={setFilters}
    />
  );
}

function SelectableTable() {
  const [selected, setSelected] = useState<Set<string | number>>(new Set());
  return (
    <Table
      columns={makeColumns()}
      rows={rows}
      rowKey={rowKey}
      rowLabel={(row) => row.name}
      selectable
      selectedKeys={selected}
      onSelectionChange={setSelected}
    />
  );
}

function ClickableTable({ onRowClick }: { onRowClick: (row: User) => void }) {
  return (
    <Table
      columns={makeColumns()}
      rows={rows}
      rowKey={rowKey}
      rowLabel={(row) => row.name}
      onRowClick={onRowClick}
    />
  );
}

describe('Table', () => {
  it('renders caption, column scopes, rows and both cell kinds', () => {
    render(<Table caption="Команда" columns={makeColumns()} rows={rows} rowKey={rowKey} />);

    expect(screen.getByText('Команда')).toBeTruthy();
    const headers = screen.getAllByRole('columnheader');
    expect(headers).toHaveLength(3);
    expect(headers.every((header) => header.getAttribute('scope') === 'col')).toBe(true);
    expect(screen.getByText('Ада').tagName).toBe('STRONG');
    expect(screen.getByText('30')).toBeTruthy();
    expect(screen.getByText('Отпуск')).toBeTruthy();
  });

  it('cycles sorting asc, desc, null and reports aria-sort', () => {
    render(<SortableTable />);
    const nameHeader = () => screen.getByRole('columnheader', { name: 'Имя' });

    expect(nameHeader().getAttribute('aria-sort')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Имя' }));
    expect(nameHeader().getAttribute('aria-sort')).toBe('ascending');

    fireEvent.click(screen.getByRole('button', { name: 'Имя' }));
    expect(nameHeader().getAttribute('aria-sort')).toBe('descending');

    fireEvent.click(screen.getByRole('button', { name: 'Имя' }));
    expect(nameHeader().getAttribute('aria-sort')).toBeNull();
  });

  it('calls onSortChange only when a handler is provided', () => {
    const onSortChange = vi.fn();
    const { unmount } = render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        sort={null}
        onSortChange={onSortChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Баллы' }));
    expect(onSortChange).toHaveBeenCalledWith({ columnId: 'score', direction: 'asc' });
    unmount();

    render(<Table columns={makeColumns()} rows={rows} rowKey={rowKey} />);
    expect(screen.queryByRole('button', { name: 'Баллы' })).toBeNull();
  });

  it('filters value columns and gives node columns no filter input', () => {
    render(<FilterableTable />);

    expect(screen.getByLabelText('Фильтр: Имя')).toBeTruthy();
    expect(screen.getByLabelText('Фильтр: Баллы')).toBeTruthy();
    expect(screen.queryByLabelText('Фильтр: status')).toBeNull();

    fireEvent.change(screen.getByLabelText('Фильтр: Имя'), { target: { value: 'ал' } });

    expect(screen.getByText('Алан')).toBeTruthy();
    expect(screen.queryByText('Ада')).toBeNull();
    expect(screen.queryByText('Грейс')).toBeNull();
  });

  it('names a filter input by the visible header, falling back to the column id', () => {
    render(
      <Table
        columns={[
          {
            kind: 'value',
            id: 'name',
            header: 'Имя',
            filterable: true,
            value: (row: User) => row.name,
          },
          {
            kind: 'value',
            id: 'score',
            header: <span>Баллы</span>,
            filterable: true,
            value: (row: User) => row.score,
          },
        ]}
        rows={rows}
        rowKey={rowKey}
        filters={{}}
        onFiltersChange={() => {}}
        selectable
        selectedKeys={new Set()}
        onSelectionChange={() => {}}
      />
    );

    expect(screen.getByLabelText('Фильтр: Имя')).toBeTruthy();
    expect(screen.getByLabelText('Фильтр: score')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Выбрать все' })).toBeTruthy();
  });

  it('selects a row and all rows through onSelectionChange', () => {
    const onSelectionChange = vi.fn();
    render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        rowLabel={(row) => row.name}
        selectable
        selectedKeys={new Set()}
        onSelectionChange={onSelectionChange}
      />
    );

    const [selectAll, firstRow] = screen.getAllByRole('checkbox');
    fireEvent.click(firstRow);
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set([1]));

    fireEvent.click(selectAll);
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set([1, 2, 3]));
  });

  it('marks every row and the header checkbox when all are selected', () => {
    render(<SelectableTable />);
    const [selectAll] = screen.getAllByRole('checkbox');

    fireEvent.click(selectAll);

    const checkboxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
    expect(checkboxes.every((checkbox) => checkbox.checked)).toBe(true);

    fireEvent.click(selectAll);
    expect(
      (screen.getAllByRole('checkbox') as HTMLInputElement[]).every((box) => !box.checked)
    ).toBe(true);
  });

  it('renders the empty state with a matching colSpan', () => {
    render(<Table columns={makeColumns()} rows={[]} rowKey={rowKey} />);
    const empty = screen.getByText('Нет данных');
    expect(empty.tagName).toBe('TD');
    expect(empty.getAttribute('colspan')).toBe('3');
  });

  it('counts the selection column in the empty colSpan', () => {
    render(
      <Table
        columns={makeColumns()}
        rows={[]}
        rowKey={rowKey}
        selectable
        selectedKeys={new Set()}
        onSelectionChange={() => {}}
      />
    );
    expect(screen.getByText('Нет данных').getAttribute('colspan')).toBe('4');
  });

  it('activates a row on click and Enter but not through its checkbox', () => {
    const onRowClick = vi.fn();
    render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        rowLabel={(row) => row.name}
        selectable
        selectedKeys={new Set()}
        onSelectionChange={() => {}}
        onRowClick={onRowClick}
      />
    );

    const row = dataRows()[1];
    if (!row) throw new Error('нет второй строки');
    fireEvent.click(screen.getByText('Отпуск'));
    expect(onRowClick).toHaveBeenCalledWith(rows[1]);

    fireEvent.keyDown(row, { key: 'Enter' });
    expect(onRowClick).toHaveBeenCalledTimes(2);

    const [, firstRowCheckbox] = screen.getAllByRole('checkbox');
    fireEvent.click(firstRowCheckbox);
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it('делает таблицу grid только при выборе или клике по строке', () => {
    const { rerender } = render(<Table columns={makeColumns()} rows={rows} rowKey={rowKey} />);

    expect(screen.queryByRole('grid')).toBeNull();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(dataRows().every((row) => row.getAttribute('tabindex') === null)).toBe(true);
    expect(dataRows().every((row) => row.getAttribute('aria-selected') === null)).toBe(true);

    rerender(<ClickableTable onRowClick={() => {}} />);

    expect(screen.getByRole('grid')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    expect(dataRows().every((row) => row.getAttribute('role') === 'row')).toBe(true);
  });

  it('держит roving tabIndex: 0 у активной строки и -1 у остальных', () => {
    render(<ClickableTable onRowClick={() => {}} />);

    expect(dataRows().map((row) => row.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
  });

  it('перемещает фокус стрелками и выполняет строку по Enter', () => {
    const onRowClick = vi.fn();
    render(<ClickableTable onRowClick={onRowClick} />);
    const [first, second, third] = dataRows();

    first.focus();
    expect(first.getAttribute('tabindex')).toBe('0');

    fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(second);
    expect(second.getAttribute('tabindex')).toBe('0');
    expect(first.getAttribute('tabindex')).toBe('-1');

    fireEvent.keyDown(second, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(third);

    fireEvent.keyDown(third, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(third);

    fireEvent.keyDown(third, { key: 'Home' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(first, { key: 'Enter' });
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);

    fireEvent.keyDown(first, { key: ' ' });
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it('держит roving-фокус по видимой позиции после сортировки', () => {
    render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        sort={{ columnId: 'name', direction: 'desc' }}
        onRowClick={() => {}}
      />
    );

    const visibleRows = dataRows();
    expect(visibleRows[0]?.textContent).toContain('Грейс');
    expect(visibleRows.map((row) => row.tabIndex)).toEqual([0, -1, -1]);

    fireEvent.keyDown(visibleRows[0] as HTMLElement, { key: 'ArrowDown' });

    expect(document.activeElement).toBe(visibleRows[1]);
    expect(visibleRows.map((row) => row.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('оставляет tab-стоп на первой видимой строке после фильтрации', () => {
    const { rerender } = render(
      <Table columns={makeColumns()} rows={rows} rowKey={rowKey} onRowClick={() => {}} />
    );

    rerender(
      <Table columns={makeColumns()} rows={rows.slice(1)} rowKey={rowKey} onRowClick={() => {}} />
    );

    const visibleRows = dataRows();
    expect(visibleRows).toHaveLength(2);
    expect(visibleRows.map((row) => row.tabIndex)).toEqual([0, -1]);
  });

  it('выбирает строку по Space, когда включён выбор, и не выполняет onRowClick', () => {
    const onRowClick = vi.fn();
    const onSelectionChange = vi.fn();
    render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        rowLabel={(row) => row.name}
        selectable
        selectedKeys={new Set()}
        onSelectionChange={onSelectionChange}
        onRowClick={onRowClick}
      />
    );

    const [first] = dataRows();
    first.focus();
    fireEvent.keyDown(first, { key: ' ' });

    expect(onSelectionChange).toHaveBeenCalledWith(new Set([1]));
    expect(onRowClick).not.toHaveBeenCalled();

    fireEvent.keyDown(first, { key: 'Enter' });
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it('отражает selectedKeys в aria-selected только при включённом выборе', () => {
    const { rerender } = render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        selectable
        selectedKeys={new Set([2])}
        onSelectionChange={() => {}}
      />
    );

    expect(dataRows().map((row) => row.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ]);

    rerender(<Table columns={makeColumns()} rows={rows} rowKey={rowKey} />);
    expect(dataRows().every((row) => row.getAttribute('aria-selected') === null)).toBe(true);
  });

  it('делает «выбрать все» indeterminate при частичном выборе', () => {
    const { rerender } = render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        selectable
        selectedKeys={new Set([1])}
        onSelectionChange={() => {}}
      />
    );

    const selectAll = () => screen.getAllByRole('checkbox')[0] as HTMLInputElement;

    expect(selectAll().indeterminate).toBe(true);
    expect(selectAll().checked).toBe(false);

    rerender(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        selectable
        selectedKeys={new Set([1, 2, 3])}
        onSelectionChange={() => {}}
      />
    );

    expect(selectAll().indeterminate).toBe(false);
    expect(selectAll().checked).toBe(true);
  });

  it('sorts a column of mixed numbers and numeric strings as numbers', () => {
    interface Metric {
      id: number;
      label: string;
      amount: number | string;
    }

    const metricRows: Metric[] = [
      { id: 1, label: 'Десять', amount: 10 },
      { id: 2, label: 'Девять', amount: '9' },
      { id: 3, label: 'Два', amount: 2 },
    ];
    const metricColumns: TableColumn<Metric>[] = [
      { kind: 'value', id: 'label', header: 'Метка', value: (row) => row.label },
      { kind: 'value', id: 'amount', header: 'Значение', value: (row) => row.amount },
    ];

    render(
      <Table
        columns={metricColumns}
        rows={metricRows}
        rowKey={(row) => row.id}
        sort={{ columnId: 'amount', direction: 'asc' }}
      />
    );

    expect(dataRows().map((row) => row.textContent)).toEqual(['Два2', 'Девять9', 'Десять10']);
  });

  it('keeps an all-string column lexicographic', () => {
    interface Code {
      id: number;
      code: string;
    }

    const codeRows: Code[] = [
      { id: 1, code: '9' },
      { id: 2, code: '10' },
      { id: 3, code: '2' },
    ];
    const codeColumns: TableColumn<Code>[] = [
      { kind: 'value', id: 'code', header: 'Код', value: (row) => row.code },
    ];

    render(
      <Table
        columns={codeColumns}
        rows={codeRows}
        rowKey={(row) => row.id}
        sort={{ columnId: 'code', direction: 'asc' }}
      />
    );

    expect(dataRows().map((row) => row.textContent)).toEqual(['10', '2', '9']);
  });

  it('keeps null values last in both directions', () => {
    const names = () => dataRows().map((row) => row.textContent ?? '');

    const { rerender } = render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        sort={{ columnId: 'score', direction: 'asc' }}
      />
    );
    expect(names()[0]).toContain('Алан');
    expect(names()[2]).toContain('Грейс');

    rerender(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        sort={{ columnId: 'score', direction: 'desc' }}
      />
    );
    expect(names()[0]).toContain('Ада');
    expect(names()[2]).toContain('Грейс');
  });

  it('types node columns without value accessors', () => {
    expectTypeOf<TableNodeColumn<User>['value']>().toEqualTypeOf<undefined>();
    expectTypeOf<TableColumn<User>>().toEqualTypeOf<
      TableValueColumn<User> | TableNodeColumn<User>
    >();
  });

  it('фильтрует без контролируемого filters', () => {
    render(
      <Table columns={makeColumns()} rows={rows} rowKey={rowKey} onFiltersChange={() => {}} />
    );

    fireEvent.change(screen.getByLabelText('Фильтр: Имя'), { target: { value: 'ал' } });

    expect(screen.getByText('Алан')).toBeTruthy();
    expect(screen.queryByText('Ада')).toBeNull();
    expect(screen.queryByText('Грейс')).toBeNull();
  });

  it('показывает строку фильтров без onFiltersChange и фильтрует неконтролируемо', () => {
    render(<Table columns={makeColumns()} rows={rows} rowKey={rowKey} />);

    fireEvent.change(screen.getByLabelText('Фильтр: Имя'), { target: { value: 'ал' } });

    expect(screen.getByText('Алан')).toBeTruthy();
    expect(screen.queryByText('Ада')).toBeNull();
    expect(screen.queryByText('Грейс')).toBeNull();
  });

  it('переключает выбор без onSelectionChange', () => {
    render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        rowLabel={(row) => row.name}
        selectable
      />
    );

    const [, firstRow] = screen.getAllByRole('checkbox') as HTMLInputElement[];
    if (!firstRow) throw new Error('нет чекбокса строки');

    fireEvent.click(firstRow);
    expect(firstRow.checked).toBe(true);

    fireEvent.click(firstRow);
    expect(firstRow.checked).toBe(false);
  });

  it('переключает чекбокс без контролируемого selectedKeys', () => {
    const onSelectionChange = vi.fn();
    render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        rowLabel={(row) => row.name}
        selectable
        onSelectionChange={onSelectionChange}
      />
    );

    const [, firstRow] = screen.getAllByRole('checkbox') as HTMLInputElement[];
    if (!firstRow) throw new Error('нет чекбокса строки');

    fireEvent.click(firstRow);
    expect(firstRow.checked).toBe(true);
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set([1]));

    fireEvent.click(firstRow);
    expect(firstRow.checked).toBe(false);
  });

  it('красит активную сортировку ссылочной ролью', () => {
    render(
      <Table
        columns={makeColumns()}
        rows={rows}
        rowKey={rowKey}
        sort={{ columnId: 'name', direction: 'asc' }}
        onSortChange={() => {}}
      />
    );
    const active = document.querySelector('[data-slot="table-sort-icon"][data-active]');
    const inactive = document.querySelector('[data-slot="table-sort-icon"]:not([data-active])');
    if (!active || !inactive) throw new Error('нет иконок сортировки');

    expect(active.className).toContain('data-[active]:text-link');
    expect(active.className).toContain('text-faint-foreground');
    expect(inactive.className).toContain('data-[active]:text-link');
  });
});
