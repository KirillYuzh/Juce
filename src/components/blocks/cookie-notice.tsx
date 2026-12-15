import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';
import { Button } from '../ui/button';
import { TextLink } from '../ui/text-link';

export interface CookieNoticeProps extends HTMLAttributes<HTMLDivElement> {
  text?: ReactNode;
  actionLabel?: string;
  onAccept?: () => void;
}

export function CookieNotice({
  text = (
    <>
      Мы используем <TextLink href="#">куки</TextLink>, чтобы делать сайт удобным для вас
    </>
  ),
  actionLabel,
  onAccept,
  className,
  ...rest
}: CookieNoticeProps) {
  const labels = useLabels();
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div
      data-slot="cookie-notice"
      className={cn(
        'fixed right-6 bottom-6 z-[400] flex w-[320px] flex-col gap-3 rounded-surface bg-surface p-5 shadow-modal max-[600px]:inset-x-3 max-[600px]:bottom-3 max-[600px]:w-auto max-[600px]:flex-row max-[600px]:items-center',
        className
      )}
      role="region"
      aria-live="polite"
      aria-label={labels.cookieUsage}
      {...rest}
    >
      <span className="font-text text-s text-foreground max-[600px]:flex-1">{text}</span>
      <span className="self-start">
        <Button
          variant="secondary"
          size="m"
          onClick={() => {
            setVisible(false);
            onAccept?.();
          }}
        >
          {actionLabel ?? labels.cookieAccept}
        </Button>
      </span>
    </div>
  );
}
