import type { ReactNode } from 'react';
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
} from '../ui/card';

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
    <Card {...cardLink} tone="secondary" data-slot="detail-card" className={className} {...rest}>
      {media ? <CardMedia position={mediaPosition}>{media}</CardMedia> : null}
      <CardBody>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {tags ? (
            <CardAction className="flex flex-col items-end gap-2 text-right">{tags}</CardAction>
          ) : null}
        </CardHeader>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {children}
        {meta && meta.length > 0 && (
          <div className="mt-auto flex flex-col gap-1 font-text text-s font-normal text-muted-foreground">
            {meta.map((item, index) => (
              <span
                className="flex items-baseline gap-2 wrap-anywhere"
                key={`${item.id ?? 'meta'}-${index}`}
              >
                {item.label != null && <span className="text-subtle-foreground">{item.label}</span>}
                <span>{item.value}</span>
              </span>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
