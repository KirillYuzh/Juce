import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../ui/button';
import { Icon } from '../ui/icon';
import { Spinner } from '../ui/spinner';
import { Text } from '../ui/text';
import { FileField } from '../ui/file-field';
import { cn } from '../../lib/cn';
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
  const composing = useRef(false);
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
      data-slot="prompt-input"
      className={cn('w-full', className)}
      {...rest}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <fieldset
        className={cn(
          'group m-0 flex min-w-0 cursor-text flex-col overflow-hidden rounded-popover border-0 bg-surface p-0 inset-ring-1 inset-ring-border-control transition-[box-shadow] duration-fast focus-within:inset-ring-2 focus-within:inset-ring-ring',
          disabled && 'cursor-default'
        )}
      >
        {files.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-3 pt-3">
            {files.map((file, index) => (
              <span
                className="inline-flex max-w-60 items-center gap-1.5 rounded-xs bg-secondary-soft py-1 pr-1.5 pl-2 text-muted-foreground"
                key={`${file.name}-${index}`}
              >
                <Icon name="file" size={14} />
                <Text as="span" size="xs" tone="secondary" className="truncate">
                  {file.name}
                </Text>
                <Button
                  type="button"
                  variant="ghost"
                  size="s"
                  className="size-6 flex-none rounded-circle px-0 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  aria-label={labels.removeAttachment(file.name)}
                  disabled={disabled}
                  onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                >
                  <Icon name="close" size={12} />
                </Button>
              </span>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          id={inputId}
          className="max-h-50 min-h-13 w-full resize-none border-0 bg-transparent px-4 pt-3.5 pb-1.5 font-text text-m font-normal text-foreground outline-none placeholder:text-faint-foreground"
          value={text}
          placeholder={resolvedPlaceholder}
          aria-label={resolvedLabel}
          aria-describedby={resolvedHint ? hintId : undefined}
          aria-keyshortcuts="Enter"
          disabled={disabled}
          rows={1}
          onChange={(event) => update(event.target.value)}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={() => {
            composing.current = false;
          }}
          onKeyDown={(event) => {
            if (
              event.key !== 'Enter' ||
              event.shiftKey ||
              event.nativeEvent.isComposing ||
              composing.current ||
              event.keyCode === 229
            )
              return;
            event.preventDefault();
            if (event.repeat) return;
            formRef.current?.requestSubmit();
          }}
        />

        <div className="flex items-center gap-2 pt-1.5 pr-2 pb-2 pl-3">
          <div className="flex min-w-0 items-center gap-1">
            {actions}
            <FileField
              accept={accept}
              multiple={multiple}
              disabled={disabled}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-circle text-muted-foreground transition-[background-color,color] duration-fast hover:bg-gray-100 hover:text-foreground peer-focus-visible:focus-outline peer-disabled:pointer-events-none peer-disabled:opacity-35"
              inputClassName="peer absolute size-px opacity-0 pointer-events-none"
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
              className="ml-auto tracking-wide"
            >
              {rejection ?? resolvedHint}
            </Text>
          )}

          {status === 'streaming' && onStop ? (
            <Button
              type="button"
              variant="accent"
              size="s"
              className="size-9 flex-none rounded-circle px-0"
              aria-label={labels.stopResponse}
              onClick={onStop}
            >
              <Icon name="square" size={16} />
            </Button>
          ) : (
            <Button
              type="submit"
              variant="primary"
              size="s"
              className="size-9 flex-none rounded-circle px-0 disabled:opacity-35"
              aria-label={labels.sendMessage}
              disabled={!canSend}
            >
              {status === 'submitted' ? <Spinner size={16} /> : <Icon name="arrowUp" size={20} />}
            </Button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
