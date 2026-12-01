import { useRef, useState, type MouseEventHandler } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  useDialogContext,
  type DialogContextValue,
  type DialogRole,
  type DialogSize,
} from './Dialog';
import { useDismiss } from '../../../lib/use-dismiss';

function Harness({
  role,
  closable,
  size,
}: {
  role?: DialogRole;
  closable?: boolean;
  size?: DialogSize;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>Открыть</DialogTrigger>
      <DialogContent role={role} closable={closable} size={size}>
        <DialogHeader>
          <DialogTitle>Заголовок</DialogTitle>
          <DialogDescription>Описание</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose>Готово</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const dialog = () => {
  const element = document.querySelector('dialog');
  if (!element) throw new Error('Диалог не отрендерен');
  return element;
};

function UnmountHarness() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>Открыть</DialogTrigger>
      {open && (
        <DialogContent>
          <DialogTitle>Заголовок</DialogTitle>
          <DialogClose>Готово</DialogClose>
        </DialogContent>
      )}
    </Dialog>
  );
}

function ClickHarness({
  onTriggerClick,
  onCloseClick,
}: {
  onTriggerClick?: MouseEventHandler<HTMLButtonElement>;
  onCloseClick?: MouseEventHandler<HTMLButtonElement>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger onClick={onTriggerClick}>Открыть</DialogTrigger>
      <DialogContent>
        <DialogTitle>Заголовок</DialogTitle>
        <DialogClose onClick={onCloseClick}>Готово</DialogClose>
      </DialogContent>
    </Dialog>
  );
}

function FormHarness() {
  const [open, setOpen] = useState(false);

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <input aria-label="Снаружи" />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger>Открыть</DialogTrigger>
        <DialogContent>
          <DialogTitle>Форма</DialogTitle>
          <input required aria-label="Внутри" />
        </DialogContent>
      </Dialog>
    </form>
  );
}

function DismissLayer({ open, onDismiss }: { open: boolean; onDismiss: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDismiss({ open, onDismiss, ref });
  return <div ref={ref}>Вложенный слой</div>;
}

function NestedLayerHarness() {
  const [open, setOpen] = useState(false);
  const [layerOpen, setLayerOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>Открыть</DialogTrigger>
      <DialogContent>
        <DialogTitle>Заголовок</DialogTitle>
        <button type="button" onClick={() => setLayerOpen(true)}>
          Открыть слой
        </button>
        <button type="button" onClick={() => setLayerOpen(false)}>
          Закрыть слой
        </button>
        <DismissLayer open={layerOpen} onDismiss={() => setLayerOpen(false)} />
        <DialogClose>Готово</DialogClose>
      </DialogContent>
    </Dialog>
  );
}

describe('Dialog', () => {
  it('opens from the trigger and names itself from the title and description', () => {
    render(<Harness />);

    expect(dialog().open).toBe(false);
    expect(dialog().getAttribute('role')).toBe('dialog');
    expect(dialog().getAttribute('aria-modal')).toBe('true');
    expect(dialog().getAttribute('data-size')).toBe('m');

    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    expect(dialog().open).toBe(true);
    expect(dialog().getAttribute('aria-labelledby')).toBe(
      screen.getByRole('heading', { name: 'Заголовок' }).id
    );
    expect(dialog().getAttribute('aria-describedby')).toBe(screen.getByText('Описание').id);
  });

  it('closes from the trigger, the close button and DialogClose', () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Открыть' });

    fireEvent.click(trigger);
    expect(dialog().open).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'Готово' }));
    expect(dialog().open).toBe(false);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(dialog().open).toBe(false);
  });

  it('returns focus to the element that opened it', () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Открыть' });

    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));

    expect(document.activeElement).toBe(trigger);
  });

  it('вызывает свой onClick и не отменяет им открытие и закрытие', () => {
    const onTriggerClick = vi.fn();
    const onCloseClick = vi.fn();
    render(<ClickHarness onTriggerClick={onTriggerClick} onCloseClick={onCloseClick} />);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    expect(onTriggerClick).toHaveBeenCalledTimes(1);
    expect(dialog().open).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Готово' }));
    expect(onCloseClick).toHaveBeenCalledTimes(1);
    expect(dialog().open).toBe(false);
  });

  it('уважает defaultPrevented из onClick потребителя', () => {
    render(<ClickHarness onTriggerClick={(event) => event.preventDefault()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    expect(dialog().open).toBe(false);
  });

  it('не держит required-поля закрытого диалога во внешней форме', () => {
    render(<FormHarness />);
    const form = document.querySelector('form');
    if (!form) throw new Error('Форма не отрендерена');

    expect(form.querySelector('input[required]')).toBeNull();

    const submit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submit);
    form.requestSubmit();
    expect(submit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    expect(form.querySelector('input[required]')).toBeTruthy();
  });

  it('держит значение контекста стабильным, когда пропсы Dialog не меняются', () => {
    const seen: DialogContextValue[] = [];
    const onOpenChange = () => undefined;

    function Probe() {
      seen.push(useDialogContext());
      return null;
    }

    const probe = <Probe />;

    function Root({ tick }: { tick: number }) {
      return (
        <Dialog open={tick >= 0} onOpenChange={onOpenChange}>
          {probe}
        </Dialog>
      );
    }

    const { rerender } = render(<Root tick={0} />);
    rerender(<Root tick={1} />);

    expect(seen).toHaveLength(1);
  });

  it('возвращает фокус, когда открытый DialogContent размонтирован', () => {
    render(<UnmountHarness />);
    const trigger = screen.getByRole('button', { name: 'Открыть' });

    trigger.focus();
    fireEvent.click(trigger);
    expect(dialog().open).toBe(true);

    const close = screen.getByRole('button', { name: 'Готово' });
    close.focus();
    fireEvent.click(close);

    expect(document.querySelector('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('восстанавливает фокус один раз при обычном закрытии', () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Открыть' });
    trigger.focus();
    const focusSpy = vi.spyOn(trigger, 'focus');

    fireEvent.click(trigger);
    const close = screen.getByRole('button', { name: 'Закрыть' });
    close.focus();
    fireEvent.click(close);

    expect(document.activeElement).toBe(trigger);
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('closes on a backdrop click and stays open on a content click', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    fireEvent.click(screen.getByRole('heading', { name: 'Заголовок' }));
    expect(dialog().open).toBe(true);

    fireEvent.click(dialog());
    expect(dialog().open).toBe(false);
  });

  it('closes on the native cancel event', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    fireEvent(dialog(), new Event('cancel'));

    expect(dialog().open).toBe(false);
  });

  it('не закрывает диалог по cancel, пока открыт вложенный dismiss-слой', () => {
    render(<NestedLayerHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    fireEvent.click(screen.getByRole('button', { name: 'Открыть слой' }));

    fireEvent(dialog(), new Event('cancel'));
    expect(dialog().open).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Закрыть слой' }));
    fireEvent(dialog(), new Event('cancel'));
    expect(dialog().open).toBe(false);
  });

  it('renders an alertdialog without the close button when closable is false', () => {
    render(<Harness role="alertdialog" closable={false} size="s" />);
    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    expect(dialog().getAttribute('role')).toBe('alertdialog');
    expect(dialog().getAttribute('data-size')).toBe('s');
    expect(screen.queryByRole('button', { name: 'Закрыть' })).toBeNull();
  });

  it('не закрывается по Escape и клику по backdrop, когда closable выключен', () => {
    render(<Harness closable={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));

    fireEvent(dialog(), new Event('cancel'));
    expect(dialog().open).toBe(true);

    fireEvent.click(dialog());
    expect(dialog().open).toBe(true);
  });

  it('закрывается по Escape и клику по backdrop, когда closable включён', () => {
    render(<Harness closable />);
    const trigger = screen.getByRole('button', { name: 'Открыть' });

    fireEvent.click(trigger);
    fireEvent(dialog(), new Event('cancel'));
    expect(dialog().open).toBe(false);

    fireEvent.click(trigger);
    fireEvent.click(dialog());
    expect(dialog().open).toBe(false);
  });

  it('блокирует прокрутку документа, пока открыт', () => {
    render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(document.body.style.overflow).toBe('');
  });

  it('снимает блокировку, когда открытый DialogContent размонтирован', () => {
    const { unmount } = render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    expect(document.body.style.overflow).toBe('hidden');

    unmount();
    expect(document.body.style.overflow).toBe('');
  });
});
