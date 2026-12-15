import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';
import { Image, type ImageRatio } from '../ui/image';
import { IconButton } from '../ui/icon-button';
import { AvatarName } from '../ui/avatar-name';

export interface MediaCardAuthor {
  name?: string | null;
  src?: string | null;
  initials?: string;
  alt?: string;
}

interface MediaCardCommonProps {
  image?: string | null;
  fallback?: ReactNode;
  alt?: string;
  title: ReactNode;
  badge?: ReactNode;
  author?: MediaCardAuthor;
  footer?: ReactNode;
  ratio?: ImageRatio;
  interactive?: boolean;
  className?: string;
  starred?: boolean;
  onStarToggle?: () => void;
  starLabel?: string;
}

export type MediaCardProps = MediaCardCommonProps &
  (
    | { footer: ReactNode; author: MediaCardAuthor }
    | { footer?: undefined; author?: MediaCardAuthor }
  );

export function MediaCard({
  image,
  fallback,
  alt = '',
  title,
  badge,
  author,
  footer,
  ratio = 'photo',
  interactive = true,
  className,
  starred = false,
  onStarToggle,
  starLabel,
}: MediaCardProps) {
  const labels = useLabels();

  return (
    <article
      data-slot="media-card"
      className={cn(
        'flex min-w-0 flex-col gap-3',
        interactive && 'group cursor-pointer',
        className
      )}
    >
      <div
        data-slot="media-card-media"
        className={cn(
          'relative overflow-hidden rounded-surface border border-border bg-subtle',
          interactive && 'group-hover:border-border-strong'
        )}
      >
        <Image
          src={image ?? undefined}
          alt={alt}
          fallback={fallback}
          ratio={ratio}
          imgClassName={cn(
            interactive && 'transition-transform duration-slow ease-out group-hover:scale-[1.035]'
          )}
        />
        {badge && (
          <div data-slot="media-card-badge" className="absolute top-2 left-2 z-3">
            {badge}
          </div>
        )}
        {onStarToggle && (
          <IconButton
            icon="star"
            label={starLabel ?? labels.addToFavorites}
            size="xs"
            variant="ghost"
            aria-pressed={starred}
            className="absolute top-2 right-2 z-3 border border-border bg-background/55 text-muted-foreground backdrop-blur-sm hover:bg-background/70 hover:text-foreground aria-pressed:border-accent/30 aria-pressed:bg-accent-soft aria-pressed:text-accent aria-pressed:[&_svg]:fill-current"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onStarToggle();
            }}
          />
        )}
      </div>
      <div data-slot="media-card-body" className="flex flex-col gap-1.5 px-0.5">
        <h3
          data-slot="media-card-title"
          className="m-0 line-clamp-2 min-h-[2.6em] text-s leading-[18px] font-semibold tracking-[-0.025rem] text-foreground"
        >
          {title}
        </h3>

        {(author || footer) && (
          <div
            data-slot="media-card-footer"
            className="mt-0.5 flex items-center justify-between gap-3 text-xs text-subtle-foreground"
          >
            <AvatarName {...(author ?? {})} className="min-w-0" />
            {footer && (
              <div
                data-slot="media-card-aside"
                className="ml-auto flex min-w-0 items-center gap-1.5"
              >
                {footer}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
