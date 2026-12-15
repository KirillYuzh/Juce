import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Text } from './text';

export type TimelineTone = 'neutral' | 'accent' | 'success' | 'error';

export interface TimelineItem {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  time?: ReactNode;
  icon?: ReactNode;
  tone?: TimelineTone;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
}

const toneColor: Record<TimelineTone, string> = {
  neutral: 'text-muted-foreground',
  accent: 'text-primary',
  success: 'text-success',
  error: 'text-error',
};

export function Timeline({ items, className, ...rest }: TimelineProps) {
  return (
    <ol data-slot="timeline" className={cn('m-0 flex list-none flex-col p-0', className)} {...rest}>
      {items.map((item, index) => {
        const tone = item.tone ?? 'neutral';
        const last = index === items.length - 1;
        return (
          <li
            key={item.id ?? index}
            data-slot="timeline-item"
            data-tone={tone}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"
          >
            <div className="flex flex-col items-center">
              <span
                data-slot="timeline-marker"
                className={cn(
                  'inline-flex size-6 flex-none items-center justify-center rounded-circle',
                  toneColor[tone]
                )}
                aria-hidden="true"
              >
                {item.icon ?? (
                  <span data-slot="timeline-dot" className="size-2 rounded-circle bg-current" />
                )}
              </span>
              {!last ? (
                <span
                  data-slot="timeline-line"
                  className="min-h-4 w-0.5 flex-1 bg-border"
                  aria-hidden="true"
                />
              ) : null}
            </div>
            <div className={cn('flex min-w-0 flex-col gap-1 wrap-anywhere', !last && 'pb-5')}>
              <div className="flex min-w-0 items-baseline justify-between gap-3">
                <Text weight="medium" data-slot="timeline-title">
                  {item.title}
                </Text>
                {item.time ? (
                  <Text
                    as="span"
                    size="s"
                    tone="secondary"
                    className="flex-none whitespace-nowrap"
                    data-slot="timeline-time"
                  >
                    {item.time}
                  </Text>
                ) : null}
              </div>
              {item.description ? (
                <Text size="s" tone="secondary" data-slot="timeline-description">
                  {item.description}
                </Text>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
