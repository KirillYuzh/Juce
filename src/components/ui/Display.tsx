import type { ReactNode } from 'react';
import styles from './Display.module.css';
import { cx } from '../../lib/cx';
import { clamp } from '../../lib/clamp';
import { radiusStyle, type RadiusValue } from '../../lib/radius';
import { useLabels } from '../../lib/labels';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'error' | 'warning';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = 'neutral', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cx(
        styles.badge,
        styles[`badge${tone.charAt(0).toUpperCase()}${tone.slice(1)}`],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export type ChipVariant = 'solid' | 'outline';

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: 'light' | 'dark';
  variant?: ChipVariant;
  size?: 's' | 'm' | 'l';
  children: ReactNode;
}

export function Chip({
  active,
  tone = 'light',
  variant = 'solid',
  size = 'm',
  className,
  children,
  ...rest
}: ChipProps) {
  return (
    <button
      type="button"
      className={cx(
        styles.chip,
        styles[`chip-${size}`],
        tone === 'dark' && styles.chipDark,
        variant === 'outline' && styles.chipOutline,
        active && styles.chipActive,
        className
      )}
      aria-pressed={active}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface AvatarProps extends React.HTMLAttributes<HTMLElement> {
  src?: string;
  alt?: string;
  initials?: string;
  size?: 's' | 'm' | 'l';
}

export function Avatar({ src, alt = '', initials, size = 'm', className, ...rest }: AvatarProps) {
  if (src) {
    return (
      <img
        className={cx(styles.avatar, styles[`avatar-${size}`], className)}
        src={src}
        alt={alt}
        {...rest}
      />
    );
  }
  return (
    <span
      className={cx(styles.avatar, styles[`avatar-${size}`], className)}
      role={alt || initials ? 'img' : undefined}
      aria-label={alt || initials || undefined}
      aria-hidden={alt || initials ? undefined : true}
      {...rest}
    >
      {initials}
    </span>
  );
}

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  tone?: 'accent' | 'brand';
  label?: string;
}

export function Progress({ value, tone = 'accent', label, className, ...rest }: ProgressProps) {
  const labels = useLabels();
  const clamped = clamp(value, 0, 100);
  return (
    <div
      className={cx(styles.progress, tone === 'brand' && styles.progressAccent, className)}
      role="progressbar"
      aria-label={label ?? labels.progress}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      {...rest}
    >
      <div className={styles.progressBar} style={{ width: `${clamped}%` }} />
    </div>
  );
}

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: number;
}

export function Spinner({ size = 24, className, style, ...rest }: SpinnerProps) {
  const labels = useLabels();
  return (
    <span
      className={cx(styles.spinner, 'tb-motion-essential', className)}
      style={{
        ...style,
        width: size,
        height: size,
        borderWidth: Math.max(2, Math.round(size / 10)),
      }}
      role="status"
      aria-label={labels.loading}
      {...rest}
    />
  );
}

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  width?: number | string;
  height?: number | string;
  radius?: RadiusValue;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius,
  className,
  style,
  ...rest
}: SkeletonProps) {
  return (
    <span
      className={cx(styles.skeleton, 'tb-motion-decorative', className)}
      style={radiusStyle(radius, { display: 'block', width, height, ...style })}
      {...rest}
    />
  );
}

export function Divider({ className, ...rest }: React.HTMLAttributes<HTMLHRElement>) {
  return <hr className={cx(styles.divider, className)} {...rest} />;
}

export interface LogoProps extends React.HTMLAttributes<HTMLSpanElement> {
  label?: string;
}

export function Logo({ className, label = 'Джус', ...rest }: LogoProps) {
  return (
    <span className={cx(styles.logo, className)} {...rest}>
      <span className={styles.logoWord}>{label}</span>
    </span>
  );
}
