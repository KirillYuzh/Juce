import { useMemo, type ReactNode } from 'react';
import styles from './Sources.module.css';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from './Trace';
import { Icon } from '../ui/Icon';
import { Text } from '../ui/Typography';
import { hostOf } from '../../lib/url';
import { linkProps, type LinkRenderer } from '../../lib/link';

export interface SourceItem {
  url: string;
  title?: string;
  description?: ReactNode;
  icon?: ReactNode;
  href?: string;
  onOpen?: (source: SourceItem) => void;
}

function plural(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'источник';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'источника';
  return 'источников';
}

export interface SourcesProps {
  sources: SourceItem[];
  defaultOpen?: boolean;
  className?: string;
  linkComponent?: LinkRenderer;
}

export function Sources({
  sources,
  defaultOpen = false,
  className,
  linkComponent: Link,
}: SourcesProps) {
  const unique = useMemo(() => {
    const seen = new Set<string>();
    return sources.filter((source) => {
      if (seen.has(source.url)) return false;
      seen.add(source.url);
      return true;
    });
  }, [sources]);

  return (
    <Trace className={className}>
      <TraceCollapsible defaultOpen={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <Icon name="globe" size={16} />
            </TraceIcon>
            <TraceTitle>
              Использовано {unique.length} {plural(unique.length)}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {unique.map((source) => {
              const onOpen = source.onOpen;
              const link = onOpen ? undefined : linkProps(source.href ?? source.url);
              const opensInNewTab = link?.target === '_blank';
              const label = (
                <>
                  {source.title ?? hostOf(source.url)}
                  {opensInNewTab && (
                    <span className="tb-visually-hidden"> (открывается в новой вкладке)</span>
                  )}
                </>
              );

              return (
                <TraceLine key={source.url}>
                  <TraceIcon>{source.icon ?? <Icon name="globe" size={16} />}</TraceIcon>
                  <span className={styles.text}>
                    {onOpen ? (
                      <button type="button" className={styles.link} onClick={() => onOpen(source)}>
                        {label}
                      </button>
                    ) : !link ? (
                      <span className={styles.link}>{label}</span>
                    ) : Link ? (
                      <Link {...link} className={styles.link}>
                        {label}
                      </Link>
                    ) : (
                      <a {...link} className={styles.link}>
                        {label}
                      </a>
                    )}
                    {source.description !== undefined && (
                      <Text as="span" size="xs" tone="muted" className={styles.description}>
                        {source.description}
                      </Text>
                    )}
                  </span>
                  {opensInNewTab && (
                    <TraceIcon className={styles.external}>
                      <Icon name="arrowUpRight" size={14} />
                    </TraceIcon>
                  )}
                </TraceLine>
              );
            })}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
