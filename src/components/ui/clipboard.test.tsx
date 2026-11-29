import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useCopy } from './clipboard';

function CopyButton({ value }: { value: string }) {
  const { copied, copy } = useCopy(value);
  return <button onClick={copy}>{copied ? 'Скопировано' : 'Скопировать'}</button>;
}

function ExplicitTextButton() {
  const { copy } = useCopy();
  return <button onClick={() => void copy('explicit')}>Скопировать</button>;
}

const writeText = vi.fn();
let execCommand: ReturnType<typeof vi.fn>;

beforeEach(() => {
  writeText.mockReset();
  execCommand = vi.fn(() => false);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
  Object.defineProperty(document, 'execCommand', {
    value: execCommand,
    configurable: true,
  });
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

async function click() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
  });
}

describe('useCopy', () => {
  it('marks the button as copied and resets after the delay', async () => {
    writeText.mockResolvedValue(undefined);
    render(<CopyButton value="hello" />);

    await click();
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(screen.getByRole('button').textContent).toBe('Скопировано');

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('button').textContent).toBe('Скопировать');
  });

  it('copies text passed directly to copy without a hook argument', async () => {
    writeText.mockResolvedValue(undefined);
    render(<ExplicitTextButton />);

    await click();
    expect(writeText).toHaveBeenCalledWith('explicit');
  });

  it('falls back to execCommand when the clipboard API rejects', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    execCommand.mockReturnValue(true);
    render(<CopyButton value="hello" />);

    await click();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(screen.getByRole('button').textContent).toBe('Скопировано');
  });

  it('stays unchanged when both paths fail', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    render(<CopyButton value="hello" />);

    await click();
    expect(screen.getByRole('button').textContent).toBe('Скопировать');
  });

  it('uses the fallback when the clipboard API is unavailable', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    execCommand.mockReturnValue(true);
    render(<CopyButton value="hello" />);

    await click();
    expect(writeText).not.toHaveBeenCalled();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(screen.getByRole('button').textContent).toBe('Скопировано');
  });

  it('survives execCommand throwing and cleans up the textarea', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    execCommand.mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<CopyButton value="hello" />);

    await click();
    expect(screen.getByRole('button').textContent).toBe('Скопировать');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('restores focus after the fallback copy', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    execCommand.mockReturnValue(true);
    render(<CopyButton value="hello" />);

    const button = screen.getByRole('button');
    button.focus();
    await click();
    expect(document.activeElement).toBe(button);
  });

  it('ignores a copy that resolves after unmount', async () => {
    let resolveWrite: (() => void) | undefined;
    writeText.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve;
        })
    );
    const { unmount } = render(<CopyButton value="hello" />);

    fireEvent.click(screen.getByRole('button'));
    unmount();

    await act(async () => {
      resolveWrite?.();
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith('hello');
  });
});
