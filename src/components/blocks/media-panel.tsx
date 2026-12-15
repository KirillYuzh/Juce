import type { ReactNode } from 'react';
import { Button } from '../ui/button';
import type { IconName } from '../ui/icon';
import { Card, CardBody, CardDescription, CardMedia, CardTitle } from '../ui/card';

export interface MediaPanelLink {
  label: string;
  href: string;
  icon?: IconName;
}

export interface MediaPanelProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  text?: ReactNode;
  media?: ReactNode;
  mediaWidth?: string;
  links?: MediaPanelLink[];
}

export function MediaPanel({
  title,
  text,
  media,
  mediaWidth,
  links,
  className,
  ...rest
}: MediaPanelProps) {
  return (
    <Card
      tone="secondary"
      density="l"
      mediaWidth={mediaWidth}
      data-slot="media-panel"
      className={className}
      {...rest}
    >
      <CardBody>
        <CardTitle as="h3">{title}</CardTitle>
        {text ? <CardDescription>{text}</CardDescription> : null}
        {links && links.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-3">
            {links.map((link, index) => (
              <Button
                key={`${link.href}-${link.label}-${index}`}
                href={link.href}
                iconLeft={link.icon}
              >
                {link.label}
              </Button>
            ))}
          </div>
        )}
      </CardBody>
      {media ? <CardMedia position="side">{media}</CardMedia> : null}
    </Card>
  );
}
