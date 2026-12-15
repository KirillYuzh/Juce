import type { HTMLAttributes, ImgHTMLAttributes, ReactNode } from 'react';

import { Heading } from '../../components/ui/heading';
import { Text } from '../../components/ui/text';
import { cn } from '../../lib/cn';
import { Link } from '../lib/router';

export type EntityWithCardsProps = HTMLAttributes<HTMLElement>;

export function EntityWithCards({ className, children, ...rest }: EntityWithCardsProps) {
  return (
    <article
      data-slot="entity-with-cards"
      className={cn(
        'group grid grid-cols-[380px_minmax(0,1fr)] gap-8 rounded-surface border border-border bg-surface p-6 text-foreground max-[1200px]:grid-cols-[320px_minmax(0,1fr)] max-[1200px]:gap-6 max-[900px]:grid-cols-[minmax(0,1fr)]',
        className
      )}
      {...rest}
    >
      {children}
    </article>
  );
}

export type EntityWithCardsNameProps = HTMLAttributes<HTMLHeadingElement>;

export function EntityWithCardsName({ className, children, ...rest }: EntityWithCardsNameProps) {
  return (
    <Heading
      level={3}
      data-slot="entity-with-cards-name"
      className={cn('max-w-full font-semibold', className)}
      {...rest}
    >
      {children}
    </Heading>
  );
}

export type EntityWithCardsDescriptionProps = HTMLAttributes<HTMLElement>;

export function EntityWithCardsDescription({
  className,
  children,
  ...rest
}: EntityWithCardsDescriptionProps) {
  return (
    <Text as="p" data-slot="entity-with-cards-description" className={className} {...rest}>
      {children}
    </Text>
  );
}

export interface EntityWithCardsMetaProps extends HTMLAttributes<HTMLElement> {
  icon?: ReactNode;
}

export function EntityWithCardsMeta({
  icon,
  className,
  children,
  ...rest
}: EntityWithCardsMetaProps) {
  return (
    <Text
      as="p"
      size="m"
      tone="tertiary"
      data-slot="entity-with-cards-meta"
      className={cn('inline-flex max-w-full items-center gap-1', className)}
      {...rest}
    >
      {icon}
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </Text>
  );
}

export type EntityWithCardsFooterProps = HTMLAttributes<HTMLDivElement>;

export function EntityWithCardsFooter({
  className,
  children,
  ...rest
}: EntityWithCardsFooterProps) {
  return (
    <div
      data-slot="entity-with-cards-footer"
      className={cn('mt-auto flex gap-2', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface EntityWithCardsCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  href?: string;
}

export function EntityWithCardsCard({
  href,
  className,
  children,
  ...rest
}: EntityWithCardsCardProps) {
  const classes = cn(
    'group/work relative block min-h-[220px] flex-[0_0_372px] overflow-hidden rounded-s border border-border bg-muted max-[1200px]:min-h-[190px] max-[1200px]:flex-[0_0_300px] max-[900px]:min-h-[200px] max-[900px]:flex-[0_0_260px]',
    className
  );
  const content = (
    <>
      <span
        className="pointer-events-none absolute inset-0 z-1 bg-linear-to-b from-overlay via-overlay/40 to-transparent opacity-0 transition-opacity duration-fast ease-out group-hover/work:opacity-100 group-focus-visible/work:opacity-100"
        aria-hidden="true"
      />
      {children}
    </>
  );

  if (href === undefined) {
    return (
      <div data-slot="entity-with-cards-card" className={classes} {...rest}>
        {content}
      </div>
    );
  }

  return (
    <Link href={href} data-slot="entity-with-cards-card" className={classes} {...rest}>
      {content}
    </Link>
  );
}

export type EntityWithCardsCardImageProps = ImgHTMLAttributes<HTMLImageElement>;

export function EntityWithCardsCardImage({
  className,
  alt = '',
  loading = 'lazy',
  ...rest
}: EntityWithCardsCardImageProps) {
  return (
    <img
      data-slot="entity-with-cards-card-image"
      alt={alt}
      loading={loading}
      className={cn(
        'absolute inset-0 block size-full object-cover transition-transform duration-slow ease-out group-hover:scale-[1.02]',
        className
      )}
      {...rest}
    />
  );
}

export type EntityWithCardsCardNameProps = HTMLAttributes<HTMLSpanElement>;

export function EntityWithCardsCardName({
  className,
  children,
  ...rest
}: EntityWithCardsCardNameProps) {
  return (
    <span
      data-slot="entity-with-cards-card-name"
      className={cn(
        'absolute top-3 right-3 left-3 z-2 line-clamp-2 translate-y-1.5 font-heading text-h3 leading-8 tracking-snug font-semibold text-white opacity-0 transition-[opacity,translate] duration-fast ease-out group-hover/work:translate-y-0 group-hover/work:opacity-100 group-focus-visible/work:translate-y-0 group-focus-visible/work:opacity-100',
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
