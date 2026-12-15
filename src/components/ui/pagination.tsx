import { useEffect, useRef } from 'react';
import { cn } from '../../lib/cn';
import { Button } from './button';
import { IconButton } from './icon-button';
import { clamp } from '../../lib/clamp';
import { useLabels } from '../../lib/labels';

export interface PaginationLabels {
  previous?: string;
  next?: string;
  page?: (page: number) => string;
}

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  siblingCount?: 1;
  labels?: PaginationLabels;
}

type PageEntry = number | 'start-gap' | 'end-gap';

function buildPages(current: number, total: number, siblingCount: number): PageEntry[] {
  const start = Math.max(2, current - siblingCount);
  const end = Math.min(total - 1, current + siblingCount);
  const pages = [1];

  for (let value = start; value <= end; value += 1) pages.push(value);
  if (total > 1) pages.push(total);

  const entries: PageEntry[] = [];
  pages.forEach((value, index) => {
    const previous = pages[index - 1];
    if (previous !== undefined && value - previous > 1) {
      entries.push(previous === 1 ? 'start-gap' : 'end-gap');
    }
    entries.push(value);
  });

  return entries;
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblingCount = 1,
  labels: labelOverrides,
  className,
  ...rest
}: PaginationProps) {
  const labels = useLabels();
  const total = Math.max(1, Math.floor(pageCount));
  const current = clamp(Math.floor(page), 1, total);
  const reported = useRef(page);

  useEffect(() => {
    if (page === current || reported.current === current) return;
    reported.current = current;
    onPageChange(current);
  }, [current, onPageChange, page]);

  const entries = buildPages(current, total, siblingCount);
  const previousLabel = labelOverrides?.previous ?? labels.paginationPrevious;
  const nextLabel = labelOverrides?.next ?? labels.paginationNext;
  const pageLabel = (value: number) =>
    labelOverrides?.page?.(value) ?? labels.paginationPage(value);

  return (
    <nav
      data-slot="pagination"
      aria-label={labels.pagination}
      className={cn('min-w-0', className)}
      {...rest}
    >
      <ul className="m-0 flex list-none flex-wrap items-center gap-1 p-0">
        <li className="inline-flex items-center">
          <IconButton
            icon="chevronLeft"
            label={previousLabel}
            size="s"
            variant="ghost"
            disabled={current <= 1}
            onClick={() => onPageChange(current - 1)}
          />
        </li>
        {entries.map((entry, index) =>
          typeof entry === 'number' ? (
            <li key={entry} className="inline-flex items-center">
              <Button
                size="s"
                variant={entry === current ? 'primary' : 'ghost'}
                aria-label={pageLabel(entry)}
                aria-current={entry === current ? 'page' : undefined}
                onClick={() => {
                  if (entry !== current) onPageChange(entry);
                }}
              >
                {entry}
              </Button>
            </li>
          ) : (
            <li key={`${entry}-${index}`} className="inline-flex items-center">
              <span
                className="inline-flex min-w-8 justify-center text-subtle-foreground"
                aria-hidden="true"
              >
                …
              </span>
            </li>
          )
        )}
        <li className="inline-flex items-center">
          <IconButton
            icon="chevronRight"
            label={nextLabel}
            size="s"
            variant="ghost"
            disabled={current >= total}
            onClick={() => onPageChange(current + 1)}
          />
        </li>
      </ul>
    </nav>
  );
}
