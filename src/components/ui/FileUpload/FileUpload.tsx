import { useState, type ReactNode } from 'react';
import styles from './FileUpload.module.css';
import { FileField } from './FileField';
import { Icon } from '../Icon';
import { IconButton } from '../Button';
import { Text } from '../Typography/Typography';
import { cx } from '../../../lib/cx';
import { partitionFiles } from '../../../lib/file-accept';
import { formatBytes } from '../../../lib/format-bytes';
import { useDomId } from '../../../lib/use-id';
import { useLabels } from '../../../lib/labels';
import type { InputSize } from '../Fields';

export interface FileUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'> {
  accept?: string;
  name?: string;
  multiple?: boolean;
  disabled?: boolean;
  size?: InputSize;
  label?: ReactNode;
  formats?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Файлы больше maxSize отбрасываются; onFiles вызывается только при оставшихся файлах. */
  maxSize?: number;
  value?: File[];
  onFiles: (files: File[]) => void;
  onRemove?: (file: File) => void;
}

const MIME_FORMATS: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/png': 'PNG',
  'image/jpeg': 'JPG',
};

function formatToken(raw: string) {
  const token = raw.trim().toLowerCase();
  if (token === '*/*') return '';
  if (token.startsWith('.')) return token.slice(1).toUpperCase();
  const known = MIME_FORMATS[token];
  if (known) return known;
  const slash = token.indexOf('/');
  if (slash === -1) return token.toUpperCase();
  const type = token.slice(0, slash);
  const subtype = token.slice(slash + 1);
  if (subtype === '*') return type.charAt(0).toUpperCase() + type.slice(1);
  return subtype.toUpperCase();
}

function formatAccept(accept: string | undefined, fallback: string) {
  if (!accept) return fallback;
  const tokens = accept.split(',').map(formatToken).filter(Boolean);
  return tokens.length > 0 ? tokens.join(', ') : fallback;
}

export function FileUpload({
  accept,
  name,
  multiple = false,
  disabled = false,
  size = 'm',
  label,
  formats,
  hint,
  error,
  maxSize,
  value,
  onFiles,
  onRemove,
  className,
  ...rest
}: FileUploadProps) {
  const labels = useLabels();
  const generated = useDomId();
  const [dragging, setDragging] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);

  const labelId = `${generated}-label`;
  const formatsId = `${generated}-formats`;
  const hintId = `${generated}-hint`;
  const errorId = `${generated}-error`;
  const labelSize = size;
  const noteSize = size === 's' ? 'xs' : 's';
  const shownError = error ?? rejection;
  const isError = Boolean(shownError);
  const describedBy = [formatsId, hint ? hintId : null, shownError ? errorId : null]
    .filter((value): value is string => value !== null)
    .join(' ');

  const acceptFiles = (files: File[]) => {
    const { accepted, oversized, mistyped } = partitionFiles(files, accept, maxSize);
    const picked = multiple ? accepted : accepted.slice(0, 1);

    setRejection(
      [
        oversized.length > 0 && maxSize !== undefined
          ? labels.uploadTooLarge(
              formatBytes(maxSize),
              oversized.map((file) => file.name).join(', ')
            )
          : null,
        mistyped.length > 0
          ? labels.uploadWrongType(mistyped.map((file) => file.name).join(', '))
          : null,
      ]
        .filter(Boolean)
        .join('. ') || null
    );

    if (picked.length > 0) onFiles(picked);
  };

  return (
    <div className={cx(styles.root, className)} {...rest}>
      <FileField
        accept={accept}
        name={name}
        multiple={multiple}
        disabled={disabled}
        inputClassName={styles.input}
        inputProps={{
          'aria-labelledby': labelId,
          'aria-describedby': describedBy,
          'aria-invalid': isError || undefined,
        }}
        onFiles={acceptFiles}
        className={cx(styles.zone, styles[`zone-${size}`])}
        data-dragging={dragging || undefined}
        data-disabled={disabled || undefined}
        data-invalid={isError || undefined}
        onDragOver={(event) => {
          if (disabled) return;
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          const next = event.relatedTarget;
          if (!(next instanceof Node && event.currentTarget.contains(next))) setDragging(false);
        }}
        onDrop={(event) => {
          if (disabled) return;
          event.preventDefault();
          setDragging(false);
          acceptFiles(Array.from(event.dataTransfer.files));
        }}
      >
        <span className={styles.zoneIcon}>
          <Icon name="upload" size={size === 'l' ? 32 : size === 's' ? 20 : 28} />
        </span>
        <Text as="span" id={labelId} size={labelSize} weight="medium">
          {label ?? labels.uploadPrompt}
        </Text>
        <Text as="span" id={formatsId} size={noteSize} tone="muted">
          {formats ?? formatAccept(accept, labels.anyFiles)}
          {maxSize !== undefined ? ` · до ${formatBytes(maxSize)}` : null}
        </Text>
        {hint ? (
          <Text as="span" id={hintId} size={noteSize} tone="secondary">
            {hint}
          </Text>
        ) : null}
      </FileField>

      {value && value.length > 0 ? (
        <ul className={styles.fileList}>
          {value.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className={styles.fileItem}
            >
              <span className={styles.fileName}>{file.name}</span>
              {onRemove ? (
                <IconButton
                  icon="close"
                  label={labels.removeFile(file.name)}
                  size="xs"
                  variant="plain"
                  onClick={() => onRemove(file)}
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {shownError ? (
        <Text as="span" id={errorId} size="s" tone="error" role="alert">
          {shownError}
        </Text>
      ) : null}
    </div>
  );
}
