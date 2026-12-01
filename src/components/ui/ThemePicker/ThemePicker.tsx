import type { ReactNode } from 'react';
import styles from './ThemePicker.module.css';
import { cx } from '../../../lib/cx';
import { Text } from '../Typography';
import { useTheme } from '../ThemeProvider';
import { useLabels } from '../../../lib/labels';

export interface ThemePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'named' | 'dots';
  label?: ReactNode;
}

export function ThemePicker({ variant = 'named', label, className, ...rest }: ThemePickerProps) {
  const labels = useLabels();
  const { theme, setTheme, themes } = useTheme();
  const named = variant === 'named';
  const resolvedLabel = label ?? labels.theme;
  const groupLabel = typeof resolvedLabel === 'string' ? resolvedLabel : labels.theme;

  return (
    <div className={cx(styles.root, !named && styles.dots, className)} {...rest}>
      {named ? (
        <Text as="span" size="s" weight="medium" tone="secondary">
          {resolvedLabel}
        </Text>
      ) : null}
      <div role="group" aria-label={groupLabel} className={styles.row}>
        {themes.map((item) => {
          const pressed = item.value === theme;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={pressed}
              aria-label={item.title}
              title={item.title}
              className={styles.option}
              onClick={() => setTheme(item.value)}
            >
              <span className={styles.dot}>
                <span className={styles.fill} data-theme={item.value} />
              </span>
              {named ? (
                <Text
                  as="span"
                  size="s"
                  tone={pressed ? 'primary' : 'secondary'}
                  className={styles.title}
                >
                  {item.title}
                </Text>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
