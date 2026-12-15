import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { linkProps, type LinkRenderer } from '../../lib/link';
import { useLabels } from '../../lib/labels';
import { Stack } from '../ui/stack';
import { Heading } from '../ui/heading';
import { Button } from '../ui/button';
import { Text } from '../ui/text';

export interface PageProps {
  children: ReactNode;
  className?: string;
}

export function Page({ children, className }: PageProps) {
  return (
    <Stack gap="none" className={cn('min-w-0', className)}>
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
    <header
      data-slot="page-header"
      className={cn('tb-container pt-8 pb-6 max-[599px]:pt-6 max-[599px]:pb-4', className)}
    >
      <Stack gap="4">
        {breadcrumbs ? <div className="m-0">{breadcrumbs}</div> : null}
        {media ? (
          <div
            data-slot="page-media"
            className="aspect-[4/1] overflow-hidden rounded-surface max-[599px]:aspect-[2/1] [&>*]:h-full [&_img]:block [&_img]:size-full [&_img]:object-cover [&_img]:object-[center_28%]"
          >
            {media}
          </div>
        ) : null}
        <div className="flex min-w-0 items-start gap-4">
          {leading ? (
            <div
              data-slot="page-header-leading"
              className={cn(
                'flex flex-none',
                media &&
                  'relative z-10 -mt-10 rounded-circle outline-3 outline-solid outline-background'
              )}
            >
              {leading}
            </div>
          ) : null}
          <Stack gap="2" className="min-w-0 flex-auto">
            <Heading
              level={1}
              className="wrap-anywhere text-[clamp(28px,3vw,36px)] leading-[1.15] font-bold"
            >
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
  return (
    <div data-slot="page-content" className={cn('tb-container py-8 max-[599px]:py-6', className)}>
      {children}
    </div>
  );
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

const breadcrumbLinkClass =
  'group/crumb wrap-anywhere rounded-xxs no-underline hover:underline focus-visible:focus-outline';

export function Breadcrumbs({ items, linkComponent: LinkComponent, label }: BreadcrumbsProps) {
  const labels = useLabels();
  return (
    <nav data-slot="breadcrumbs" aria-label={label ?? labels.breadcrumbs} className="m-0">
      <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          const link = item.href
            ? linkProps(item.href, { onClick: item.onClick ? () => item.onClick?.() : undefined })
            : undefined;
          let content: ReactNode;

          if (current) {
            content = (
              <Text as="span" size="s" tone="secondary" className="truncate" aria-current="page">
                {item.label}
              </Text>
            );
          } else if (link) {
            content = LinkComponent ? (
              <LinkComponent {...link} className={breadcrumbLinkClass}>
                <Text as="span" size="s" tone="link" className="group-hover/crumb:text-link-hover">
                  {item.label}
                </Text>
              </LinkComponent>
            ) : (
              <a {...link} className={breadcrumbLinkClass}>
                <Text as="span" size="s" tone="link" className="group-hover/crumb:text-link-hover">
                  {item.label}
                </Text>
              </a>
            );
          } else if (item.onClick) {
            content = (
              <Button
                variant="ghost"
                size="s"
                className={cn(
                  'group/crumb h-auto cursor-pointer justify-start rounded-xxs border-0 bg-transparent p-0 text-left leading-normal wrap-anywhere whitespace-normal transition-none hover:bg-transparent hover:underline focus-visible:focus-outline'
                )}
                onClick={item.onClick}
              >
                <Text as="span" size="s" className="group-hover/crumb:text-link-hover">
                  {item.label}
                </Text>
              </Button>
            );
          } else {
            content = (
              <Text as="span" size="s">
                {item.label}
              </Text>
            );
          }

          return (
            <li key={index} className="inline-flex min-w-0 items-center gap-2">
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
