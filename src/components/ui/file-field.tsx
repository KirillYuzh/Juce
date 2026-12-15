import type { ComponentProps, ReactNode } from 'react';
import { useDomId } from '../../lib/use-id';

type InputProps = Omit<
  ComponentProps<'input'>,
  'type' | 'id' | 'className' | 'accept' | 'multiple' | 'disabled' | 'value' | 'onChange'
>;

export interface FileFieldProps extends Omit<ComponentProps<'label'>, 'htmlFor' | 'children'> {
  accept?: string;
  name?: string;
  multiple?: boolean;
  disabled?: boolean;
  inputClassName?: string;
  inputProps?: InputProps;
  onFiles: (files: File[]) => void;
  children: ReactNode;
}

/**
 * Нативный механизм выбора файла: скрытый `<input type="file">` и `<label htmlFor>` рядом.
 * Видимая часть — это label, поэтому клик, фокус и disabled идут через input.
 */
export function FileField({
  accept,
  name,
  multiple = false,
  disabled = false,
  inputClassName,
  inputProps,
  onFiles,
  children,
  ...labelProps
}: FileFieldProps) {
  const id = useDomId();

  return (
    <>
      <input
        id={id}
        type="file"
        accept={accept}
        name={name}
        multiple={multiple}
        disabled={disabled}
        className={inputClassName}
        {...inputProps}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          if (files.length > 0) onFiles(files);
        }}
      />
      <label data-slot="file-field" htmlFor={id} {...labelProps}>
        {children}
      </label>
    </>
  );
}
