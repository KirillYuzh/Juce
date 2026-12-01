import type { ReactNode } from 'react';
import styles from './Prebuilt.module.css';
import { safeHref } from '../../lib/url';
import {
  Card,
  CardAction,
  CardBody,
  CardDescription,
  CardHeader,
  CardMedia,
  CardTitle,
  type CardMediaPosition,
} from '../ui/Card';

export interface DetailCardMeta {
  id?: string;
  label?: ReactNode;
  value: ReactNode;
}

export interface DetailCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  tags?: ReactNode;
  meta?: DetailCardMeta[];
  media?: ReactNode;
  mediaPosition?: CardMediaPosition;
  href?: string;
  children?: ReactNode;
}

export function DetailCard({
  title,
  description,
  tags,
  meta,
  media,
  mediaPosition = 'top',
  href,
  children,
  className,
  ...rest
}: DetailCardProps) {
  const link = href ? safeHref(href) : undefined;
  const cardLink = link
    ? { as: 'a' as const, href: link, interactive: true as const }
    : { as: 'article' as const };

  return (
    <Card {...cardLink} tone="secondary" className={className} {...rest}>
      {media ? <CardMedia position={mediaPosition}>{media}</CardMedia> : null}
      <CardBody>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {tags ? <CardAction className={styles.tags}>{tags}</CardAction> : null}
        </CardHeader>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {children}
        {meta && meta.length > 0 && (
          <div className={styles.meta}>
            {meta.map((item, index) => (
              <span className={styles.metaItem} key={`${item.id ?? 'meta'}-${index}`}>
                {item.label != null && <span className={styles.metaLabel}>{item.label}</span>}
                <span>{item.value}</span>
              </span>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
