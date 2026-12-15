import { memo, useMemo, useRef, type MouseEvent } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../../lib/cn';
import { linkProps, safeHref, type LinkRenderer } from '../../lib/link';

export type MarkdownComponents = Components;

export type MarkdownLinkTarget = '_blank' | '_self';

export interface MarkdownProps extends React.HTMLAttributes<HTMLDivElement> {
  children: string;
  streaming?: boolean;
  linkComponent?: LinkRenderer;
  onLinkClick?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  linkTarget?: MarkdownLinkTarget;
  components?: Components;
}

const remarkPlugins = [remarkGfm];

const markdownClass = cn(
  'flex max-w-full flex-col gap-3 font-text text-m font-normal text-foreground wrap-anywhere tb-motion-decorative',
  '[&_p]:m-0',
  '[&_h1]:m-0 [&_h1]:font-heading [&_h1]:font-bold [&_h1]:text-balance [&_h1]:text-h3 [&_h1]:leading-7',
  '[&_h2]:m-0 [&_h2]:font-heading [&_h2]:font-bold [&_h2]:text-balance [&_h2]:text-xl [&_h2]:leading-[26px]',
  '[&_h3]:m-0 [&_h3]:font-heading [&_h3]:font-bold [&_h3]:text-balance [&_h3]:text-l [&_h3]:leading-6',
  '[&_h4]:m-0 [&_h4]:font-heading [&_h4]:font-bold [&_h4]:text-balance [&_h4]:text-m [&_h4]:leading-[22px]',
  '[&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-5.5 [&_ol]:m-0 [&_ol]:list-decimal [&_ol]:pl-5.5',
  '[&_li+li]:mt-1 [&_li>p]:m-0 [&_li::marker]:text-faint-foreground',
  '[&_li:has(>_input[type=checkbox])]:-ml-4.5 [&_li:has(>_input[type=checkbox])]:list-none',
  '[&_a]:text-link [&_a]:underline [&_a]:underline-offset-3 [&_a]:transition-colors [&_a]:duration-fast [&_a]:hover:text-link-hover',
  '[&_code]:rounded-xxs [&_code]:bg-subtle [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-s [&_code]:leading-5 [&_code]:font-normal',
  '[&_pre]:m-0 [&_pre]:overflow-x-auto [&_pre]:rounded-control [&_pre]:bg-gray-100 [&_pre]:px-4 [&_pre]:py-3',
  '[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-s [&_pre_code]:leading-[22px]',
  '[&_blockquote]:m-0 [&_blockquote]:border-l-2 [&_blockquote]:border-secondary [&_blockquote]:pl-4 [&_blockquote]:font-quote [&_blockquote]:text-l [&_blockquote]:leading-7 [&_blockquote]:text-muted-foreground',
  '[&_hr]:m-0 [&_hr]:w-full [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-border',
  '[&_img]:max-w-full [&_img]:rounded-control',
  '[&_input[type=checkbox]]:mr-1.5 [&_input[type=checkbox]]:accent-primary',
  '[&_table]:w-full [&_table]:border-collapse [&_table]:text-s [&_table]:leading-5',
  '[&_th]:border-b [&_th]:border-border [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:text-muted-foreground',
  '[&_td]:border-b [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_td]:text-left [&_td]:whitespace-nowrap',
  '[&_tr:last-child_td]:border-b-0',
  "data-[streaming]:[&>:last-child]:after:inline-block data-[streaming]:[&>:last-child]:after:h-4 data-[streaming]:[&>:last-child]:after:w-[7px] data-[streaming]:[&>:last-child]:after:ml-0.5 data-[streaming]:[&>:last-child]:after:rounded-xxs data-[streaming]:[&>:last-child]:after:bg-accent data-[streaming]:[&>:last-child]:after:align-text-bottom data-[streaming]:[&>:last-child]:after:content-[''] data-[streaming]:[&>:last-child]:after:animate-blink"
);

interface LinkOptions {
  linkComponent?: LinkRenderer;
  onLinkClick?: MarkdownProps['onLinkClick'];
  linkTarget: MarkdownLinkTarget;
}

function buildComponents({
  linkComponent: Link,
  onLinkClick,
  linkTarget,
}: LinkOptions): Components {
  return {
    a: ({ href, children }) => {
      const link = linkProps(href, {
        external: linkTarget === '_blank',
        onClick: onLinkClick,
      });
      if (!link) return <span>{children}</span>;

      return Link ? <Link {...link}>{children}</Link> : <a {...link}>{children}</a>;
    },
    img: ({ src, alt }) => {
      const safe = typeof src === 'string' ? safeHref(src) : undefined;
      if (!safe) return null;
      return (
        <img
          src={safe}
          alt={alt ?? ''}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      );
    },
    table: ({ children: rows }) => (
      <div className="overflow-x-auto">
        <table>{rows}</table>
      </div>
    ),
  };
}

export const Markdown = memo(function Markdown({
  children,
  streaming,
  className,
  linkComponent,
  onLinkClick,
  linkTarget = '_blank',
  components,
  ...rest
}: MarkdownProps) {
  const onLinkClickRef = useRef(onLinkClick);
  onLinkClickRef.current = onLinkClick;
  const hasOnLinkClick = onLinkClick !== undefined;
  const mergedComponents = useMemo(
    () => ({
      ...buildComponents({
        linkComponent,
        onLinkClick: hasOnLinkClick
          ? (href, event) => onLinkClickRef.current?.(href, event)
          : undefined,
        linkTarget,
      }),
      ...components,
    }),
    [components, hasOnLinkClick, linkComponent, linkTarget]
  );

  const content = useMemo(
    () => (
      <ReactMarkdown remarkPlugins={remarkPlugins} components={mergedComponents}>
        {children}
      </ReactMarkdown>
    ),
    [children, mergedComponents]
  );

  return (
    <div
      data-slot="markdown"
      className={cn(markdownClass, className)}
      data-streaming={streaming || undefined}
      {...rest}
    >
      {content}
    </div>
  );
});
