import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AlertDialog } from './alert-dialog';

function Harness({
  onConfirm,
  onOpenChange,
  confirmLabel,
  cancelLabel,
}: {
  onConfirm: () => void;
  onOpenChange?: (open: boolean) => void;
  confirmLabel?: string;
  cancelLabel?: string;
}) {
  const [open, setOpen] = useState(true);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
      }}
      title="Удалить чат?"
      description="История удалится без возможности восстановления."
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      onConfirm={onConfirm}
    />
  );
}

const dialog = () => {
  const element = document.querySelector('dialog');
  if (!element) throw new Error('Диалог не отрендерен');
  return element;
};

describe('AlertDialog', () => {
  it('показывает alertdialog с заголовком и описанием без кнопки закрытия', () => {
    render(<Harness onConfirm={vi.fn()} />);

    const element = dialog();
    expect(element.getAttribute('role')).toBe('alertdialog');
    expect(element.getAttribute('aria-modal')).toBe('true');
    expect(screen.getByRole('heading', { name: 'Удалить чат?' })).toBeTruthy();
    expect(
      screen.getByText('История удалится без возможности восстановления.')
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Закрыть' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Отмена' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Подтвердить' })).toBeTruthy();
  });

  it('подтверждение вызывает onConfirm и закрывает диалог', () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(<Harness onConfirm={onConfirm} onOpenChange={onOpenChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Подтвердить' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('heading', { name: 'Удалить чат?' })).toBeNull();
  });

  it('отмена закрывает диалог без onConfirm и берёт свои подписи', () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Harness
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
        confirmLabel="Удалить"
        cancelLabel="Оставить"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Оставить' }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('heading', { name: 'Удалить чат?' })).toBeNull();
  });

  it('не закрывается по Escape', () => {
    const onOpenChange = vi.fn();
    render(<Harness onConfirm={vi.fn()} onOpenChange={onOpenChange} />);

    fireEvent(dialog(), new Event('cancel'));

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Удалить чат?' })).toBeTruthy();
  });
});
