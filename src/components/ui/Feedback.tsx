import { cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from 'react';
import styles from './Feedback.module.css';
import { Button } from './Button';
import { Text } from './Typography';
import { cx } from '../../lib/cx';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';

export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useDomId();
  const trigger =
    isValidElement(children) && typeof children.type !== 'symbol'
      ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, {
          'aria-describedby': id,
        })
      : children;

  return (
    <span
      className={styles.tooltipWrap}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocusCapture={() => setOpen(true)}
      onBlurCapture={(event) => {
        const next = event.relatedTarget;
        if (!(next instanceof Node && event.currentTarget.contains(next))) setOpen(false);
      }}
      onKeyDown={(event) => {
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

export interface CookieNoticeProps {
  text?: ReactNode;
  actionLabel?: string;
  onAccept?: () => void;
  className?: string;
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
