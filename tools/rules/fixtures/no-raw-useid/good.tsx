import { useDomId } from '../../../../src/lib/use-id';

export function Field({ label }: { label: string }) {
  const id = useDomId();
  return (
    <label htmlFor={id}>
      {label}
      <input id={id} aria-describedby={`${id}-hint`} />
    </label>
  );
}
