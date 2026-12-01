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
import { useLabels } from '../../lib/labels';

export interface SourceItem {
  url: string;
  title?: string;
  description?: ReactNode;
  icon?: ReactNode;
  href?: string;
  onOpen?: (source: SourceItem) => void;
}

export interface SourcesProps extends React.HTMLAttributes<HTMLDivElement> {
  sources: SourceItem[];
  defaultOpen?: boolean;
  linkComponent?: LinkRenderer;
}

export function Sources({
  sources,
  defaultOpen = false,
  className,
  linkComponent: Link,
  ...rest
}: SourcesProps) {
  const labels = useLabels();
  const unique = useMemo(() => {
    const seen = new Set<string>();
    return sources.filter((source) => {
      if (seen.has(source.url)) return false;
      seen.add(source.url);
      return true;
    });
  }, [sources]);

  return (
    <Trace className={className} {...rest}>
      <TraceCollapsible defaultOpen={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <Icon name="globe" size={16} />
            </TraceIcon>
            <TraceTitle>{labels.sourcesUsed(unique.length)}</TraceTitle>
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
                    <span className="tb-visually-hidden">{labels.opensInNewTab}</span>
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
