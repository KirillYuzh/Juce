import type { HTMLAttributes } from 'react';
import styles from './CodeBlock.module.css';
import { Icon } from '../Icon';
import { useCopy } from '../clipboard';
import { cx } from '../../../lib/cx';
import { useLabels } from '../../../lib/labels';
import { useHighlightedCode, type CodeLanguage, type CodeTokenKind } from './highlight';

export { useHighlightedCode, tokenizeCode } from './highlight';
export type { CodeLanguage, CodeLine, CodeToken, CodeTokenKind } from './highlight';

const TOKEN_CLASS: Record<CodeTokenKind, string> = {
  plain: '',
  keyword: 'tkKeyword',
  string: 'tkString',
  comment: 'tkComment',
  number: 'tkNumber',
  function: 'tkFunction',
  tag: 'tkTag',
  attr: 'tkAttr',
  property: 'tkProperty',
  key: 'tkKey',
};

export type CodeBlockVariant = 'default' | 'destructive';
export type CodeBlockSize = 'default' | 'sm';

export interface CodeBlockProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CodeBlockVariant;
  size?: CodeBlockSize;
}

export function CodeBlock({
  variant = 'default',
  size = 'default',
  className,
  ...rest
}: CodeBlockProps) {
  return (
    <div
      className={cx(
        styles.surface,
        size === 'sm' && styles.sm,
        variant === 'destructive' && styles.destructive,
        className
      )}
      data-variant={variant}
      data-size={size}
      {...rest}
    />
  );
}

export function CodeBlockHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx(styles.header, className)} {...rest} />;
}

export function CodeBlockTitle({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx(styles.title, className)} {...rest} />;
}

export function CodeBlockActions({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx(styles.actions, className)} {...rest} />;
}

export function CodeBlockFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx(styles.footer, className)} {...rest} />;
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
      <button
        type="button"
        aria-label={label ?? labels.copyCode}
        data-copied={copied}
        className={cx(styles.actionButton, className)}
        onClick={handleClick}
        {...rest}
      >
        <Icon name={copied ? 'check' : 'copy'} size={16} />
      </button>
      <span className="tb-visually-hidden" role="status" aria-live="polite">
        {copied ? (copiedLabel ?? labels.copied) : ''}
      </span>
    </>
  );
}

export type CodeBlockLineVariant = 'default' | 'added' | 'removed' | 'highlighted';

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
  const variantClass =
    variant === 'default'
      ? undefined
      : styles[`line${variant.charAt(0).toUpperCase()}${variant.slice(1)}`];

  return (
    <span className={cx(styles.line, variantClass, className)} {...rest}>
      {number !== undefined && (
        <span className={styles.lineNumber} aria-hidden="true">
          {number}
        </span>
      )}
      {(variant === 'added' || variant === 'removed') && (
        <span className={styles.marker} aria-hidden="true">
          {variant === 'added' ? '+' : '−'}
        </span>
      )}
      <span className={styles.lineText}>{children}</span>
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

  const renderTokens = (tokens: (typeof highlighted)[number]) =>
    tokens.map((token, index) => {
      const tokenClass = TOKEN_CLASS[token.kind];
      if (!tokenClass) return token.text;
      return (
        <span key={index} className={styles[tokenClass]}>
          {token.text}
        </span>
      );
    });

  return (
    <div
      role="group"
      aria-label={
        ariaLabel ?? (language === 'text' ? labels.code : labels.codeWithLanguage(language))
      }
      tabIndex={0}
      className={cx('tb-scroll-fade-x', styles.scroller, wrap && styles.wrap, className)}
      {...rest}
    >
      <pre className={styles.pre}>
        <code className={styles.code}>
          {highlighted.map((tokens, index) => (
            <CodeBlockLine
              key={index}
              variant={lines?.[index]?.variant}
              number={lineNumbers ? startLine + index : undefined}
            >
              {renderTokens(tokens)}
            </CodeBlockLine>
          ))}
        </code>
      </pre>
    </div>
  );
}
