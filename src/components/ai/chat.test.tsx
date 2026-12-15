import type { ComponentProps } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Chat, type ChatMessage } from './chat';
import { MessageScroller } from './message-scroller';
import type { MessageReactionsProps } from './message-reactions';

const { messageContentSpy, reactionsSpy } = vi.hoisted(() => ({
  messageContentSpy: vi.fn(),
  reactionsSpy: vi.fn(),
}));

vi.mock('./message', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./message')>();
  return {
    ...actual,
    MessageContent: (props: ComponentProps<typeof actual.MessageContent>) => {
      messageContentSpy();
      return <actual.MessageContent {...props} />;
    },
  };
});

vi.mock('./message-reactions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./message-reactions')>();
  function SpyReactions(props: MessageReactionsProps) {
    reactionsSpy(props);
    return actual.MessageReactions(props);
  }
  return {
    ...actual,
    MessageReactions: SpyReactions,
  };
});

const message: ChatMessage = {
  id: 'a1',
  role: 'assistant',
  content: 'Ответ без деталей',
  reasoning: 'Проверяю контекст',
  reasoningDuration: 2,
  sources: [{ url: 'https://go.dev/', title: 'go.dev' }],
};

const noop = () => {};

describe('Chat', () => {
  it('hides author, reasoning and sources by default', () => {
    render(<Chat title="Ассистент" messages={[message]} onSend={noop} />);
    expect(screen.queryByText('Джупсик')).toBeNull();
    expect(screen.queryByText('Размышления')).toBeNull();
    expect(screen.queryByText(/Использовано/)).toBeNull();
    expect(screen.getByText('Ответ без деталей')).toBeTruthy();
  });

  it('shows them when the flags are set', () => {
    render(
      <Chat
        title="Ассистент"
        messages={[message]}
        onSend={noop}
        showAuthor
        showReasoning
        showSources
        authorName="Джупсик"
      />
    );
    expect(screen.getByText('Джупсик')).toBeTruthy();
    expect(screen.getByText('Размышления')).toBeTruthy();
    expect(screen.getByText('Использовано 1 источник')).toBeTruthy();
  });

  it('hides actions while the answer is streaming', () => {
    render(
      <Chat
        messages={[{ id: 's1', role: 'assistant', content: 'Печатаю', streaming: true }]}
        onSend={noop}
        onRetry={noop}
      />
    );
    expect(screen.queryByLabelText('Скопировать ответ')).toBeNull();
    expect(screen.queryByLabelText('Повторить ответ')).toBeNull();
  });

  it('keeps only retry for an error and announces it', () => {
    render(
      <Chat
        messages={[
          { id: 'e1', role: 'assistant', content: '', error: true, errorText: 'Остановлено' },
        ]}
        onSend={noop}
        onRetry={noop}
      />
    );
    expect(screen.getByRole('alert').textContent).toBe('Остановлено');
    expect(screen.getByLabelText('Повторить ответ')).toBeTruthy();
    expect(screen.queryByLabelText('Скопировать ответ')).toBeNull();
  });

  it('shows skeleton bars instead of an empty streaming answer', () => {
    const { container } = render(
      <Chat messages={[{ id: 'p1', role: 'assistant', streaming: true }]} onSend={noop} />
    );

    const pending = screen.getByRole('status');
    expect(pending.getAttribute('aria-label')).toBe('Ответ готовится');
    expect(pending.querySelectorAll('.tb-motion-decorative')).toHaveLength(3);
    expect(container.textContent).not.toContain('Думаю');
  });

  it('replaces the whole header when a header node is passed', () => {
    render(
      <Chat
        messages={[]}
        onSend={noop}
        title="Заголовок"
        subtitle="Подзаголовок"
        header={
          <div>
            <span>Свой заголовок</span>
          </div>
        }
      />
    );

    expect(screen.getByText('Свой заголовок')).toBeTruthy();
    expect(screen.queryByText('Заголовок')).toBeNull();
    expect(screen.queryByText('Подзаголовок')).toBeNull();
  });

  it('renders the title as a heading of the requested level', () => {
    const { rerender } = render(<Chat title="Ассистент" messages={[]} onSend={noop} />);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Ассистент');

    rerender(<Chat title="Ассистент" titleLevel={3} messages={[]} onSend={noop} />);
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Ассистент');
  });

  it('marks every message as an article named after its author', () => {
    render(
      <Chat
        title="Ассистент"
        authorName="Джупсик"
        messages={[
          { id: 'u1', role: 'user', content: 'Вопрос' },
          { id: 'a1', role: 'assistant', content: 'Ответ' },
        ]}
        onSend={noop}
      />
    );
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('article', { name: 'Ваше сообщение' })).toBeTruthy();
    expect(screen.getByRole('article', { name: 'Джупсик' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Ассистент' })).toBeTruthy();
  });

  it('names the assistant without product copy', () => {
    render(<Chat messages={[{ id: 'a1', role: 'assistant', content: 'Ответ' }]} onSend={noop} />);
    expect(screen.getByRole('article', { name: 'Ответ ассистента' })).toBeTruthy();
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('marks the log busy while streaming and clears it afterwards', () => {
    const { rerender } = render(
      <Chat
        messages={[{ id: 'a1', role: 'assistant', content: 'Печатаю', streaming: true }]}
        onSend={noop}
      />
    );
    expect(screen.getByRole('log').getAttribute('aria-busy')).toBe('true');

    rerender(
      <Chat messages={[{ id: 'a1', role: 'assistant', content: 'Готово' }]} onSend={noop} />
    );
    expect(screen.getByRole('log').hasAttribute('aria-busy')).toBe(false);
  });

  it('shows retry only on the last message and passes its id', () => {
    const onRetry = vi.fn();
    render(
      <Chat
        messages={[
          { id: 'a1', role: 'assistant', content: 'Первый' },
          { id: 'a2', role: 'assistant', content: 'Второй' },
        ]}
        onSend={noop}
        onRetry={onRetry}
      />
    );
    const retryButtons = screen.getAllByLabelText('Повторить ответ');
    expect(retryButtons).toHaveLength(1);
    fireEvent.click(retryButtons[0]);
    expect(onRetry).toHaveBeenCalledWith('a2');
  });

  it('offers retry only on the last message when the thread ends with a question', () => {
    render(
      <Chat
        messages={[
          { id: 'a1', role: 'assistant', content: 'Первый' },
          { id: 'u1', role: 'user', content: 'Ещё' },
          { id: 'a2', role: 'assistant', content: 'Второй' },
        ]}
        onSend={noop}
        onRetry={noop}
      />
    );
    expect(screen.getAllByLabelText('Повторить ответ')).toHaveLength(1);
  });

  it('calls retry with the message id', () => {
    const onRetry = vi.fn();
    render(
      <Chat
        messages={[{ id: 'a1', role: 'assistant', content: 'Ответ' }]}
        onSend={noop}
        onRetry={onRetry}
      />
    );
    fireEvent.click(screen.getByLabelText('Повторить ответ'));
    expect(onRetry).toHaveBeenCalledWith('a1');
  });

  it('renders extra instead of markdown and without a streaming caret', () => {
    const { container } = render(
      <Chat
        messages={[
          {
            id: 'x1',
            role: 'assistant',
            content: '**markdown**',
            extra: <span data-testid="a2ui">Форма заказа</span>,
            streaming: true,
          },
        ]}
        onSend={noop}
      />
    );
    const item = container.querySelector('[data-message-id="x1"]');
    expect(item?.querySelector('[data-testid="a2ui"]')).toBeTruthy();
    expect(item?.querySelector('[data-streaming]')).toBeNull();
    expect(screen.queryByText('markdown')).toBeNull();
  });

  it('renders the empty state only when the app supplies its copy', () => {
    const { rerender } = render(<Chat messages={[]} onSend={noop} />);
    expect(screen.queryByRole('status')).toBeNull();

    rerender(
      <Chat
        messages={[]}
        onSend={noop}
        emptyTitle="Чем помочь?"
        emptyText="Разберите код, объясните алгоритм или проверьте доказательство."
      />
    );
    const status = screen.getByRole('status');
    expect(status.textContent).toContain('Чем помочь?');
    expect(status.textContent).toContain(
      'Разберите код, объясните алгоритм или проверьте доказательство.'
    );
  });

  it('replaces the default empty state', () => {
    render(
      <Chat
        messages={[]}
        onSend={noop}
        emptyTitle="Чем помочь?"
        emptyState={<p>С чего начнём?</p>}
      />
    );
    expect(screen.getByText('С чего начнём?')).toBeTruthy();
    expect(screen.queryByText('Чем помочь?')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('replaces the default actions with messageActions', () => {
    render(
      <Chat
        messages={[{ id: 'm1', role: 'assistant', content: 'Ответ' }]}
        onSend={noop}
        messageActions={() => <button type="button">Своё действие</button>}
      />
    );
    expect(screen.getByRole('button', { name: 'Своё действие' })).toBeTruthy();
    expect(screen.queryByLabelText('Скопировать ответ')).toBeNull();
  });

  it('renders node suggestions as is and sends string suggestions', () => {
    const onSend = vi.fn();
    render(
      <Chat
        messages={[]}
        onSend={onSend}
        suggestions={[
          <span key="node" data-testid="node">
            Карточка
          </span>,
          'Строка',
        ]}
      />
    );
    expect(screen.getByTestId('node')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Строка' }));
    expect(onSend).toHaveBeenCalledWith({ text: 'Строка', files: [] });
  });

  it('does not warn about duplicate suggestion keys', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<Chat messages={[]} onSend={noop} suggestions={['Дубликат', 'Дубликат']} />);
      expect(screen.getAllByRole('button', { name: 'Дубликат' })).toHaveLength(2);
      const keyWarnings = consoleError.mock.calls.filter((call) => String(call[0]).includes('key'));
      expect(keyWarnings).toHaveLength(0);
    } finally {
      consoleError.mockRestore();
    }
  });

  it('sends one message when a suggestion is clicked twice in a row', () => {
    const onSend = vi.fn();
    render(<Chat messages={[]} onSend={onSend} suggestions={['Строка']} />);
    const button = screen.getByRole('button', { name: 'Строка' });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('unlocks suggestions even when the status does not change', () => {
    vi.useFakeTimers();
    try {
      const onSend = vi.fn();
      render(<Chat messages={[]} onSend={onSend} suggestions={['Строка']} />);
      const button = screen.getByRole('button', { name: 'Строка' });

      fireEvent.click(button);
      fireEvent.click(button);
      expect(onSend).toHaveBeenCalledTimes(1);

      act(() => {
        vi.advanceTimersByTime(1);
      });
      fireEvent.click(button);
      expect(onSend).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('allows suggestions in the error state like the composer does', () => {
    const onSend = vi.fn();
    render(<Chat messages={[]} status="error" onSend={onSend} suggestions={['Строка']} />);
    const button = screen.getByRole('button', { name: 'Строка' }) as HTMLButtonElement;

    expect(button.disabled).toBe(false);
    fireEvent.click(button);
    expect(onSend).toHaveBeenCalledWith({ text: 'Строка', files: [] });
  });

  it('ignores a prepended message when choosing the reset key', () => {
    const provider = vi.spyOn(MessageScroller, 'Provider');
    try {
      const { rerender } = render(
        <Chat messages={[{ id: 'a1', role: 'assistant', content: 'Ответ' }]} onSend={noop} />
      );
      const resetKey = provider.mock.calls[0]?.[0]?.resetKey;

      rerender(
        <Chat
          messages={[
            { id: 'u0', role: 'user', content: 'Старый вопрос' },
            { id: 'a1', role: 'assistant', content: 'Ответ' },
          ]}
          onSend={noop}
        />
      );

      expect(provider.mock.calls.at(-1)?.[0]?.resetKey).toBe(resetKey);
    } finally {
      provider.mockRestore();
    }
  });

  it('does not send from a suggestion while the chat is streaming', () => {
    const onSend = vi.fn();
    render(<Chat messages={[]} status="streaming" onSend={onSend} suggestions={['Строка']} />);
    const button = screen.getByRole('button', { name: 'Строка' });

    expect((button as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(button);

    expect(onSend).not.toHaveBeenCalled();
  });

  it('does not re-render the message history when the chat re-renders', () => {
    messageContentSpy.mockClear();
    reactionsSpy.mockClear();
    const { rerender } = render(
      <Chat title="Ассистент" messages={[message]} onSend={noop} onRetry={noop} />
    );
    const contentCalls = messageContentSpy.mock.calls.length;
    const reactionCalls = reactionsSpy.mock.calls.length;
    expect(contentCalls).toBeGreaterThan(0);
    expect(reactionCalls).toBeGreaterThan(0);

    rerender(
      <Chat
        title="Ассистент"
        subtitle="Другая подпись"
        messages={[message]}
        onSend={noop}
        onRetry={noop}
      />
    );
    expect(messageContentSpy.mock.calls.length).toBe(contentCalls);
    expect(reactionsSpy.mock.calls.length).toBe(reactionCalls);
  });
});
