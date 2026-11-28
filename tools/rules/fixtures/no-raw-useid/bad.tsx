import { useId } from 'react';

export function Field({ label }: { label: string }) {
  const id = useId();
  return (
    <label htmlFor={id}>
      {label}
      <input id={id} aria-describedby={`${id}-hint`} />
    </label>
  );
}
