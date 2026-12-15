import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import type { ThemeName } from '../../styles/themes';

export interface ThemeScopeProps extends HTMLAttributes<HTMLElement> {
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
    <Tag
      className={cn('bg-background text-foreground', className)}
      data-slot="theme-scope"
      data-theme={theme}
      style={style}
      {...rest}
    >
      {children}
    </Tag>
  );
}
