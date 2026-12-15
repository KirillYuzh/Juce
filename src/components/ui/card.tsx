import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { linkProps } from '../../lib/link';
import { radiusStyle, useNestedRadius, type RadiusValue } from '../../lib/radius';
import { useMergedRef } from '../../lib/use-merged-ref';
import { Heading, type HeadingLevel } from './heading';
import { Text } from './text';

export type CardTone = 'surface' | 'secondary' | 'inverse';
export type CardDensity = 'm' | 'l';
export type CardAs = 'article' | 'div' | 'section' | 'a';
export type CardMediaPosition = 'top' | 'bottom' | 'right' | 'back' | 'block' | 'side';

export interface CardBaseProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  as?: CardAs;
  tone?: CardTone;
  density?: CardDensity;
  radius?: RadiusValue;
  mediaWidth?: string;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

export type CardProps = CardBaseProps &
  ({ interactive?: false; href?: string } | { interactive: true; href: string });

const cardVariants = cva(
  'group relative flex min-w-0 flex-col overflow-hidden border no-underline rounded-tb-surface',
  {
    variants: {
      tone: {
        surface: 'border-border bg-surface text-foreground shadow-card',
        secondary: 'border-border bg-gray-150 text-foreground shadow-card',
        inverse: 'border-border-on-primary bg-primary text-primary-foreground shadow-none',
      },
      interactive: {
        true: 'transition-[background-color,border-color] duration-fast focus-visible:focus-outline',
        false: '',
      },
    },
    compoundVariants: [
      {
        tone: 'surface',
        interactive: true,
        class: 'hover:border-border-strong hover:bg-hover',
      },
      {
        tone: 'secondary',
        interactive: true,
        class: 'hover:border-border-strong hover:bg-gray-100',
      },
      {
        tone: 'inverse',
        interactive: true,
        class: 'hover:border-border-on-primary hover:bg-primary-hover',
      },
    ],
    defaultVariants: {
      tone: 'surface',
      interactive: false,
    },
  }
);

const CARD_TONE_BG: Record<CardTone, string> = {
  surface: 'var(--tb-surface)',
  secondary: 'var(--tb-gray-150)',
  inverse: 'var(--tb-primary)',
};

const CARD_LAYOUT_CLASSES = [
  '[&:has(>_[data-slot=card-media][data-position=side])]:grid',
  '[&:has(>_[data-slot=card-media][data-position=side])]:grid-cols-[minmax(0,1fr)_var(--tb-card-media-width)]',
  '[&:has(>_[data-slot=card-media][data-position=side])]:grid-rows-[1fr_auto]',
  'max-md:[&:has(>_[data-slot=card-media][data-position=side])]:flex',
  'max-md:[&:has(>_[data-slot=card-media][data-position=side])]:flex-col',
  '[&:has(>_[data-slot=card-media][data-position=right])]:grid',
  '[&:has(>_[data-slot=card-media][data-position=right])]:grid-cols-[minmax(0,1fr)_var(--tb-card-media-width)]',
  '[&:has(>_[data-slot=card-media][data-position=right])]:grid-rows-[1fr_auto]',
  'max-md:[&:has(>_[data-slot=card-media][data-position=right])]:flex',
  'max-md:[&:has(>_[data-slot=card-media][data-position=right])]:flex-col',
  '[&:has(>_[data-slot=card-media][data-position=back])]:bg-transparent',
].join(' ');

const CARD_BODY_MEDIA_CLASSES = [
  'group-has-[>_[data-slot=card-media][data-position=side]]:col-start-1',
  'group-has-[>_[data-slot=card-media][data-position=side]]:row-start-1',
  'group-has-[>_[data-slot=card-media][data-position=right]]:col-start-1',
  'group-has-[>_[data-slot=card-media][data-position=right]]:row-start-1',
  'group-has-[>_[data-slot=card-media][data-position=back]]:relative',
  'group-has-[>_[data-slot=card-media][data-position=back]]:z-2',
  'group-has-[>_[data-slot=card-media][data-position=back]]:m-3',
  'group-has-[>_[data-slot=card-media][data-position=back]]:rounded-control',
  'group-has-[>_[data-slot=card-media][data-position=back]]:bg-(--tb-card-bg)/78',
  'group-has-[>_[data-slot=card-media][data-position=back]]:backdrop-blur-[6px]',
].join(' ');

const CARD_FOOTER_MEDIA_CLASSES = [
  'group-has-[>_[data-slot=card-media][data-position=back]]:relative',
  'group-has-[>_[data-slot=card-media][data-position=back]]:z-2',
].join(' ');

const MEDIA_POSITION_CLASS: Record<CardMediaPosition, string> = {
  block: '',
  top: '-order-1',
  bottom: 'order-1',
  side: 'col-start-2 row-span-full h-full self-stretch max-md:max-h-[280px]',
  right: 'col-start-2 row-span-full h-full self-stretch max-md:max-h-[280px]',
  back: 'absolute inset-0 z-0',
};

const MEDIA_CHILDREN_BASE = [
  '[&>img]:block [&>img]:w-full [&>img]:object-cover',
  '[&>picture]:block [&>picture]:w-full [&>picture]:object-cover',
  '[&>video]:block [&>video]:w-full [&>video]:object-cover',
  '[&>svg]:block [&>svg]:h-full [&>svg]:w-full [&>svg]:object-cover',
  '[&>[data-slot=image]]:block [&>[data-slot=image]]:w-full [&>[data-slot=image]]:overflow-hidden',
  '[&>[data-slot=image]>img]:block [&>[data-slot=image]>img]:h-full [&>[data-slot=image]>img]:w-full [&>[data-slot=image]>img]:object-cover',
].join(' ');

const MEDIA_CHILDREN_FILL = [
  '[&>img]:h-full',
  '[&>picture]:h-full',
  '[&>video]:h-full',
  '[&>[data-slot=image]]:h-full',
].join(' ');

const MEDIA_CHILDREN_WIDE = [
  '[&>img]:h-auto [&>img]:aspect-[16/10]',
  '[&>picture]:h-auto [&>picture]:aspect-[16/10]',
  '[&>video]:h-auto [&>video]:aspect-[16/10]',
  '[&>[data-slot=image]]:h-auto [&>[data-slot=image]]:aspect-[16/10]',
].join(' ');

const MEDIA_WIDE_POSITIONS = new Set<CardMediaPosition>(['block', 'top', 'bottom']);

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
  const sizing = {
    ...style,
    '--tb-card-bg': CARD_TONE_BG[tone],
    '--tb-card-pad': density === 'l' ? 'var(--tb-space-8)' : 'var(--tb-space-6)',
    '--tb-radius-parent': 'var(--tb-radius, var(--tb-radius-surface))',
    '--tb-radius-parent-padding': 'var(--tb-card-pad)',
    '--tb-card-media-width': mediaWidth ?? '40%',
  } as CSSProperties;
  const [localRef, setRef] = useMergedRef<HTMLElement>(ref);
  useNestedRadius(localRef, radius === undefined);
  const isInteractive = Boolean(interactive && link);

  return (
    <Tag
      ref={setRef as Ref<HTMLElement> & Ref<HTMLDivElement> & Ref<HTMLAnchorElement>}
      className={cn(
        cardVariants({ tone, interactive: isInteractive }),
        CARD_LAYOUT_CLASSES,
        className
      )}
      data-slot="card"
      data-tone={tone}
      data-density={density}
      data-interactive={isInteractive ? true : undefined}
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
}: HTMLAttributes<HTMLDivElement> & {
  position?: CardMediaPosition;
}) {
  const wide = MEDIA_WIDE_POSITIONS.has(position);

  return (
    <div
      className={cn(
        'block flex-none overflow-hidden',
        MEDIA_POSITION_CLASS[position],
        MEDIA_CHILDREN_BASE,
        wide ? MEDIA_CHILDREN_WIDE : MEDIA_CHILDREN_FILL,
        className
      )}
      data-slot="card-media"
      data-position={position}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col gap-3 p-(--tb-card-pad)',
        CARD_BODY_MEDIA_CLASSES,
        className
      )}
      data-slot="card-body"
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-start justify-between gap-4', className)}
      data-slot="card-header"
      {...rest}
    >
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
}: HTMLAttributes<HTMLHeadingElement> & {
  as?: 'h2' | 'h3' | 'h4';
}) {
  return (
    <Heading
      level={cardTitleLevel[Tag]}
      className={cn(
        'font-heading text-xl leading-[26px] font-semibold tracking-tight [overflow-wrap:anywhere]',
        className
      )}
      data-slot="card-title"
      {...rest}
    >
      {children}
    </Heading>
  );
}

export function CardDescription({ className, children, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <Text
      className={cn(
        'line-clamp-3 group-data-[tone=surface]:text-muted-foreground group-data-[tone=secondary]:text-muted-foreground group-data-[tone=inverse]:text-primary-foreground',
        className
      )}
      data-slot="card-description"
      {...rest}
    >
      {children}
    </Text>
  );
}

export function CardAction({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('shrink-0', className)} data-slot="card-action" {...rest}>
      {children}
    </div>
  );
}

export function CardContent({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex min-w-0 flex-col gap-3', className)}
      data-slot="card-content"
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 px-(--tb-card-pad) pb-(--tb-card-pad)',
        CARD_FOOTER_MEDIA_CLASSES,
        className
      )}
      data-slot="card-footer"
      {...rest}
    >
      {children}
    </div>
  );
}
