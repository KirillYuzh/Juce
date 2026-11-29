import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import styles from './Image.module.css';
import { cx } from '../../../lib/cx';

export type ImageRatio = 'auto' | 'square' | 'video' | 'photo';
export type ImageStatus = 'loading' | 'loaded' | 'error';

export interface ImageProps {
  src?: string;
  /** Decorative images use alt="" */
  alt: string;
  fallback?: ReactNode;
  placeholder?: ReactNode;
  ratio?: ImageRatio;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  referrerPolicy?: ImgHTMLAttributes<HTMLImageElement>['referrerPolicy'];
  srcSet?: string;
  sizes?: string;
  onLoad?: () => void;
  onError?: () => void;
}

const ratioClass: Record<ImageRatio, string | undefined> = {
  auto: undefined,
  square: styles.square,
  video: styles.video,
  photo: styles.photo,
};

export function Image({
  src,
  alt,
  fallback,
  placeholder,
  ratio = 'auto',
  className,
  imgClassName,
  loading = 'lazy',
  decoding = 'async',
  referrerPolicy = 'no-referrer',
  srcSet,
  sizes,
  onLoad,
  onError,
}: ImageProps) {
  const [status, setStatus] = useState<ImageStatus>('loading');

  useEffect(() => {
    setStatus('loading');
  }, [src]);

  const state: ImageStatus = src ? status : 'error';
  // role="img" turns the whole subtree presentational. That is safe only while the
  // fallback has no semantics of its own (absent or plain text), so the container can
  // carry `alt` as its name. An element fallback stays exposed, and `alt` is emitted
  // as visually hidden text beside it instead of vanishing with the role.
  const isTextFallback = typeof fallback === 'string' || typeof fallback === 'number';
  const labelledAsImage = state === 'error' && Boolean(alt) && (fallback == null || isTextFallback);
  const namesFallback = state === 'error' && Boolean(alt) && !labelledAsImage;

  return (
    <span
      className={cx(styles.root, ratioClass[ratio], className)}
      data-slot="image"
      data-state={state}
      role={labelledAsImage ? 'img' : undefined}
      aria-label={labelledAsImage ? alt : undefined}
    >
      {state === 'error' ? (
        <>
          {fallback ? <span className={styles.fallback}>{fallback}</span> : null}
          {namesFallback ? <span className="tb-visually-hidden">{alt}</span> : null}
        </>
      ) : (
        <>
          <img
            className={cx(styles.img, imgClassName)}
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            loading={loading}
            decoding={decoding}
            referrerPolicy={referrerPolicy}
            onLoad={() => {
              setStatus('loaded');
              onLoad?.();
            }}
            onError={() => {
              setStatus('error');
              onError?.();
            }}
          />
          {state === 'loading' && placeholder ? (
            <span className={styles.placeholder}>{placeholder}</span>
          ) : null}
        </>
      )}
    </span>
  );
}
