import styles from './Suggestion.module.css';
import { Button } from '../ui/Button';
import { cx } from '../../lib/cx';

export function Suggestions({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.row, 'tb-scroll-fade-x', className)} {...rest}>
      {children}
    </div>
  );
}

export function Suggestion({ children, className, ...rest }: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="outline" size="s" className={cx(styles.suggestion, className)} {...rest}>
      {children}
    </Button>
  );
}
