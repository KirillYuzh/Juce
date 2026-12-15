import {
  Fragment,
  useState,
  type ElementType,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/cn';
import { linkProps } from '../../lib/link';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';
import { Button } from './button';
import { Stack } from './stack';
import { Text } from './text';

export interface ListProps extends HTMLAttributes<HTMLUListElement> {
  children: ReactNode;
  divided?: boolean;
}

export function List({ children, divided, className, ...rest }: ListProps) {
  return (
    <ul
      data-slot="list"
      className={cn(
        'm-0 flex w-full list-none flex-col p-0',
        divided ? 'gap-0 [&>li+li]:border-t [&>li+li]:border-border' : 'gap-1',
        className
      )}
      data-divided={divided || undefined}
      {...rest}
    >
      {children}
    </ul>
  );
}

export interface ListRowProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title' | 'onClick'> {
  leading?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  onClick?: () => void;
}

export function ListRow({
  leading,
  title,
  description,
  meta,
  trailing,
  href,
  onClick,
  className,
  ...rest
}: ListRowProps) {
  const link = href === undefined ? undefined : linkProps(href);
  const Tag: ElementType = link ? 'a' : onClick ? 'button' : 'div';
  const interactive = Boolean(link || onClick);

  return (
    <li data-slot="list-row" className={cn('min-w-0', className)} {...rest}>
      <Tag
        data-interactive={interactive || undefined}
        className={cn(
          'flex w-full min-w-0 items-start gap-3 rounded-control px-3 py-2 text-left text-inherit no-underline',
          interactive &&
            'cursor-pointer appearance-none border-0 bg-transparent transition-colors duration-fast hover:bg-hover focus-visible:focus-outline focus-visible:[outline-offset:-2px]'
        )}
        {...link}
        type={Tag === 'button' ? 'button' : undefined}
        onClick={onClick}
      >
        {leading ? (
          <span className="inline-flex flex-none items-center self-start">{leading}</span>
        ) : null}
        <Stack as="span" gap="1" className="min-w-0 flex-1">
          <Text as="span" weight="medium">
            {title}
          </Text>
          {description ? (
            <Text as="span" size="s" tone="secondary">
              {description}
            </Text>
          ) : null}
          {meta ? (
            <Text as="span" size="xs" tone="tertiary">
              {meta}
            </Text>
          ) : null}
        </Stack>
        {trailing ? (
          <span className="inline-flex flex-none items-center self-start">{trailing}</span>
        ) : null}
      </Tag>
    </li>
  );
}

export interface CollapsibleListProps extends HTMLAttributes<HTMLElement> {
  items: ReactNode[];
  initial?: number;
  moreLabel?: string;
  lessLabel?: string;
}

export function CollapsibleList({
  items,
  initial = 5,
  moreLabel,
  lessLabel,
  className,
  ...rest
}: CollapsibleListProps) {
  const labels = useLabels();
  const [expanded, setExpanded] = useState(false);
  const listId = `collapsible-list-${useDomId()}`;
  const visible = expanded ? items : items.slice(0, initial);
  const hidden = items.length - initial;

  return (
    <Stack gap="3" align="start" className={className} {...rest}>
      <div id={listId} className="w-full">
        <List>
          {visible.map((item, index) => (
            <Fragment key={index}>{item}</Fragment>
          ))}
        </List>
      </div>
      {hidden > 0 ? (
        <Button
          variant="secondary"
          size="s"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (lessLabel ?? labels.collapse) : (moreLabel ?? labels.showAll)}
        </Button>
      ) : null}
    </Stack>
  );
}
