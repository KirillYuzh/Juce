import { cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from 'react';
import styles from './Feedback.module.css';
import { Button } from './Button';
import { Text } from './Typography';
import { cx } from '../../lib/cx';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';

export interface TooltipProps extends React.HTMLAttributes<HTMLSpanElement> {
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
      className={cx(styles.tooltipWrap, className)}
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
      <span id={id} className={styles.tooltip} role="tooltip" aria-hidden={open ? undefined : true}>
        {text}
      </span>
    </span>
  );
}

export interface CookieNoticeProps extends React.HTMLAttributes<HTMLDivElement> {
  text?: ReactNode;
  actionLabel?: string;
  onAccept?: () => void;
}

export function CookieNotice({
  text = (
    <>
      Мы используем{' '}
      <Text as="a" size="s" href="#">
        куки
      </Text>
      , чтобы делать сайт удобным для вас
    </>
  ),
  actionLabel = 'Хорошо',
  onAccept,
  className,
  ...rest
}: CookieNoticeProps) {
  const labels = useLabels();
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div
      className={cx(styles.cookie, className)}
      role="region"
      aria-live="polite"
      aria-label={labels.cookieUsage}
      {...rest}
    >
      <Text as="span" size="s" className={styles.cookieText}>
        {text}
      </Text>
      <span className={styles.cookieAction}>
        <Button
          variant="secondary"
          size="m"
          onClick={() => {
            setVisible(false);
            onAccept?.();
          }}
        >
          {actionLabel}
        </Button>
      </span>
    </div>
  );
}
