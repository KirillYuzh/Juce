import type { ReactNode } from 'react';
import styles from './InlineCitation.module.css';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../ui/HoverCard';
import { Text } from '../ui/Typography';
import { cx } from '../../lib/cx';
import { hostOf } from '../../lib/url';
import { linkProps, type LinkRenderer } from '../../lib/link';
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

export function InlineCitation({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cx(styles.citation, className)} {...rest}>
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
    <span className={cx(styles.text, className)} {...rest}>
      {children}
    </span>
  );
}

export function InlineCitationCard({ children, ...rest }: React.ComponentProps<typeof HoverCard>) {
  return (
    <HoverCard delay={80} closeDelay={120} {...rest}>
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
    <HoverCardTrigger className={className} {...rest}>
      <button type="button" className={styles.cardTrigger}>
        <Text as="span" size="xs" weight="medium" tone="link">
          {label ?? sourceHost(first)}
        </Text>
        {extra > 0 && (
          <Text as="span" size="xs" tone="muted">
            +{extra}
          </Text>
        )}
      </button>
    </HoverCardTrigger>
  );
}

export function InlineCitationCardBody({
  children,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <HoverCardContent {...rest}>
      <span className={styles.cardBody}>{children}</span>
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

  const content = (
    <>
      {icon !== undefined && <span className={styles.sourceIcon}>{icon}</span>}
      <Text as="span" size="s" weight="medium" tone="link">
        {label}
      </Text>
      {opensInNewTab && <span className="tb-visually-hidden">{labels.opensInNewTab}</span>}
    </>
  );

  return (
    <span className={cx(styles.source, className)} {...rest}>
      {onOpen ? (
        <button type="button" className={styles.sourceLink} onClick={() => onOpen(source)}>
          {content}
        </button>
      ) : !link ? (
        <span className={styles.sourceLink}>{content}</span>
      ) : Link ? (
        <Link {...link} className={styles.sourceLink}>
          {content}
        </Link>
      ) : (
        <a {...link} className={styles.sourceLink}>
          {content}
        </a>
      )}
      {description !== undefined && (
        <Text as="span" size="xs" tone="muted" className={styles.sourceDescription}>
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
    <span className={cx(styles.quote, className)} {...rest}>
      {children}
    </span>
  );
}
