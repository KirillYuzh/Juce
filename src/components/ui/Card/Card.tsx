import type { CSSProperties, ElementType, ReactNode } from 'react';
import styles from './Card.module.css';
import { cx } from '../../../lib/cx';
import { linkProps } from '../../../lib/link';
import { radiusStyle, useNestedRadius, type RadiusValue } from '../../../lib/radius';
import { useMergedRef } from '../../../lib/use-merged-ref';
import { Heading, Text, type HeadingLevel } from '../Typography';

export type CardTone = 'surface' | 'secondary' | 'inverse';
export type CardDensity = 'm' | 'l';
export type CardAs = 'article' | 'div' | 'section' | 'a';
export type CardMediaPosition = 'top' | 'bottom' | 'right' | 'back' | 'block' | 'side';

export interface CardBaseProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  as?: CardAs;
  tone?: CardTone;
  density?: CardDensity;
  radius?: RadiusValue;
  mediaWidth?: string;
  ref?: React.Ref<HTMLElement>;
  children: ReactNode;
}

export type CardProps = CardBaseProps &
  ({ interactive?: false; href?: string } | { interactive: true; href: string });

export function Card({
  as = 'article',
  href,
  tone = 'surface',
  density = 'm',
  radius,
  mediaWidth,
  interactive,
  className,
  style,
  children,
  ref,
  ...rest
}: CardProps) {
  const link = href === undefined ? undefined : linkProps(href);
  const Tag: ElementType = link ? 'a' : as === 'a' ? 'span' : as;
  const sizing = mediaWidth
    ? ({ ...style, '--tb-card-media-width': mediaWidth } as CSSProperties)
    : style;
  const [localRef, setRef] = useMergedRef<HTMLElement>(ref);
  useNestedRadius(localRef, radius === undefined);

  return (
    <Tag
      ref={
        setRef as React.Ref<HTMLElement> & React.Ref<HTMLDivElement> & React.Ref<HTMLAnchorElement>
      }
      className={cx(styles.card, className)}
      data-slot="card"
      data-tone={tone}
      data-density={density}
      data-interactive={interactive && link ? true : undefined}
      style={radiusStyle(radius, sizing)}
      {...rest}
      href={link?.href}
      target={link?.target}
      rel={link?.rel}
    >
      {children}
    </Tag>
  );
}

export function CardMedia({
  position = 'block',
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & {
  position?: CardMediaPosition;
}) {
  return (
    <div
      className={cx(styles.media, className)}
      data-slot="card-media"
      data-position={position}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.body, className)} data-slot="card-body" {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.header, className)} data-slot="card-header" {...rest}>
      {children}
    </div>
  );
}

const cardTitleLevel: Record<'h2' | 'h3' | 'h4', HeadingLevel> = {
  h2: 2,
  h3: 3,
  h4: 4,
};

export function CardTitle({
  as: Tag = 'h3',
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLHeadingElement> & {
  as?: 'h2' | 'h3' | 'h4';
}) {
  return (
    <Heading
      level={cardTitleLevel[Tag]}
      className={cx(styles.title, className)}
      data-slot="card-title"
      {...rest}
    >
      {children}
    </Heading>
  );
}

export function CardDescription({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <Text className={cx(styles.description, className)} data-slot="card-description" {...rest}>
      {children}
    </Text>
  );
}

export function CardAction({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.action, className)} data-slot="card-action" {...rest}>
      {children}
    </div>
  );
}

export function CardContent({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.content, className)} data-slot="card-content" {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.footer, className)} data-slot="card-footer" {...rest}>
      {children}
    </div>
  );
}
