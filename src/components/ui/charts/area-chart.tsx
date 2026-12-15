import { useMemo } from 'react';
import { ChartFrame, type ChartBand } from './chart-parts';
import { useDomId } from '../../../lib/use-id';
import {
  linePath,
  seriesColors,
  type ChartCurve,
  type ChartRow,
  type ChartSeries,
  type TooltipIndicator,
} from './chart-utils';

export type AreaFill = 'gradient' | 'none';

export interface AreaChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartRow[];
  series: ChartSeries[];
  xKey: string;
  height?: number;
  curve?: ChartCurve;
  fill?: AreaFill;
  stacked?: boolean;
  legend?: boolean;
  grid?: boolean;
  ticks?: number;
  tooltip?: boolean;
  tooltipIndicator?: TooltipIndicator;
  valueFormat?: (value: number) => string;
  className?: string;
  'aria-label'?: string;
}

interface AreaLayerProps {
  bands: ChartBand[];
  colors: string[];
  curve: ChartCurve;
  gradientId: string;
  fill: AreaFill;
}

// area-path считается здесь, а не в ChartFrame: иначе LineChart на каждое изменение
// геометрии строил бы ту же огромную строку. useMemo держит её до смены bands/curve.
function AreaLayer({ bands, colors, curve, gradientId, fill }: AreaLayerProps) {
  const paths = useMemo(
    () =>
      bands.map((band) => ({
        key: band.key,
        line: band.path,
        area: `${band.path}${linePath([...band.bottom].reverse(), curve).replace(/^M/, 'L')}Z`,
      })),
    [bands, curve]
  );

  return (
    <>
      {fill === 'gradient' &&
        paths.map((path, index) => (
          <path
            key={`area-${path.key}`}
            className="animate-chart-fade"
            style={{ animationDelay: `${index * 60}ms` }}
            d={path.area}
            fill={`url(#${gradientId}-${index})`}
          />
        ))}

      {paths.map((path, index) => (
        <path
          key={`line-${path.key}`}
          className="animate-chart-draw"
          style={{ animationDelay: `${index * 60}ms`, stroke: colors[index] }}
          d={path.line}
          pathLength={1}
          strokeDasharray={1}
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </>
  );
}

export function AreaChart({
  data,
  series,
  xKey,
  height = 240,
  curve = 'smooth',
  fill = 'gradient',
  stacked = false,
  legend = false,
  grid = true,
  ticks = 4,
  tooltip = true,
  tooltipIndicator = 'dot',
  valueFormat = (value) => String(Math.round(value)),
  className,
  'aria-label': ariaLabel,
  ...rest
}: AreaChartProps) {
  const gradientId = useDomId();
  const colors = seriesColors(series);

  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      height={height}
      curve={curve}
      stacked={stacked}
      legend={legend}
      grid={grid}
      ticks={ticks}
      tooltip={tooltip}
      tooltipIndicator={tooltipIndicator}
      valueFormat={valueFormat}
      className={className}
      aria-label={ariaLabel}
      {...rest}
      defs={
        fill === 'gradient' ? (
          <defs>
            {series.map((item, index) => (
              <linearGradient
                key={item.key}
                id={`${gradientId}-${index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" style={{ stopColor: colors[index], stopOpacity: 0.32 }} />
                <stop offset="100%" style={{ stopColor: colors[index], stopOpacity: 0.02 }} />
              </linearGradient>
            ))}
          </defs>
        ) : undefined
      }
      layer={({ bands, colors }) =>
        data.length === 0 ? null : (
          <AreaLayer
            bands={bands}
            colors={colors}
            curve={curve}
            gradientId={gradientId}
            fill={fill}
          />
        )
      }
    />
  );
}
