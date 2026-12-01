import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LabelsProvider, defaultLabels, useLabels } from './labels';
import { Pagination } from '../components/ui/Pagination';

function Probe() {
  const labels = useLabels();
  return (
    <div>
      <span>{labels.loading}</span>
      <span>{labels.close}</span>
      <span>{labels.paginationPage(2)}</span>
    </div>
  );
}

describe('labels', () => {
  it('uses the Russian defaults without a provider', () => {
    render(<Probe />);

    expect(screen.getByText('Загрузка')).toBeTruthy();
    expect(screen.getByText('Закрыть')).toBeTruthy();
    expect(screen.getByText('Страница 2')).toBeTruthy();
    expect(defaultLabels.loading).toBe('Загрузка');
    expect(defaultLabels.progress).toBe('Прогресс');
    expect(defaultLabels.colorInvalid).toContain('HEX');
    expect(defaultLabels.sidebar).toBe('Боковая панель');
  });

  it('changes only the provided key and keeps the rest', () => {
    render(
      <LabelsProvider labels={{ loading: 'Loading' }}>
        <Probe />
      </LabelsProvider>
    );

    expect(screen.getByText('Loading')).toBeTruthy();
    expect(screen.getByText('Закрыть')).toBeTruthy();
    expect(screen.getByText('Страница 2')).toBeTruthy();
  });

  it('merges nested providers, with the nearest winning', () => {
    render(
      <LabelsProvider labels={{ loading: 'Loading', close: 'Close' }}>
        <LabelsProvider labels={{ close: 'Dismiss' }}>
          <Probe />
        </LabelsProvider>
      </LabelsProvider>
    );

    expect(screen.getByText('Loading')).toBeTruthy();
    expect(screen.getByText('Dismiss')).toBeTruthy();
    expect(screen.queryByText('Close')).toBeNull();
    expect(screen.getByText('Страница 2')).toBeTruthy();
  });

  it('applies overrides to a retrofitted component', () => {
    render(
      <LabelsProvider
        labels={{
          pagination: 'Pages',
          paginationPrevious: 'Back',
          paginationNext: 'Forward',
          paginationPage: (page) => `Page ${page}`,
        }}
      >
        <Pagination page={1} pageCount={3} onPageChange={() => undefined} />
      </LabelsProvider>
    );

    expect(screen.getByRole('navigation', { name: 'Pages' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Page 2' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Forward' })).toBeTruthy();
  });

  it('names the logo home link and product statuses', () => {
    expect(defaultLabels.logoHome).toBe('На главную');
    expect(defaultLabels.productStatus('ga')).toBe('Стабильно');
    expect(defaultLabels.productStatus('beta')).toBe('Beta');
    expect(defaultLabels.productStatus('preview')).toBe('Ранний доступ');
  });
});
