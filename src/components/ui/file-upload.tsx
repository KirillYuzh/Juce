import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { partitionFiles } from '../../lib/file-accept';
import { formatBytes } from '../../lib/format-bytes';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';
import { Icon } from './icon';
import { IconButton } from './icon-button';
import { FileField } from './file-field';
import type { InputSize } from './field';

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'size'> {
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

const ZONE_SIZE: Record<InputSize, string> = {
  s: 'px-3 py-4',
  m: 'px-6 py-8',
  l: 'px-8 py-10',
};

const ICON_BOX_SIZE: Record<InputSize, string> = {
  s: 'size-10',
  m: 'size-14',
  l: 'size-16',
};

const LABEL_SIZE: Record<InputSize, string> = {
  s: 'text-s',
  m: 'text-m',
  l: 'text-l',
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
  const noteSize = size === 's' ? 'text-xs' : 'text-s';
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
    <div
      data-slot="file-upload"
      className={cn('relative flex min-w-0 flex-col gap-2', className)}
      {...rest}
    >
      <FileField
        accept={accept}
        name={name}
        multiple={multiple}
        disabled={disabled}
        inputClassName="peer pointer-events-none absolute size-px opacity-0"
        inputProps={{
          'aria-labelledby': labelId,
          'aria-describedby': describedBy,
          'aria-invalid': isError || undefined,
        }}
        onFiles={acceptFiles}
        className={cn(
          'flex w-full cursor-pointer flex-col items-center gap-1 rounded-surface border border-dashed border-border-strong bg-muted text-center text-foreground transition-[background-color,border-color] duration-fast ease-standard peer-focus-visible:focus-outline',
          ZONE_SIZE[size],
          !isError && 'hover:border-primary',
          dragging && 'border-primary bg-subtle',
          isError && 'border-error',
          disabled && 'cursor-default opacity-50'
        )}
        data-dragging={dragging || undefined}
        data-disabled={disabled || undefined}
        data-invalid={isError || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          if (disabled) return;
          setDragging(true);
        }}
        onDragLeave={(event) => {
          const next = event.relatedTarget;
          if (!(next instanceof Node && event.currentTarget.contains(next))) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (disabled) return;
          setDragging(false);
          acceptFiles(Array.from(event.dataTransfer.files));
        }}
      >
        <span
          className={cn(
            'mb-2 inline-flex items-center justify-center rounded-pill bg-accent-soft text-accent-text',
            ICON_BOX_SIZE[size]
          )}
        >
          <Icon name="upload" size={size === 'l' ? 32 : size === 's' ? 20 : 28} />
        </span>
        <span
          id={labelId}
          className={cn('font-text font-medium text-foreground', LABEL_SIZE[labelSize])}
        >
          {label ?? labels.uploadPrompt}
        </span>
        <span id={formatsId} className={cn('font-text text-faint-foreground', noteSize)}>
          {formats ?? formatAccept(accept, labels.anyFiles)}
          {maxSize !== undefined ? ` · до ${formatBytes(maxSize)}` : null}
        </span>
        {hint ? (
          <span id={hintId} className={cn('font-text text-muted-foreground', noteSize)}>
            {hint}
          </span>
        ) : null}
      </FileField>

      {value && value.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {value.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className="flex items-center justify-between gap-2 rounded-tb-control bg-muted py-1.5 pe-1.5 ps-3"
            >
              <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap font-text text-s text-foreground">
                {file.name}
              </span>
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
        <span id={errorId} role="alert" className="font-text text-s text-error-text">
          {shownError}
        </span>
      ) : null}
    </div>
  );
}
