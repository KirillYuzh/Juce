import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PromptInput } from './prompt-input';

const type = (value: string) =>
  fireEvent.change(screen.getByLabelText('Сообщение ассистенту'), { target: { value } });

const pressEnter = () =>
  fireEvent.keyDown(screen.getByLabelText('Сообщение ассистенту'), { key: 'Enter' });

describe('PromptInput', () => {
  it('blocks Enter while streaming', () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} onStop={() => {}} status="streaming" />);

    type('Второй вопрос');
    expect(screen.getByLabelText('Остановить ответ')).toBeTruthy();
    expect(screen.queryByLabelText('Отправить сообщение')).toBeNull();

    pressEnter();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('blocks Enter and disables the send button while submitted', () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} status="submitted" />);

    type('Вопрос');
    const button = screen.getByLabelText('Отправить сообщение') as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    pressEnter();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('hides the stop button when there is no onStop', () => {
    render(<PromptInput status="streaming" />);

    expect(screen.queryByLabelText('Остановить ответ')).toBeNull();
    expect(screen.getByLabelText('Отправить сообщение')).toBeTruthy();
  });

  it('keeps stop outside a disabled fieldset and active when disabled', () => {
    const onStop = vi.fn();
    render(<PromptInput disabled status="streaming" onStop={onStop} />);

    const field = screen.getByLabelText('Сообщение ассистенту') as HTMLTextAreaElement;
    expect(field.closest('fieldset')?.hasAttribute('disabled')).toBe(false);
    expect(field.disabled).toBe(true);

    const stop = screen.getByLabelText('Остановить ответ') as HTMLButtonElement;
    expect(stop.disabled).toBe(false);
    fireEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('ignores Enter while an IME composition is active', () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} />);
    const field = screen.getByLabelText('Сообщение ассистенту');

    type('Вопрос');
    fireEvent.compositionStart(field);
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.compositionEnd(field);
    fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 });
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onSubmit).toHaveBeenCalledWith({ text: 'Вопрос', files: [] });
  });

  it('submits once when ready', () => {
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} />);

    type('Вопрос');
    pressEnter();
    expect(onSubmit).toHaveBeenCalledWith({ text: 'Вопрос', files: [] });
  });

  it('ignores repeated Enter keydowns until the value changes', () => {
    const onSubmit = vi.fn();
    render(<PromptInput value="Вопрос" onSubmit={onSubmit} />);

    pressEnter();
    fireEvent.keyDown(screen.getByLabelText('Сообщение ассистенту'), {
      key: 'Enter',
      repeat: true,
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('blocks a second submit until the value changes', () => {
    const onSubmit = vi.fn();
    render(<PromptInput value="Вопрос" onSubmit={onSubmit} />);

    pressEnter();
    pressEnter();

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('asks the parent to clear the value in controlled mode', () => {
    const onSubmit = vi.fn();
    const onValueChange = vi.fn();
    render(<PromptInput value="Вопрос" onValueChange={onValueChange} onSubmit={onSubmit} />);

    pressEnter();

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('');
  });

  it('submits the same text again after the value changes', () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<PromptInput value="Вопрос" onSubmit={onSubmit} />);

    pressEnter();
    rerender(<PromptInput value="" onSubmit={onSubmit} />);
    rerender(<PromptInput value="Вопрос" onSubmit={onSubmit} />);
    pressEnter();

    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it('keeps stop active while the input is disabled', () => {
    const onStop = vi.fn();
    render(<PromptInput disabled status="streaming" onStop={onStop} />);

    const field = screen.getByLabelText('Сообщение ассистенту') as HTMLTextAreaElement;
    expect(field.disabled).toBe(true);

    const stop = screen.getByLabelText('Остановить ответ') as HTMLButtonElement;
    expect(stop.disabled).toBe(false);
    fireEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('blocks sending while disabled', () => {
    const onSubmit = vi.fn();
    render(<PromptInput disabled onSubmit={onSubmit} defaultValue="Вопрос" />);

    const button = screen.getByLabelText('Отправить сообщение') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    pressEnter();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('links the hint to the field', () => {
    render(<PromptInput />);
    const field = screen.getByLabelText('Сообщение ассистенту');
    const describedBy = field.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy ?? '')?.textContent).toBe(
      'Enter — отправить, Shift+Enter — новая строка'
    );
  });

  it('rejects a file above maxFileSize', () => {
    render(<PromptInput maxFileSize={3} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [new File(['abcd'], 'big.txt', { type: 'text/plain' })] },
    });

    expect(screen.getByRole('alert').textContent).toBe('Файл «big.txt» больше 3 Б');
    expect(screen.queryByText('big.txt')).toBeNull();
  });

  it('re-attaches the same file after the attachment is removed', () => {
    render(<PromptInput />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const resetValue = vi.fn();
    Object.defineProperty(input, 'value', { configurable: true, get: () => '', set: resetValue });
    const file = new File(['ok'], 'note.txt', { type: 'text/plain' });

    fireEvent.change(input, { target: { files: [file] } });
    expect(screen.getByText('note.txt')).toBeTruthy();
    expect(resetValue).toHaveBeenCalledWith('');

    fireEvent.click(screen.getByLabelText('Убрать файл note.txt'));
    expect(screen.queryByText('note.txt')).toBeNull();

    fireEvent.change(input, { target: { files: [file] } });
    expect(screen.getByText('note.txt')).toBeTruthy();
    expect(resetValue).toHaveBeenCalledTimes(2);
  });

  it('renders one attach control when files are attached', () => {
    render(<PromptInput />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [new File(['ok'], 'note.txt', { type: 'text/plain' })] },
    });

    expect(screen.getByText('note.txt')).toBeTruthy();
    expect(document.querySelectorAll('input[type="file"]')).toHaveLength(1);
    expect(screen.getAllByLabelText('Прикрепить файлы')).toHaveLength(1);
  });

  it('rejects a file outside accept', () => {
    render(<PromptInput accept="image/*" />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, {
      target: { files: [new File(['x'], 'note.txt', { type: 'text/plain' })] },
    });

    expect(screen.getByRole('alert').textContent).toBe('Файл «note.txt» не подходит по типу');
    expect(screen.queryByText('note.txt')).toBeNull();
  });
});
