import { useEffect, useMemo, useState } from 'react';
import type { ReactNode, Ref } from 'react';
import { cn } from '../../../lib/cn';
import { useLabels } from '../../../lib/labels';
import {
  labelStep,
  linePath,
  lineScale,
  paletteColor,
  plotSize,
  pointerIndex,
  seriesColors,
  toNumber,
  usePlotWidth,
  valueExtent,
  valueTicks,
  xAxisMinGap,
  type ChartCurve,
  type ChartRow,
  type ChartSeries,
  type Point,
  type TooltipIndicator,
} from './chart-utils';

export const chartTickClass = 'fill-faint-foreground font-text text-[11px] leading-3.5 font-normal';

const INDICATOR_CLASS: Record<TooltipIndicator, string> = {
  dot: 'size-2 rounded-circle',
  line: 'h-3 w-[3px] rounded-pill',
  dashed: 'h-3 w-0.5',
  none: '',
};

export interface ChartTooltipRow {
  label: string;
  value: string;
  color: string;
}

export interface ChartTooltipProps extends React.HTMLAttributes<HTMLDivElement> {
  left: number;
  top?: number;
  title?: string;
  rows: ChartTooltipRow[];
  indicator?: TooltipIndicator;
  flip?: boolean;
}

export function ChartTooltip({
  left,
  top = 0,
  title,
  rows,
  indicator = 'dot',
  flip = false,
  className,
  style,
  ...rest
}: ChartTooltipProps) {
  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        'pointer-events-none absolute flex min-w-[132px] flex-col gap-1.5 rounded-xs bg-surface px-3 py-2.5 font-text text-xs leading-4 font-normal text-foreground shadow-card inset-ring-1 inset-ring-border',
        className
      )}
      style={{ ...style, left, top, transform: flip ? 'translateX(-100%)' : undefined }}
      {...rest}
    >
      {title && <span className="font-medium text-muted-foreground">{title}</span>}
      {rows.map((row, index) => (
        <span key={`${row.label}-${index}`} className="flex items-center gap-2">
          {indicator !== 'none' && (
            <span
              className={cn('flex-none', INDICATOR_CLASS[indicator])}
              style={
                indicator === 'dashed'
                  ? {
                      backgroundImage: `repeating-linear-gradient(to bottom, ${row.color} 0 3px, transparent 3px 6px)`,
                    }
                  : { background: row.color }
              }
            />
          )}
          <span className="text-muted-foreground">{row.label}</span>
          <span className="ml-auto font-medium tabular-nums">{row.value}</span>
        </span>
      ))}
    </div>
  );
}

export interface ChartLegendProps extends React.HTMLAttributes<HTMLUListElement> {
  items: Array<{ label: string; color: string }>;
}

export function ChartLegend({ items, className, ...rest }: ChartLegendProps) {
  return (
    <ul
      data-slot="chart-legend"
      className={cn('m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0', className)}
      {...rest}
    >
      {items.map((item, index) => (
        <li
          key={`${item.label}-${index}`}
          className="inline-flex items-center gap-2 font-text text-s leading-4.5 font-normal text-muted-foreground"
        >
          <span className="size-2.5 rounded-circle" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

// ponytail: таблица из 200k строк вешает браузер и бесполезна для скринридера;
// потолок 500 строк, путь апгрейда — пагинация или виртуализация таблицы.
export const CHART_TABLE_ROW_LIMIT = 500;

export interface ChartDataTableProps {
  caption: string;
  rowHeader: string;
  rows: Array<{ key: string; header: string; cells: string[] }>;
  columns: string[];
}

export function ChartDataTable({ caption, rowHeader, rows, columns }: ChartDataTableProps) {
  return (
    <table data-slot="chart-data-table" className="tb-visually-hidden">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{rowHeader}</th>
          {columns.map((column, index) => (
            <th key={`${column}-${index}`} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <th scope="row">{row.header}</th>
            {row.cells.map((cell, index) => (
              <td key={`${row.key}-${index}`}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface ChartGridProps {
  ticks: number[];
  format: (value: number) => string;
  position: (value: number) => number;
  start: number;
  end: number;
  orientation?: 'vertical' | 'horizontal';
  labelGap?: number;
}

export function ChartGrid({
  ticks,
  format,
  position,
  start,
  end,
  orientation = 'vertical',
  labelGap = 8,
}: ChartGridProps) {
  const horizontal = orientation === 'horizontal';
  return (
    <>
      {ticks.map((value) => {
        const at = position(value);
        return (
          <g key={value}>
            <line
              x1={horizontal ? at : start}
              x2={horizontal ? at : end}
              y1={horizontal ? start : at}
              y2={horizontal ? end : at}
              style={{ stroke: 'var(--tb-border)' }}
            />
            <text
              x={horizontal ? at : start - labelGap}
              y={horizontal ? end + labelGap : at}
              textAnchor={horizontal ? 'middle' : 'end'}
              dominantBaseline={horizontal ? 'auto' : 'middle'}
              className={chartTickClass}
            >
              {format(value)}
            </text>
          </g>
        );
      })}
    </>
  );
}

export interface ChartXAxisProps {
  items: Array<{ label: string | ReactNode }>;
  x: (index: number) => number;
  y: number;
  every: number;
  anchor?: 'edges' | 'middle';
}

export function ChartXAxis({ items, x, y, every, anchor = 'edges' }: ChartXAxisProps) {
  return (
    <>
      {items.map((item, index) => {
        if (index % every !== 0 && index !== items.length - 1) return null;
        const textAnchor =
          anchor === 'middle'
            ? 'middle'
            : index === 0
              ? 'start'
              : index === items.length - 1
                ? 'end'
                : 'middle';
        return (
          <text
            key={`${String(item.label)}-${index}`}
            x={x(index)}
            y={y}
            textAnchor={textAnchor}
            className={chartTickClass}
          >
            {item.label}
          </text>
        );
      })}
    </>
  );
}

export interface ChartSurfaceProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    'children' | 'onPointerMove' | 'onPointerLeave'
  > {
  plotRef: Ref<HTMLDivElement>;
  width: number;
  height: number;
  label: string;
  data: ChartRow[];
  series: ChartSeries[];
  xKey: string;
  valueFormat: (value: number) => string;
  legend?: boolean;
  className?: string;
  onPointerMove?: (event: React.PointerEvent<SVGSVGElement>) => void;
  onPointerLeave?: () => void;
  /** Всплывающий слой внутри области графика: тултип. */
  overlay?: ReactNode;
  /** Содержимое svg: сетка, оси, слои данных, перекрестие. */
  children: ReactNode;
}

/** Каркас графика: обёртки, svg, легенда и таблица данных. */
export function ChartSurface({
  plotRef,
  width,
  height,
  label,
  data,
  series,
  xKey,
  valueFormat,
  legend,
  className,
  onPointerMove,
  onPointerLeave,
  overlay,
  children,
  ...rest
}: ChartSurfaceProps) {
  return (
    <div
      data-slot="chart"
      className={cn('flex w-full min-w-0 flex-col gap-3', className)}
      {...rest}
    >
      <div
        ref={plotRef}
        data-slot="chart-plot"
        className="relative w-full min-w-0"
        style={{ height }}
      >
        {width > 0 && (
          <svg
            data-slot="chart-svg"
            className="block w-full touch-pan-y overflow-visible"
            width={width}
            height={height}
            role="img"
            aria-label={label}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
          >
            {children}
          </svg>
        )}

        {overlay}
      </div>

      {legend && (
        <ChartLegend
          items={series.map((item, index) => ({
            label: item.label,
            color: item.color ?? paletteColor(index),
          }))}
        />
      )}

      <ChartDataTable
        caption={label}
        rowHeader={xKey}
        columns={series.map((item) => item.label)}
        rows={data.slice(0, CHART_TABLE_ROW_LIMIT).map((row, rowIndex) => ({
          key: `${String(row[xKey])}-${rowIndex}`,
          header: String(row[xKey]),
          cells: series.map((item) => valueFormat(toNumber(row[item.key]))),
        }))}
      />
    </div>
  );
}

export interface ChartBand {
  key: string;
  path: string;
  points: Point[];
  bottom: Point[];
}

interface ChartGeometry {
  padding: { top: number; right: number; bottom: number; left: number };
  plotWidth: number;
  x: (index: number) => number;
  y: (value: number) => number;
  tickValues: number[];
  bands: ChartBand[];
}

export interface ChartLayerContext {
  bands: ChartBand[];
  colors: string[];
}

export interface ChartFrameProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  data: ChartRow[];
  series: ChartSeries[];
  xKey: string;
  height: number;
  curve: ChartCurve;
  legend: boolean;
  grid: boolean;
  ticks: number;
  tooltip: boolean;
  tooltipIndicator: TooltipIndicator;
  valueFormat: (value: number) => string;
  stacked?: boolean;
  className?: string;
  'aria-label'?: string;
  /** Градиенты и прочие <defs>, рисуются первыми внутри svg. */
  defs?: ReactNode;
  /** Слой данных между осями и перекрестием: заливки, линии, точки. */
  layer: (context: ChartLayerContext) => ReactNode;
}

export function ChartFrame({
  data,
  series,
  xKey,
  height,
  curve,
  stacked = false,
  legend,
  grid,
  ticks,
  tooltip,
  tooltipIndicator,
  valueFormat,
  className,
  'aria-label': ariaLabel,
  defs,
  layer,
  ...rest
}: ChartFrameProps) {
  const text = useLabels();
  const [plotRef, width] = usePlotWidth();
  const [hovered, setHovered] = useState<number | null>(null);
  const colors = seriesColors(series);
  const labels = data.map((row) => String(row[xKey]));

  useEffect(() => {
    setHovered((current) => (current !== null && current >= data.length ? null : current));
  }, [data.length]);

  const geometry = useMemo<ChartGeometry>(() => {
    const padding = { top: 8, right: 8, bottom: 24, left: grid ? 44 : 8 };
    const plot = plotSize(width, height, padding);

    const lower = series.map(() => data.map(() => 0));
    const values = series.map((item) => data.map((row) => toNumber(row[item.key])));
    if (stacked) {
      for (let seriesIndex = 1; seriesIndex < values.length; seriesIndex += 1) {
        const currentLower = lower[seriesIndex];
        const previousLower = lower[seriesIndex - 1];
        const previousValues = values[seriesIndex - 1];
        if (currentLower === undefined || previousLower === undefined) continue;
        for (let pointIndex = 0; pointIndex < currentLower.length; pointIndex += 1) {
          currentLower[pointIndex] =
            (previousLower[pointIndex] ?? 0) + (previousValues?.[pointIndex] ?? 0);
        }
      }
    }
    const upper = values.map((rowValues, seriesIndex) => {
      const lowerRow = lower[seriesIndex];
      return rowValues.map((value, pointIndex) => value + (lowerRow?.[pointIndex] ?? 0));
    });

    const extent = valueExtent([...upper, ...lower]);
    const {
      min: axisMin,
      max: axisMax,
      values: tickValues,
    } = valueTicks(extent.min, extent.max, ticks);
    const span = axisMax - axisMin || 1;

    const x = lineScale(data.length, plot.width, padding.left);
    const y = (value: number) => padding.top + plot.height * (1 - (value - axisMin) / span);

    const bands = series.map((item, seriesIndex) => {
      const upperRow = upper[seriesIndex] ?? [];
      const lowerRow = lower[seriesIndex] ?? [];
      const points = upperRow.map((value, index) => [x(index), y(value)] as Point);
      return {
        key: item.key,
        path: linePath(points, curve),
        points,
        bottom: lowerRow.map((value, index) => [x(index), y(value)] as Point),
      };
    });

    return {
      padding,
      plotWidth: plot.width,
      x,
      y,
      bands,
      tickValues,
    };
  }, [curve, data, grid, height, series, stacked, ticks, width]);

  const every = labelStep(
    data.length,
    geometry.plotWidth,
    xAxisMinGap(labels, plotRef.current, geometry.plotWidth)
  );

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const index = pointerIndex(
      event.clientX - bounds.left,
      geometry.plotWidth,
      geometry.padding.left,
      data.length
    );
    if (index === null) return;
    setHovered(index);
  };

  const label = ariaLabel ?? text.chartGraph(series.map((item) => item.label).join(', '));
  const active = hovered !== null && hovered < data.length ? hovered : null;
  const activeRow = active === null ? undefined : data[active];
  const tooltipX = active === null ? 0 : geometry.x(active);
  const flipTooltip = width - tooltipX < 190 && tooltipX > 190;

  return (
    <ChartSurface
      plotRef={plotRef}
      width={width}
      height={height}
      label={label}
      data={data}
      series={series}
      xKey={xKey}
      valueFormat={valueFormat}
      legend={legend}
      className={className}
      {...rest}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setHovered(null)}
      overlay={
        tooltip && active !== null && activeRow !== undefined ? (
          <ChartTooltip
            left={flipTooltip ? tooltipX - 14 : tooltipX + 14}
            flip={flipTooltip}
            indicator={tooltipIndicator}
            title={String(activeRow[xKey])}
            rows={series.map((item, index) => ({
              label: item.label,
              value: valueFormat(toNumber(activeRow[item.key])),
              color: item.color ?? paletteColor(index),
            }))}
            top={8}
          />
        ) : undefined
      }
    >
      {defs}

      {grid && (
        <ChartGrid
          ticks={geometry.tickValues}
          format={valueFormat}
          position={geometry.y}
          start={geometry.padding.left}
          end={width - geometry.padding.right}
        />
      )}

      <ChartXAxis
        items={labels.map((label) => ({ label }))}
        x={geometry.x}
        y={height - 6}
        every={every}
      />

      {layer({ bands: geometry.bands, colors })}

      {active !== null && (
        <g pointerEvents="none">
          <line
            x1={geometry.x(active)}
            x2={geometry.x(active)}
            y1={geometry.padding.top}
            y2={height - geometry.padding.bottom}
            style={{ stroke: 'var(--tb-border-strong)' }}
          />
          {geometry.bands.map((band, index) => {
            const point = band.points[active];
            if (point === undefined) return null;
            return (
              <circle
                key={`hover-${band.key}`}
                cx={point[0]}
                cy={point[1]}
                r={4}
                strokeWidth={2}
                style={{ fill: colors[index], stroke: 'var(--tb-surface)' }}
              />
            );
          })}
        </g>
      )}
    </ChartSurface>
  );
}
