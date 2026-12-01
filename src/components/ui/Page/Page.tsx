import type { ReactNode } from 'react';
import styles from './Page.module.css';
import { Stack } from '../Layout';
import { Heading, Text } from '../Typography';
import { linkProps, type LinkRenderer } from '../../../lib/link';
import { cx } from '../../../lib/cx';
import { useLabels } from '../../../lib/labels';

export interface PageProps {
  children: ReactNode;
  className?: string;
}

export function Page({ children, className }: PageProps) {
  return (
    <Stack gap="none" className={cx(styles.page, className)}>
      {children}
    </Stack>
  );
}

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: ReactNode;
  actions?: ReactNode;
  /** Avatar or icon shown next to the title */
  leading?: ReactNode;
  /** Cover media shown as a banner above the title */
  media?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  leading,
  media,
  className,
}: PageHeaderProps) {
  return (
    <header className={cx('tb-container', styles.header, className)}>
      <Stack gap="4">
        {breadcrumbs ? <div className={styles.breadcrumbSlot}>{breadcrumbs}</div> : null}
        {media ? <div className={styles.media}>{media}</div> : null}
        <div className={styles.titleRow}>
          {leading ? (
            <div className={cx(styles.leading, media ? styles.leadingOverMedia : undefined)}>
              {leading}
            </div>
          ) : null}
          <Stack gap="2" className={styles.titleBlock}>
            <Heading level={1} className={styles.title}>
              {title}
            </Heading>
            {description ? <Text tone="secondary">{description}</Text> : null}
          </Stack>
        </div>
        {actions ? (
          <Stack direction="row" gap="3" wrap>
            {actions}
          </Stack>
        ) : null}
      </Stack>
    </header>
  );
}

export function PageContent({ children, className }: PageProps) {
  return <div className={cx('tb-container', styles.content, className)}>{children}</div>;
}

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  linkComponent?: LinkRenderer;
  label?: string;
}

export function Breadcrumbs({ items, linkComponent: LinkComponent, label }: BreadcrumbsProps) {
  const labels = useLabels();
  return (
    <nav aria-label={label ?? labels.breadcrumbs} className={styles.breadcrumbs}>
      <ol className={styles.crumbs}>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          const link = item.href
            ? linkProps(item.href, { onClick: item.onClick ? () => item.onClick?.() : undefined })
            : undefined;
          let content: ReactNode;

          if (current) {
            content = (
              <Text
                as="span"
                size="s"
                tone="secondary"
                className={styles.current}
                aria-current="page"
              >
                {item.label}
              </Text>
            );
          } else if (link) {
            content = LinkComponent ? (
              <LinkComponent {...link} className={styles.link}>
                <Text as="span" size="s" tone="link">
                  {item.label}
                </Text>
              </LinkComponent>
            ) : (
              <a {...link} className={styles.link}>
                <Text as="span" size="s" tone="link">
                  {item.label}
                </Text>
              </a>
            );
          } else if (item.onClick) {
            content = (
              <button type="button" className={styles.crumbButton} onClick={item.onClick}>
                <Text as="span" size="s">
                  {item.label}
                </Text>
              </button>
            );
          } else {
            content = (
              <Text as="span" size="s">
                {item.label}
              </Text>
            );
          }

          return (
            <li key={index} className={styles.crumb}>
              {content}
              {current ? null : (
                <Text as="span" size="s" tone="tertiary" aria-hidden="true">
                  /
                </Text>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
