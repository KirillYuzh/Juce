import { ChartFrame } from './chart-parts';
import {
  type ChartCurve,
  type ChartRow,
  type ChartSeries,
  type TooltipIndicator,
} from './chart-utils';

export interface LineChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartRow[];
  series: ChartSeries[];
  xKey: string;
  height?: number;
  curve?: ChartCurve;
  dots?: boolean;
  legend?: boolean;
  grid?: boolean;
  ticks?: number;
  tooltip?: boolean;
  tooltipIndicator?: TooltipIndicator;
  valueFormat?: (value: number) => string;
  className?: string;
  'aria-label'?: string;
}

export function LineChart({
  data,
  series,
  xKey,
  height = 240,
  curve = 'smooth',
  dots = false,
  legend = false,
  grid = true,
  ticks = 4,
  tooltip = true,
  tooltipIndicator = 'dot',
  valueFormat = (value) => String(Math.round(value)),
  className,
  'aria-label': ariaLabel,
  ...rest
}: LineChartProps) {
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      height={height}
      curve={curve}
      legend={legend}
      grid={grid}
      ticks={ticks}
      tooltip={tooltip}
      tooltipIndicator={tooltipIndicator}
      valueFormat={valueFormat}
      className={className}
      aria-label={ariaLabel}
      {...rest}
      layer={({ bands, colors }) => (
        <>
          {bands.map((band, index) => (
            <path
              key={`line-${band.key}`}
              className="animate-chart-draw"
              style={{ animationDelay: `${index * 60}ms`, stroke: colors[index] }}
              d={band.path}
              pathLength={1}
              strokeDasharray={1}
              fill="none"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {dots &&
            bands.map((band, index) =>
              band.points.map(([x, y], pointIndex) => (
                <circle
                  key={`dot-${band.key}-${pointIndex}`}
                  className="animate-chart-fade"
                  style={{ animationDelay: `${index * 60 + 120}ms`, fill: colors[index] }}
                  cx={x}
                  cy={y}
                  r={3}
                />
              ))
            )}
        </>
      )}
    />
  );
}
