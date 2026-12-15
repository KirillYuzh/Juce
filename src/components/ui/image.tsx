import { isValidElement, useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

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
  square: 'aspect-square',
  video: 'aspect-video',
  photo: 'aspect-[16/10]',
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
  const imgRef = useRef<HTMLImageElement>(null);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setStatus('loading');
  }

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setStatus('loaded');
  }, [src]);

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
      className={cn('relative block w-full overflow-hidden', ratioClass[ratio], className)}
      data-slot="image"
      data-state={state}
      role={namedAsImage ? 'img' : undefined}
      aria-label={namedAsImage ? alt : undefined}
      {...rest}
    >
      {state === 'error' ? (
        fallback ? (
          <span
            className="flex h-full min-h-full w-full items-center justify-center text-faint-foreground"
            data-slot="image-fallback"
            role={fallbackRole}
            aria-label={fallbackRole ? alt : undefined}
          >
            {fallback}
          </span>
        ) : null
      ) : (
        <>
          <img
            ref={imgRef}
            className={cn(
              'block w-full object-cover',
              ratio === 'auto' ? 'h-auto' : 'h-full',
              imgClassName
            )}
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
            <span
              className="absolute inset-0 flex items-center justify-center"
              data-slot="image-placeholder"
            >
              {placeholder}
            </span>
          ) : null}
        </>
      )}
    </span>
  );
}
