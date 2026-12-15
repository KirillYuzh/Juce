import { useMemo, type ReactNode } from 'react';
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
} from './trace-collapsible';
import { Trace } from './trace';
import { TraceIcon, TraceLine, TraceTitle } from './trace-parts';
import { SourceLink } from './inline-citation';
import { Icon } from '../ui/icon';
import { Text } from '../ui/text';
import { cn } from '../../lib/cn';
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

const linkBase =
  'block w-full min-w-0 truncate rounded-xs border-0 bg-transparent p-0 text-left text-inherit transition-colors duration-fast focus-visible:focus-outline';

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
    <Trace data-slot="sources" className={className} {...rest}>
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
              const interactive = Boolean(onOpen || link);
              const linkClass = cn(linkBase, interactive && 'cursor-pointer hover:text-link');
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
                  <span className="flex min-w-0 flex-col">
                    <SourceLink
                      onClick={onOpen ? () => onOpen(source) : undefined}
                      link={link}
                      linkComponent={Link}
                      className={linkClass}
                      buttonClassName="h-auto justify-start rounded-xs bg-transparent px-0 py-0 font-normal leading-5 hover:bg-transparent"
                    >
                      {label}
                    </SourceLink>
                    {source.description !== undefined && (
                      <Text as="span" size="xs" tone="muted" className="wrap-anywhere">
                        {source.description}
                      </Text>
                    )}
                  </span>
                  {opensInNewTab && (
                    <TraceIcon>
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
