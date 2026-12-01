import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './PromptInput.module.css';
import { Icon } from '../ui/Icon';
import { Spinner } from '../ui/Display';
import { Text } from '../ui/Typography';
import { FileField } from '../ui/FileUpload/FileField';
import { cx } from '../../lib/cx';
import { partitionFiles } from '../../lib/file-accept';
import { formatBytes } from '../../lib/format-bytes';
import { useDomId } from '../../lib/use-id';
import { useLabels } from '../../lib/labels';

export type PromptInputStatus = 'ready' | 'submitted' | 'streaming' | 'error';

export interface PromptInputPayload {
  text: string;
  files: File[];
}

export interface PromptInputProps extends Omit<
  React.FormHTMLAttributes<HTMLFormElement>,
  'onSubmit'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: (payload: PromptInputPayload) => void;
  onStop?: () => void;
  status?: PromptInputStatus;
  placeholder?: string;
  disabled?: boolean;
  accept?: string;
  multiple?: boolean;
  maxFileSize?: number;
  hint?: string;
  actions?: ReactNode;
  id?: string;
  'aria-label'?: string;
}

const MAX_TEXTAREA_HEIGHT = 200;

export function PromptInput({
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  onStop,
  status = 'ready',
  placeholder,
  disabled = false,
  accept,
  multiple = true,
  maxFileSize,
  hint,
  actions,
  className,
  id,
  'aria-label': ariaLabel,
  ...rest
}: PromptInputProps) {
  const labels = useLabels();
  const resolvedPlaceholder = placeholder ?? labels.promptPlaceholder;
  const resolvedHint = hint ?? labels.promptHint;
  const resolvedLabel = ariaLabel ?? labels.promptLabel;
  const [inner, setInner] = useState(defaultValue);
  const [files, setFiles] = useState<File[]>([]);
  const [rejection, setRejection] = useState<string | null>(null);
  const controlled = value !== undefined;
  const text = controlled ? value : inner;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitLock = useRef(false);
  const generatedId = useDomId();
  const inputId = id ?? `prompt-${generatedId}`;
  const hintId = `${inputId}-hint`;

  const update = (next: string) => {
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = 'auto';
    const next = `${Math.min(element.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
    if (element.style.height !== next) element.style.height = next;
  }, [text]);

  useEffect(() => {
    submitLock.current = false;
  }, [text, status]);

  const blocked = status === 'streaming' || status === 'submitted';
  const canSend = text.trim().length > 0 && !blocked && !disabled;

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled || blocked || submitLock.current) return;
    submitLock.current = true;
    onSubmit?.({ text: trimmed, files });
    update('');
    setFiles([]);
  };

  const addFiles = (list: File[]) => {
    const { accepted, oversized, mistyped } = partitionFiles(list, accept, maxFileSize);
    const lastOversized = oversized.at(-1);
    const lastMistyped = mistyped.at(-1);
    let rejected: string | null = null;
    if (lastOversized && maxFileSize !== undefined) {
      rejected = labels.fileTooLarge(lastOversized.name, formatBytes(maxFileSize));
    } else if (lastMistyped) {
      rejected = labels.fileWrongType(lastMistyped.name);
    }
    setRejection(rejected);
    if (accepted.length > 0) setFiles((current) => [...current, ...accepted]);
  };

  return (
    <form
      ref={formRef}
      className={cx(styles.form, className)}
      {...rest}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <fieldset className={styles.group} disabled={disabled}>
        {files.length > 0 && (
          <div className={styles.attachments}>
            {files.map((file, index) => (
              <span className={styles.attachment} key={`${file.name}-${index}`}>
                <Icon name="file" size={14} />
                <Text as="span" size="xs" tone="secondary" className={styles.attachmentName}>
                  {file.name}
                </Text>
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={labels.removeAttachment(file.name)}
                  onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                >
                  <Icon name="close" size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          id={inputId}
          className={styles.textarea}
          value={text}
          placeholder={resolvedPlaceholder}
          aria-label={resolvedLabel}
          aria-describedby={resolvedHint ? hintId : undefined}
          aria-keyshortcuts="Enter"
          disabled={disabled}
          rows={1}
          onChange={(event) => update(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            if (event.repeat) return;
            formRef.current?.requestSubmit();
          }}
        />

        <div className={styles.toolbar}>
          <div className={styles.tools}>
            {actions}
            <FileField
              accept={accept}
              multiple={multiple}
              disabled={disabled}
              className={styles.attachButton}
              inputClassName={styles.fileInput}
              inputProps={{ 'aria-label': labels.attachFiles }}
              onFiles={addFiles}
            >
              <Icon name="paperclip" size={20} />
            </FileField>
          </div>

          {(rejection || resolvedHint) && (
            <Text
              as="span"
              id={hintId}
              size="xs"
              tone="muted"
              role={rejection ? 'alert' : undefined}
              className={styles.status}
            >
              {rejection ?? resolvedHint}
            </Text>
          )}

          {status === 'streaming' && onStop ? (
            <button
              type="button"
              className={cx(styles.send, styles.stop)}
              aria-label={labels.stopResponse}
              onClick={onStop}
            >
              <Icon name="square" size={16} />
            </button>
          ) : (
            <button
              type="submit"
              className={styles.send}
              aria-label={labels.sendMessage}
              disabled={!canSend}
            >
              {status === 'submitted' ? <Spinner size={16} /> : <Icon name="arrowUp" size={20} />}
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
