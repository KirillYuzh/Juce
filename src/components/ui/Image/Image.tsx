import { isValidElement, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import styles from './Image.module.css';
import { cx } from '../../../lib/cx';

export type ImageRatio = 'auto' | 'square' | 'video' | 'photo';
export type ImageStatus = 'loading' | 'loaded' | 'error';

export interface ImageProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string;
  /** Decorative images use alt="" */
  alt: string;
  fallback?: ReactNode;
  placeholder?: ReactNode;
  ratio?: ImageRatio;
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

const INTERACTIVE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary']);

function isInteractiveFallback(node: ReactNode): boolean {
  if (Array.isArray(node)) return node.some(isInteractiveFallback);
  if (!isValidElement(node)) return false;
  if (typeof node.type !== 'string') return true;
  const props = node.props as {
    children?: ReactNode;
    href?: unknown;
    onClick?: unknown;
    tabIndex?: unknown;
  };
  return (
    INTERACTIVE_TAGS.has(node.type) ||
    props.href != null ||
    typeof props.onClick === 'function' ||
    props.tabIndex != null ||
    isInteractiveFallback(props.children)
  );
}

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
  ...rest
}: ImageProps) {
  const [status, setStatus] = useState<ImageStatus>('loading');
  const [prevSrc, setPrevSrc] = useState(src);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setStatus('loading');
  }

  const state: ImageStatus = src ? status : 'error';
  const isTextFallback = typeof fallback === 'string' || typeof fallback === 'number';
  const namedAsImage = state === 'error' && Boolean(alt) && (fallback == null || isTextFallback);
  const namedFallback = state === 'error' && Boolean(alt) && !namedAsImage;
  const fallbackRole = namedFallback
    ? isInteractiveFallback(fallback)
      ? 'group'
      : 'img'
    : undefined;

  return (
    <span
      className={cx(styles.root, ratioClass[ratio], className)}
      data-slot="image"
      data-state={state}
      role={namedAsImage ? 'img' : undefined}
      aria-label={namedAsImage ? alt : undefined}
      {...rest}
    >
      {state === 'error' ? (
        fallback ? (
          <span
            className={styles.fallback}
            role={fallbackRole}
            aria-label={fallbackRole ? alt : undefined}
          >
            {fallback}
          </span>
        ) : null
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
