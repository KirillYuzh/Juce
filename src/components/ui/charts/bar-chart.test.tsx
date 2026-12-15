import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BarChart } from './bar-chart';
import { stubPlotWidth } from './chart-test-utils';

const dataTable = (container: HTMLElement) => {
  const table = container.querySelector('table');
  if (!(table instanceof HTMLTableElement)) throw new Error('chart data table is missing');
  return table;
};

describe('BarChart', () => {
  it('exposes the data as a caption table for screen readers', () => {
    stubPlotWidth(400);
    const { container } = render(
      <BarChart
        data={[
          { x: 'p0', a: 1, b: 10 },
          { x: 'p1', a: 2, b: 20 },
        ]}
        series={[
          { key: 'a', label: 'A' },
          { key: 'b', label: 'B' },
        ]}
        xKey="x"
        valueFormat={(value) => `${value.toFixed(1)} кг`}
      />
    );
    const table = dataTable(container);
    const head = Array.from(table.querySelectorAll('thead th')).map((cell) => cell.textContent);
    const body = Array.from(table.querySelectorAll('tbody tr')).map((row) =>
      Array.from(row.querySelectorAll('th, td')).map((cell) => cell.textContent)
    );

    expect(table.querySelector('caption')?.textContent).toBe('График: A, B');
    expect(head).toEqual(['x', 'A', 'B']);
    expect(body).toEqual([
      ['p0', '1.0 кг', '10.0 кг'],
      ['p1', '2.0 кг', '20.0 кг'],
    ]);
  });

  it('не рисует полоску для нулевого значения', () => {
    stubPlotWidth(400);
    const { container } = render(
      <BarChart
        data={[
          { x: 'a', v: 0 },
          { x: 'b', v: 5 },
        ]}
        series={[{ key: 'v', label: 'V' }]}
        xKey="x"
      />
    );

    expect(container.querySelectorAll('rect')).toHaveLength(1);
  });

  it('прореживает подписи горизонтальной оси при большом числе строк', () => {
    stubPlotWidth(400);
    const data = Array.from({ length: 100 }, (_, index) => ({ x: `r${index}`, v: index + 1 }));
    const { container } = render(
      <BarChart data={data} series={[{ key: 'v', label: 'V' }]} xKey="x" layout="horizontal" />
    );

    expect(container.querySelectorAll('text[text-anchor="end"]')).toHaveLength(5);
  });
});
