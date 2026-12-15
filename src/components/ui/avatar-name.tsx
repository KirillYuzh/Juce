import type { HTMLAttributes, JSX } from 'react';
import { Avatar, type AvatarProps } from './avatar';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';

export interface AvatarNameProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  src?: string | null;
  name?: string | null;
  initials?: string;
  alt?: string;
  size?: AvatarProps['size'];
  nameClassName?: string;
}

function initialsOf(value: string): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase().slice(0, 2);
}

export function AvatarName({
  src,
  name,
  initials,
  alt,
  size = 'xs',
  nameClassName,
  className,
  ...rest
}: AvatarNameProps): JSX.Element {
  const labels = useLabels();
  const displayName = name?.trim() || labels.anonymousUser;
  const displayInitials = initials?.trim() || initialsOf(displayName);

  return (
    <span
      data-slot="avatar-name"
      className={cn('flex min-w-0 items-center gap-1.5', className)}
      {...rest}
    >
      <span aria-hidden="true">
        <Avatar
          size={size}
          src={src ?? undefined}
          alt={alt ?? displayName}
          initials={displayInitials}
        />
      </span>
      <span data-slot="avatar-name-text" className={cn('truncate', nameClassName)}>
        {displayName}
      </span>
    </span>
  );
}
