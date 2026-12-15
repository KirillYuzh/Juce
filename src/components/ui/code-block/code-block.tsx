import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { IconButton } from '../icon-button';
import { useCopy } from '../clipboard';
import { cn } from '../../../lib/cn';
import { useLabels } from '../../../lib/labels';
import { useHighlightedCode, type CodeLanguage, type CodeTokenKind } from './highlight';

export { useHighlightedCode, tokenizeCode } from './highlight';
export type { CodeLanguage, CodeLine, CodeToken, CodeTokenKind } from './highlight';

const TOKEN_CLASS: Record<CodeTokenKind, string> = {
  plain: '',
  keyword: 'text-accent-text',
  string: 'text-success-text',
  comment: 'text-gray-600 italic',
  number: 'text-accent-text-hover',
  function: 'font-medium',
  tag: 'text-accent-text',
  attr: 'text-syntax-property',
  property: 'text-syntax-property',
  key: 'text-syntax-property',
};

export const codeBlockVariants = cva(
  'group relative flex flex-col overflow-hidden rounded-popover border font-mono',
  {
    variants: {
      variant: {
        default: 'border-border bg-gray-150',
        destructive: 'border-accent/40 bg-accent-soft/55',
      },
      size: {
        default: 'text-s leading-5',
        sm: 'text-xs',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export type CodeBlockVariant = NonNullable<VariantProps<typeof codeBlockVariants>['variant']>;
export type CodeBlockSize = NonNullable<VariantProps<typeof codeBlockVariants>['size']>;

export interface CodeBlockProps
  extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof codeBlockVariants> {}

export function CodeBlock({
  variant = 'default',
  size = 'default',
  className,
  ...rest
}: CodeBlockProps) {
  return (
    <div
      data-slot="code-block"
      className={cn(codeBlockVariants({ variant, size }), className)}
      data-variant={variant}
      data-size={size}
      {...rest}
    />
  );
}

export function CodeBlockHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        'flex min-h-[42px] items-center gap-2 border-b border-border bg-surface py-1.5 pr-2 pl-3.5 group-data-[variant=destructive]:border-accent/40 group-data-[variant=destructive]:bg-accent-soft group-data-[size=sm]:min-h-[34px] group-data-[size=sm]:py-1 group-data-[size=sm]:pr-1.5 group-data-[size=sm]:pl-3',
        className
      )}
      {...rest}
    />
  );
}

export function CodeBlockTitle({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="code-block-title"
      className={cn(
        'min-w-0 flex-1 truncate font-medium text-muted-foreground group-data-[variant=destructive]:text-accent-text',
        className
      )}
      {...rest}
    />
  );
}

export function CodeBlockActions({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn(
        'absolute top-2 right-2 z-[1] flex flex-none items-center gap-1 opacity-0 transition-opacity duration-fast group-focus-within:opacity-100 group-hover:opacity-100 [[data-slot=code-block-header]_&]:static [[data-slot=code-block-header]_&]:ml-auto [[data-slot=code-block-header]_&]:opacity-100',
        className
      )}
      {...rest}
    />
  );
}

export function CodeBlockFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        'flex items-center gap-2 border-t border-border bg-surface px-3 py-1.5 font-text text-xs leading-4 font-normal text-muted-foreground group-data-[variant=destructive]:border-accent/40 group-data-[variant=destructive]:bg-accent-soft',
        className
      )}
      {...rest}
    />
  );
}

export interface CodeBlockCopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  label?: string;
  copiedLabel?: string;
}

export function CodeBlockCopyButton({
  value,
  label,
  copiedLabel,
  className,
  onClick,
  ...rest
}: CodeBlockCopyButtonProps) {
  const labels = useLabels();
  const { copied, copy } = useCopy(value);

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    await copy();
  };

  return (
    <>
      <IconButton
        icon={copied ? 'check' : 'copy'}
        label={label ?? labels.copyCode}
        size="xs"
        variant="ghost"
        data-slot="code-block-copy"
        data-copied={copied}
        className={cn(
          'inline-flex size-7 flex-none items-center justify-center rounded-xs bg-surface text-muted-foreground inset-ring-1 inset-ring-border-control transition-colors duration-fast hover:bg-gray-100 hover:text-foreground focus-visible:focus-outline data-[copied=true]:text-success-text group-data-[variant=destructive]:bg-accent-soft group-data-[size=sm]:size-[26px]',
          className
        )}
        onClick={handleClick}
        {...rest}
      />
      <span className="tb-visually-hidden" role="status" aria-live="polite">
        {copied ? (copiedLabel ?? labels.copied) : ''}
      </span>
    </>
  );
}

export type CodeBlockLineVariant = 'default' | 'added' | 'removed' | 'highlighted';

export const codeBlockLineVariants = cva('flex min-h-[1lh] items-baseline', {
  variants: {
    variant: {
      default: '',
      added: 'bg-success-soft',
      removed: 'bg-error-soft',
      highlighted: 'bg-secondary-soft',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface CodeBlockLine {
  code: string;
  variant?: CodeBlockLineVariant;
}

export interface CodeBlockLineProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: CodeBlockLineVariant;
  number?: number;
}

export function CodeBlockLine({
  variant = 'default',
  number,
  className,
  children,
  ...rest
}: CodeBlockLineProps) {
  const markerClass =
    variant === 'added'
      ? 'text-success-text'
      : variant === 'removed'
        ? 'text-error-text'
        : undefined;

  return (
    <span
      data-slot="code-block-line"
      className={cn(codeBlockLineVariants({ variant }), className)}
      {...rest}
    >
      {number !== undefined && (
        <span
          className="min-w-[2ch] flex-none pr-3 text-right text-muted-foreground select-none"
          aria-hidden="true"
        >
          {number}
        </span>
      )}
      {(variant === 'added' || variant === 'removed') && (
        <span className={cn('mr-2 w-[1ch] flex-none select-none', markerClass)} aria-hidden="true">
          {variant === 'added' ? '+' : '−'}
        </span>
      )}
      <span className="min-w-0 flex-1 [white-space:inherit]">{children}</span>
    </span>
  );
}

export interface CodeBlockContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children: string | CodeBlockLine[];
  language?: CodeLanguage;
  lineNumbers?: boolean;
  startLine?: number;
  wrap?: boolean;
  ariaLabel?: string;
}

export function CodeBlockContent({
  children,
  language = 'text',
  lineNumbers,
  startLine = 1,
  wrap,
  ariaLabel,
  className,
  ...rest
}: CodeBlockContentProps) {
  const labels = useLabels();
  const lines = Array.isArray(children) ? children : undefined;
  const source = Array.isArray(children) ? children.map((line) => line.code).join('\n') : children;
  const highlighted = useHighlightedCode(source, language);
  const lineCount = lines ? Math.max(lines.length, highlighted.length) : highlighted.length;

  const renderTokens = (tokens: (typeof highlighted)[number]) =>
    tokens.map((token, index) => {
      const tokenClass = TOKEN_CLASS[token.kind];
      if (!tokenClass) return token.text;
      return (
        <span key={index} className={tokenClass}>
          {token.text}
        </span>
      );
    });

  return (
    <div
      data-slot="code-block-content"
      role="group"
      aria-label={
        ariaLabel ?? (language === 'text' ? labels.code : labels.codeWithLanguage(language))
      }
      tabIndex={0}
      className={cn(
        'tb-scroll-fade-x min-h-0 flex-1 overflow-auto overscroll-contain focus-visible:focus-outline focus-visible:-outline-offset-2',
        className
      )}
      {...rest}
    >
      <pre
        data-slot="code-block-pre"
        className={cn(
          'm-0 px-4 py-3.5 text-inherit [font:inherit] [tab-size:2] group-data-[size=sm]:px-3 group-data-[size=sm]:py-2.5',
          wrap && 'whitespace-pre-wrap [overflow-wrap:anywhere]'
        )}
      >
        <code className="inline-block min-w-full align-top">
          {Array.from({ length: lineCount }, (_, index) => (
            <CodeBlockLine
              key={index}
              variant={lines?.[index]?.variant}
              number={lineNumbers ? startLine + index : undefined}
            >
              {renderTokens(highlighted[index] ?? [])}
            </CodeBlockLine>
          ))}
        </code>
      </pre>
    </div>
  );
}
