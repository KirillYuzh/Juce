import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AlertDialog } from './alert-dialog';
import { Button } from './button';

const meta = {
  title: 'Primitives/Alert dialog',
  component: AlertDialog,
} satisfies Meta<typeof AlertDialog>;

export default meta;
type Story = StoryObj;

function AlertDialogExample() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('ничего');

  return (
    <div className="grid justify-items-start gap-4">
      <Button onClick={() => setOpen(true)}>Удалить чат</Button>
      <p className="m-0 font-text text-m text-foreground">Результат: {result}</p>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Удалить чат «Утечка горутины»?"
        description="История переписки удалится без возможности восстановления."
        cancelLabel="Оставить"
        confirmLabel="Удалить"
        onConfirm={() => setResult('удалён')}
      />
    </div>
  );
}

export const Default: Story = {
  render: () => <AlertDialogExample />,
  parameters: {
    docs: {
      source: {
        code: `<AlertDialog
  open={open}
  onOpenChange={setOpen}
  title="Удалить чат «Утечка горутины»?"
  description="История переписки удалится без возможности восстановления."
  cancelLabel="Оставить"
  confirmLabel="Удалить"
  onConfirm={handleConfirm}
/>`,
      },
    },
  },
};
