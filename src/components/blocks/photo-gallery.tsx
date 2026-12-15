import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { IconButton } from '../ui/icon-button';
import { Image } from '../ui/image';
import { Grid } from '../ui/grid';
import type { Space } from '../ui/stack';
import { Text } from '../ui/text';
import { cn } from '../../lib/cn';
import { useLabels } from '../../lib/labels';

export interface PhotoGalleryItem {
  id?: string;
  src: string;
  alt: string;
  caption?: ReactNode;
  fallback?: ReactNode;
}

export interface PhotoGalleryProps extends HTMLAttributes<HTMLDivElement> {
  items: PhotoGalleryItem[];
  columns?: 2 | 3 | 4;
  gap?: Space;
}

export function PhotoGallery({
  items,
  columns = 3,
  gap = '3',
  className,
  ...rest
}: PhotoGalleryProps) {
  const labels = useLabels();
  const [active, setActive] = useState<number | null>(null);
  const current = active === null || items.length === 0 ? null : Math.min(active, items.length - 1);
  const open = current !== null;
  const photo = current === null ? null : items[current];

  const step = (delta: number) => {
    if (items.length === 0) return;
    setActive((value) => (value === null ? value : (value + delta + items.length) % items.length));
  };

  useEffect(() => {
    setActive((value) => {
      if (value === null) return value;
      if (items.length === 0) return null;
      return Math.min(value, items.length - 1);
    });
  }, [items.length]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (items.length === 0) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const delta = event.key === 'ArrowLeft' ? -1 : 1;
      setActive((value) =>
        value === null ? value : (value + delta + items.length) % items.length
      );
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, items.length]);

  return (
    <div className={cn('block', className)} data-slot="photo-gallery" {...rest}>
      <Grid columns={columns} gap={gap}>
        {items.map((item, index) => (
          <Button
            key={`${item.id ?? item.src}-${index}`}
            variant="ghost"
            size="s"
            data-slot="photo-gallery-thumb"
            className="block h-auto w-full cursor-pointer overflow-hidden rounded-control border-0 bg-muted p-0 text-inherit transition-none hover:bg-muted hover:shadow-card focus-visible:focus-outline"
            aria-label={labels.openPhoto(item.alt)}
            onClick={() => setActive(index)}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fallback={item.fallback}
              ratio="photo"
              className="rounded-control"
            />
          </Button>
        ))}
      </Grid>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setActive(null);
        }}
      >
        <DialogContent size="l">
          {photo && current !== null && (
            <>
              <DialogHeader>
                <DialogTitle>{photo.alt}</DialogTitle>
                {photo.caption && <DialogDescription>{photo.caption}</DialogDescription>}
              </DialogHeader>
              <Image
                src={photo.src}
                alt={photo.alt}
                fallback={photo.fallback}
                ratio="photo"
                loading="eager"
                className="rounded-control"
              />
              <div
                className="flex items-center justify-between gap-3"
                data-slot="photo-gallery-bar"
              >
                <IconButton
                  icon="chevronLeft"
                  label={labels.previousPhoto}
                  size="s"
                  variant="ghost"
                  onClick={() => step(-1)}
                />
                <Text as="span" size="s" tone="secondary" className="tabular-nums">
                  {current + 1} / {items.length}
                </Text>
                <IconButton
                  icon="chevronRight"
                  label={labels.nextPhoto}
                  size="s"
                  variant="ghost"
                  onClick={() => step(1)}
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
