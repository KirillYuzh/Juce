import {
  cloneElement,
  isValidElement,
  useState,
  type HTMLAttributes,
  type ReactElement,
} from 'react';
import { cn } from '../../lib/cn';
import { useDomId } from '../../lib/use-id';

export interface TooltipProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
}

function mergeDescribedBy(existing: string | undefined, id: string): string {
  const ids = existing?.split(/\s+/).filter(Boolean) ?? [];
  return ids.includes(id) ? ids.join(' ') : [...ids, id].join(' ');
}

export function Tooltip({ text, className, children, ...rest }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const id = useDomId();
  const element =
    isValidElement(children) && typeof children.type !== 'symbol'
      ? (children as ReactElement<{ 'aria-describedby'?: string }>)
      : null;
  const trigger = element
    ? cloneElement(element, {
        'aria-describedby': mergeDescribedBy(element.props['aria-describedby'], id),
      })
    : children;

  return (
    <span
      data-slot="tooltip"
      className={cn('group relative inline-flex', className)}
      {...rest}
      data-open={open ? '' : undefined}
      onPointerEnter={(event) => {
        rest.onPointerEnter?.(event);
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        rest.onPointerLeave?.(event);
        setOpen(false);
      }}
      onFocusCapture={(event) => {
        rest.onFocusCapture?.(event);
        setOpen(true);
      }}
      onBlurCapture={(event) => {
        rest.onBlurCapture?.(event);
        const next = event.relatedTarget;
        if (!(next instanceof Node && event.currentTarget.contains(next))) setOpen(false);
      }}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event);
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      {trigger}
      <span
        id={id}
        data-slot="tooltip-content"
        className="pointer-events-none absolute bottom-full left-1/2 z-[500] mb-2 w-max max-w-[min(320px,calc(100vw-32px))] -translate-x-1/2 rounded-xs bg-dark px-3 py-2 text-center font-text text-s leading-4.5 font-normal whitespace-normal text-white opacity-0 transition-opacity duration-fast ease-standard group-data-open:opacity-100"
        role="tooltip"
        aria-hidden={open ? undefined : true}
      >
        {text}
      </span>
    </span>
  );
}
