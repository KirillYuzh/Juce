import type { ReactNode } from 'react';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../ui/hover-card';
import { Button } from '../ui/button';
import { Text } from '../ui/text';
import { cn } from '../../lib/cn';
import { hostOf } from '../../lib/url';
import { linkProps, type LinkAttributes, type LinkRenderer } from '../../lib/link';
import { useLabels } from '../../lib/labels';

export interface CitationSource {
  url: string;
  title?: string;
  host?: string;
  description?: ReactNode;
  icon?: ReactNode;
  href?: string;
  onOpen?: (source: CitationSource) => void;
}

const sourceHost = (source: CitationSource) => source.host ?? hostOf(source.url);

export function SourceLink({
  onClick,
  link,
  linkComponent: Link,
  className,
  buttonClassName,
  children,
}: {
  onClick?: () => void;
  link?: LinkAttributes;
  linkComponent?: LinkRenderer;
  className: string;
  buttonClassName?: string;
  children: ReactNode;
}) {
  if (onClick) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="s"
        className={cn(className, buttonClassName)}
        onClick={onClick}
      >
        {children}
      </Button>
    );
  }
  if (!link) return <span className={className}>{children}</span>;
  if (Link)
    return (
      <Link {...link} className={className}>
        {children}
      </Link>
    );
  return (
    <a {...link} className={className}>
      {children}
    </a>
  );
}

export function InlineCitation({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span data-slot="inline-citation" className={cn('inline', className)} {...rest}>
      {children}
    </span>
  );
}

export function InlineCitationText({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span data-slot="inline-citation-text" className={cn('m-0 inline', className)} {...rest}>
      {children}
    </span>
  );
}

export function InlineCitationCard({ children, ...rest }: React.ComponentProps<typeof HoverCard>) {
  return (
    <HoverCard delay={80} closeDelay={120} {...rest} data-slot="inline-citation-card">
      {children}
    </HoverCard>
  );
}

export function InlineCitationCardTrigger({
  sources,
  label,
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement> & {
  sources: CitationSource[];
  label?: string;
}) {
  const first = sources[0];
  if (!first) return null;
  const extra = sources.length - 1;
  return (
    <HoverCardTrigger data-slot="inline-citation-card-trigger">
      <Button
        type="button"
        variant="ghost"
        size="s"
        {...rest}
        className={cn(
          'mx-0.5 inline-flex min-h-5.5 h-auto items-center gap-1 rounded-xxs bg-secondary-soft px-2 py-0 align-baseline text-link hover:bg-secondary',
          className
        )}
      >
        <Text as="span" size="xs" weight="medium" tone="link">
          {label ?? sourceHost(first)}
        </Text>
        {extra > 0 && (
          <Text as="span" size="xs" tone="muted">
            +{extra}
          </Text>
        )}
      </Button>
    </HoverCardTrigger>
  );
}

export function InlineCitationCardBody({
  children,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <HoverCardContent {...rest} data-slot="inline-citation-card-body">
      <span className="flex flex-col gap-2">{children}</span>
    </HoverCardContent>
  );
}

export interface InlineCitationSourceProps
  extends CitationSource, React.HTMLAttributes<HTMLSpanElement> {
  linkComponent?: LinkRenderer;
}

export function InlineCitationSource({
  url,
  title,
  host,
  description,
  icon,
  href,
  onOpen,
  linkComponent: Link,
  className,
  ...rest
}: InlineCitationSourceProps) {
  const labels = useLabels();
  const source: CitationSource = { url, title, host, description, icon, href, onOpen };
  const link = onOpen ? undefined : linkProps(href ?? url);
  const opensInNewTab = link?.target === '_blank';
  const label = title ?? sourceHost({ url, host });
  const interactive = Boolean(onOpen || link);
  const sourceLinkClass = cn(
    'inline-flex items-baseline gap-1.5 wrap-anywhere text-link focus-visible:focus-outline',
    interactive && 'cursor-pointer hover:underline'
  );

  const content = (
    <>
      {icon !== undefined && <span className="inline-flex flex-none items-center">{icon}</span>}
      <Text as="span" size="s" weight="medium" tone="link">
        {label}
      </Text>
      {opensInNewTab && <span className="tb-visually-hidden">{labels.opensInNewTab}</span>}
    </>
  );

  return (
    <span
      data-slot="inline-citation-source"
      className={cn('flex flex-col gap-0.5 rounded-xs bg-muted px-2.5 py-2', className)}
      {...rest}
    >
      {onOpen ? (
        <SourceLink
          onClick={() => onOpen(source)}
          className={sourceLinkClass}
          buttonClassName="h-auto justify-start rounded-none bg-transparent px-0 py-0 text-left hover:bg-transparent"
        >
          {content}
        </SourceLink>
      ) : (
        <SourceLink link={link} linkComponent={Link} className={sourceLinkClass}>
          {content}
        </SourceLink>
      )}
      {description !== undefined && (
        <Text as="span" size="xs" tone="muted" className="wrap-anywhere">
          {description}
        </Text>
      )}
      <Text as="span" size="xs" tone="muted">
        {sourceHost({ url, host })}
      </Text>
    </span>
  );
}

export function InlineCitationQuote({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="inline-citation-quote"
      className={cn(
        'm-0 block rounded-r-xs border-l-2 border-accent bg-accent-soft px-3.5 py-2.5 font-quote text-l leading-[26px] text-muted-foreground',
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
