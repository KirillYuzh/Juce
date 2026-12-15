import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './icon';
import { Button } from './button';
import { Checkbox } from './checkbox';
import { Input } from './input';
import { useLabels } from '../../lib/labels';
import { useControllableState } from '../../lib/use-controllable-state';

export type TableAlign = 'start' | 'center' | 'end';
export type TableDensity = 's' | 'm' | 'l';
export type TableSortDirection = 'asc' | 'desc';
export type TableFilters = Record<string, string>;
export type TableValue = string | number | boolean | Date | null | undefined;

const EMPTY_SELECTION: ReadonlySet<string | number> = new Set();

export interface TableSort {
  columnId: string;
  direction: TableSortDirection;
}

export interface TableColumnBase<Row> {
  id: string;
  header: ReactNode;
  align?: TableAlign;
  width?: string;
  cell?: (row: Row, index: number) => ReactNode;
}

export interface TableValueColumn<Row> extends TableColumnBase<Row> {
  kind: 'value';
  value: (row: Row, index: number) => TableValue;
  sortable?: boolean;
  filterable?: boolean;
}

export interface TableNodeColumn<Row> extends TableColumnBase<Row> {
  kind: 'node';
  cell: (row: Row, index: number) => ReactNode;
  value?: never;
  sortable?: never;
  filterable?: never;
}

export type TableColumn<Row> = TableValueColumn<Row> | TableNodeColumn<Row>;

export interface TableProps<Row> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'align'> {
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string | number;
  caption?: ReactNode;
  density?: TableDensity;
  align?: TableAlign;
  empty?: ReactNode;
  sort?: TableSort | null;
  onSortChange?: (sort: TableSort | null) => void;
  filters?: TableFilters;
  onFiltersChange?: (filters: TableFilters) => void;
  selectable?: boolean;
  selectedKeys?: ReadonlySet<string | number>;
  onSelectionChange?: (keys: Set<string | number>) => void;
  onRowClick?: (row: Row) => void;
  rowLabel?: (row: Row) => string;
  className?: string;
}

const densityPadding: Record<TableDensity, string> = {
  s: 'px-3 py-2',
  m: 'px-4 py-3',
  l: 'px-5 py-4',
};

const alignText: Record<TableAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
};

function isValueColumn<Row>(column: TableColumn<Row>): column is TableValueColumn<Row> {
  return column.kind === 'value';
}

function isNumericValue(value: NonNullable<TableValue>): boolean {
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return value.trim() !== '' && Number.isFinite(Number(value));
  return false;
}

function compareValues(
  a: NonNullable<TableValue>,
  b: NonNullable<TableValue>,
  numeric: boolean
): number {
  if (numeric) return Number(a) - Number(b);
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), 'ru');
}

function isNestedControl(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return (
    target.closest(
      'button, a, input, select, textarea, label, summary, [contenteditable="true"], [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="option"], [role="tab"]'
    ) !== null
  );
}

export function Table<Row>({
  columns,
  rows,
  rowKey,
  caption,
  density = 'm',
  align = 'start',
  empty,
  sort,
  onSortChange,
  filters,
  onFiltersChange,
  selectable,
  selectedKeys,
  onSelectionChange,
  onRowClick,
  rowLabel,
  className,
  ...rest
}: TableProps<Row>) {
  const labels = useLabels();
  const withSelection = Boolean(selectable);
  const hasFilters = columns.some((column) => isValueColumn(column) && Boolean(column.filterable));
  const grid = Boolean(onRowClick || withSelection);
  const [activeRow, setActiveRow] = useState(0);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [currentFilters, setFilters] = useControllableState<TableFilters>({
    value: filters,
    defaultValue: {},
    onChange: (next) => onFiltersChange?.(next),
  });
  const [selection, setSelection] = useControllableState<ReadonlySet<string | number>>({
    value: selectedKeys,
    defaultValue: EMPTY_SELECTION,
    onChange: (next) => onSelectionChange?.(new Set(next)),
  });

  const visible = useMemo(() => {
    const entries = rows.map((row, index) => ({ row, index }));
    const activeFilters = Object.entries(currentFilters).filter(([, query]) => query.trim() !== '');
    const filterColumns = columns.filter(
      (column): column is TableValueColumn<Row> =>
        isValueColumn(column) && Boolean(column.filterable)
    );

    let result = entries;

    if (activeFilters.length > 0 && filterColumns.length > 0) {
      result = result.filter(({ row, index }) =>
        activeFilters.every(([columnId, query]) => {
          const column = filterColumns.find((item) => item.id === columnId);
          if (!column) return true;
          const value = column.value(row, index);
          return String(value ?? '')
            .toLowerCase()
            .includes(query.trim().toLowerCase());
        })
      );
    }

    const sortColumn = sort
      ? columns.find(
          (column): column is TableValueColumn<Row> =>
            isValueColumn(column) && column.id === sort.columnId
        )
      : undefined;

    if (sort && sortColumn) {
      const direction = sort.direction;
      const values = result
        .map(({ row, index }) => sortColumn.value(row, index))
        .filter((value): value is NonNullable<TableValue> => value != null);
      const numeric =
        values.some((value) => typeof value === 'number') && values.every(isNumericValue);
      result = [...result].sort((left, right) => {
        const a = sortColumn.value(left.row, left.index);
        const b = sortColumn.value(right.row, right.index);
        if (a == null && b == null) return 0;
        if (a == null) return 1;
        if (b == null) return -1;
        const order = compareValues(a, b, numeric);
        return direction === 'asc' ? order : -order;
      });
    }

    return result;
  }, [columns, currentFilters, rows, sort]);

  const allVisibleSelected =
    withSelection && visible.length > 0 && visible.every(({ row }) => selection.has(rowKey(row)));

  const someVisibleSelected =
    withSelection && !allVisibleSelected && visible.some(({ row }) => selection.has(rowKey(row)));

  const activeIndex = visible.length === 0 ? -1 : Math.min(activeRow, visible.length - 1);

  const focusRow = (index: number) => {
    const next = Math.max(0, Math.min(index, visible.length - 1));
    setActiveRow(next);
    rowRefs.current[next]?.focus();
  };

  const handleSelectAll = () => {
    setSelection((previous) => {
      const next = new Set(previous);
      for (const { row } of visible) {
        const key = rowKey(row);
        if (allVisibleSelected) next.delete(key);
        else next.add(key);
      }
      return next;
    });
  };

  const handleToggleRow = (key: string | number) => {
    setSelection((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSort = (columnId: string) => {
    if (!onSortChange) return;
    const current = sort?.columnId === columnId ? sort.direction : null;
    const direction: TableSortDirection | null =
      current === null ? 'asc' : current === 'asc' ? 'desc' : null;
    onSortChange(direction ? { columnId, direction } : null);
  };

  const headerAriaSort = (column: TableValueColumn<Row>) => {
    if (!sort) return undefined;
    if (sort.columnId !== column.id) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  };

  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLTableRowElement>,
    row: Row,
    key: string | number,
    position: number
  ) => {
    if (!grid || event.target !== event.currentTarget) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusRow(position + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusRow(position - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusRow(0);
        break;
      case 'End':
        event.preventDefault();
        focusRow(visible.length - 1);
        break;
      case 'Enter':
        if (!onRowClick) break;
        event.preventDefault();
        onRowClick(row);
        break;
      case ' ':
        event.preventDefault();
        if (withSelection) handleToggleRow(key);
        else onRowClick?.(row);
        break;
      default:
        break;
    }
  };

  const cellBase = 'border-b border-border align-middle';
  const headCellClass =
    'font-text text-s leading-4.5 font-medium whitespace-nowrap text-muted-foreground';
  const selectClass = 'w-px whitespace-nowrap';

  return (
    <div
      data-slot="table-wrapper"
      className={cn(
        'tb-scroll-fade-x overflow-x-auto rounded-control border border-border bg-surface',
        className
      )}
      {...rest}
    >
      <table
        data-slot="table"
        className="w-full border-collapse text-start font-text text-m text-foreground"
        data-density={density}
        data-align={align}
        role={grid ? 'grid' : undefined}
        aria-multiselectable={withSelection || undefined}
      >
        {caption && (
          <caption
            className={cn(
              densityPadding[density],
              'border-b border-border text-start font-text text-s leading-4.5 font-medium text-muted-foreground'
            )}
          >
            {caption}
          </caption>
        )}
        <thead>
          <tr>
            {withSelection && (
              <th
                scope="col"
                className={cn(
                  cellBase,
                  densityPadding[density],
                  headCellClass,
                  selectClass,
                  'text-start'
                )}
              >
                <span className="flex items-center">
                  <Checkbox
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    disabled={visible.length === 0}
                    onChange={handleSelectAll}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={labels.selectAll}
                    label={null}
                  />
                </span>
              </th>
            )}
            {columns.map((column) => {
              const canSort =
                isValueColumn(column) && Boolean(onSortChange) && (column.sortable ?? true);
              const active = Boolean(sort && sort.columnId === column.id);
              const ariaSort =
                canSort && isValueColumn(column) ? headerAriaSort(column) : undefined;
              const columnAlign = alignText[column.align ?? align];

              return (
                <th
                  key={column.id}
                  scope="col"
                  className={cn(cellBase, densityPadding[density], headCellClass, columnAlign)}
                  data-align={column.align ?? align}
                  style={column.width ? { width: column.width } : undefined}
                  aria-sort={ariaSort}
                >
                  {canSort ? (
                    <Button
                      variant="ghost"
                      size="s"
                      className="inline-flex h-auto cursor-pointer items-center gap-1 rounded-xxs border-0 bg-transparent p-0 text-inherit leading-4.5 [font:inherit] hover:bg-transparent focus-visible:focus-outline"
                      data-active={active || undefined}
                      onClick={() => handleSort(column.id)}
                    >
                      {column.header}
                      <span
                        data-slot="table-sort-icon"
                        className="inline-flex text-faint-foreground transition-colors duration-fast data-[active]:text-link"
                        data-active={active || undefined}
                      >
                        <Icon
                          name={active && sort?.direction === 'asc' ? 'chevronUp' : 'chevronDown'}
                          size={16}
                        />
                      </span>
                    </Button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
          {hasFilters && (
            <tr>
              {withSelection && (
                <td
                  className={cn(cellBase, densityPadding[density], selectClass, 'py-2 text-start')}
                />
              )}
              {columns.map((column) => (
                <td
                  key={column.id}
                  className={cn(
                    cellBase,
                    densityPadding[density],
                    alignText[column.align ?? align],
                    'py-2'
                  )}
                  data-align={column.align ?? align}
                >
                  {isValueColumn(column) && column.filterable && (
                    <Input
                      size="s"
                      placeholder={labels.filterPlaceholder}
                      aria-label={labels.filterLabel(
                        typeof column.header === 'string' ? column.header : column.id
                      )}
                      value={currentFilters[column.id] ?? ''}
                      onChange={(event) =>
                        setFilters({ ...currentFilters, [column.id]: event.target.value })
                      }
                    />
                  )}
                </td>
              ))}
            </tr>
          )}
        </thead>
        <tbody>
          {visible.length === 0 ? (
            <tr role="row">
              <td
                className="px-4 py-8 text-center text-muted-foreground"
                colSpan={columns.length + (withSelection ? 1 : 0)}
              >
                {empty ?? labels.noData}
              </td>
            </tr>
          ) : (
            visible.map(({ row, index }, position) => {
              const key = rowKey(row);
              const selected = selection.has(key);
              const lastRow = position === visible.length - 1;
              const rowBorder = lastRow ? 'border-b-0' : '';

              return (
                <tr
                  key={key}
                  ref={(node) => {
                    rowRefs.current[position] = node;
                  }}
                  className={cn(
                    onRowClick && 'cursor-pointer transition-colors duration-fast hover:bg-hover',
                    selected && 'bg-option-selected',
                    grid && 'focus-visible:focus-outline'
                  )}
                  role="row"
                  data-grid={grid || undefined}
                  data-interactive={onRowClick ? true : undefined}
                  data-selected={selected || undefined}
                  tabIndex={grid ? (position === activeIndex ? 0 : -1) : undefined}
                  aria-selected={withSelection ? selected : undefined}
                  aria-label={rowLabel?.(row)}
                  onFocus={grid ? () => setActiveRow(position) : undefined}
                  onClick={(event) => {
                    if (!onRowClick || isNestedControl(event.target)) return;
                    onRowClick(row);
                  }}
                  onKeyDown={(event) => handleRowKeyDown(event, row, key, position)}
                >
                  {withSelection && (
                    <td
                      className={cn(
                        cellBase,
                        densityPadding[density],
                        selectClass,
                        rowBorder,
                        'text-start'
                      )}
                    >
                      <span className="flex items-center">
                        <Checkbox
                          checked={selected}
                          onChange={() => handleToggleRow(key)}
                          onClick={(event) => event.stopPropagation()}
                          aria-label={rowLabel?.(row) ?? labels.selectRow}
                          label={null}
                        />
                      </span>
                    </td>
                  )}
                  {columns.map((column) => {
                    const content = column.cell
                      ? column.cell(row, index)
                      : isValueColumn(column)
                        ? String(column.value(row, index) ?? '')
                        : null;

                    return (
                      <td
                        key={column.id}
                        className={cn(
                          cellBase,
                          densityPadding[density],
                          alignText[column.align ?? align],
                          rowBorder
                        )}
                        data-align={column.align ?? align}
                      >
                        {content}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
