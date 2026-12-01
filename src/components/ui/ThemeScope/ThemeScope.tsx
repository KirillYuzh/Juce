import styles from './ThemeScope.module.css';
import { cx } from '../../../lib/cx';
import type { ThemeName } from '../../../styles/themes';

export interface ThemeScopeProps extends React.HTMLAttributes<HTMLElement> {
  theme?: ThemeName;
  as?: 'div' | 'section' | 'article' | 'main';
}

export function ThemeScope({
  theme = 'light',
  as: Tag = 'div',
  className,
  style,
  children,
  ...rest
}: ThemeScopeProps) {
  return (
    <Tag className={cx(styles.scope, className)} data-theme={theme} style={style} {...rest}>
      {children}
    </Tag>
  );
}
