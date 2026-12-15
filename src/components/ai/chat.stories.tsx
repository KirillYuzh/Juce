import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chat, type ChatMessage } from './chat';
import { ChatLayout, ChatSidebarToggle } from './chat-layout';
import { ChatList, type ChatListItem } from './chat-list';
import type { PromptInputPayload } from './prompt-input';
import { demoAssistantMessage, demoChatReplyDelay } from './chat-demo';
import { A2uiResponse } from './a2ui-demo';

const meta: Meta = {
  title: 'Chat/Conversation',
};

export default meta;
type Story = StoryObj;

const startMessages: ChatMessage[] = [
  {
    id: 'u1',
    role: 'user',
    content: 'Почему горутина утекает, если писать в небуферизованный канал?',
  },
  {
    id: 'a1',
    role: 'assistant',
    content:
      'Отправка в небуферизованный канал блокирует горутину, пока её никто не прочитает. Если получатель уже вышел, горутина остаётся ждать навсегда.\n\nЛечится тремя способами:\n\n1. Буфер: `make(chan int, 1)`.\n2. `select` вместе с `ctx.Done()`.\n3. Закрытие канала со стороны отправителя.',
    reasoning:
      'Вспоминаю, как устроена очередь при отправке в канал, и какие способы выхода из блокировки есть в стандартной библиотеке.',
    reasoningDuration: 4,
    sources: [
      { url: 'https://pkg.go.dev/', title: 'pkg.go.dev: документация Go' },
      { url: 'https://go.dev/blog/', title: 'go.dev: блог о горутинах' },
    ],
  },
];

const emptySuggestions = [
  'Почему утекает горутина?',
  'Объясни ранг матрицы',
  'Что нового в Java 21',
];

// Тексты шапки, пустого состояния и сноски задаёт приложение — у Chat нет своих.
const chatCopy = {
  subtitle: 'ИИ-ассистент по Java, Go и математике',
  placeholder: 'Спросите про код, алгоритм или теорему…',
  footnote: 'Джупсик может ошибаться. Проверяйте код и выкладки по первоисточникам.',
  authorName: 'Джупсик',
  authorInitials: 'Дж',
};

const chats: ChatListItem[] = [
  {
    id: 'c1',
    title: 'Утечка горутины',
    preview: 'Почему небуферизованный канал блокирует отправку?',
  },
  {
    id: 'c2',
    title: 'Ранг матрицы',
    preview: 'Объясни ранг матрицы на примере системы уравнений.',
  },
  {
    id: 'c3',
    title: 'Разбор задачи с интервью',
    preview: 'Найди пару с максимальной суммой без повторов.',
  },
];

const threads: Record<string, ChatMessage[]> = {
  c1: startMessages,
  c2: [
    {
      id: 'c2-a1',
      role: 'assistant',
      content:
        'Ранг — число линейно независимых строк. Приведите матрицу к ступенчатому виду: количество ненулевых строк и есть ранг.',
    },
  ],
  c3: [],
};

function WorkspaceDemo({
  initialOpen = true,
  side = 'right',
}: {
  initialOpen?: boolean;
  side?: 'left' | 'right';
}) {
  const [items, setItems] = useState(chats);
  const [activeId, setActiveId] = useState(chats[0].id);
  const [open, setOpen] = useState(initialOpen);
  const [messages, setMessages] = useState(threads);

  const active = items.find((chat) => chat.id === activeId);
  const toggle = <ChatSidebarToggle />;

  const create = () => {
    const id = `c-${Date.now()}`;
    setItems((current) => [{ id, title: 'Новый диалог', preview: '' }, ...current]);
    setMessages((current) => ({ ...current, [id]: [] }));
    setActiveId(id);
  };

  const remove = (id: string) => {
    setItems((current) => current.filter((chat) => chat.id !== id));
    setMessages((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    if (id === activeId) {
      setActiveId(items.find((chat) => chat.id !== id)?.id ?? '');
    }
  };

  const send = ({ text }: PromptInputPayload) => {
    if (!active) return;
    const message: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text };
    setMessages((current) => ({
      ...current,
      [active.id]: [...(current[active.id] ?? []), message],
    }));
    setItems((current) =>
      current.map((chat) => (chat.id === active.id ? { ...chat, preview: text } : chat))
    );
  };

  return (
    <div style={{ height: '100vh', maxWidth: 1000, margin: '0 auto', padding: 24 }}>
      <ChatLayout
        sidebarOpen={open}
        onSidebarOpenChange={setOpen}
        sidebarSide={side}
        sidebar={
          <ChatList
            chats={items}
            activeId={activeId}
            onSelect={setActiveId}
            onCreate={create}
            onDelete={remove}
          />
        }
      >
        <Chat
          {...chatCopy}
          framed={false}
          headerLeading={side === 'left' ? toggle : undefined}
          headerTrailing={side === 'left' ? undefined : toggle}
          title={active?.title ?? 'Диалог'}
          emptyTitle="Чем помочь?"
          emptyText="Разберите код, объясните алгоритм или проверьте доказательство."
          conversationKey={activeId}
          messages={messages[activeId] ?? []}
          onSend={send}
          suggestions={activeId === 'c1' ? emptySuggestions : []}
        />
      </ChatLayout>
    </div>
  );
}

const workspaceSource = (side: 'left' | 'right') => `<ChatLayout
  sidebarSide="${side}"
  sidebar={
    <ChatList
      chats={chats}
      activeId={activeId}
      onSelect={handleSelect}
      onCreate={handleCreate}
      onDelete={handleDelete}
    />
  }
>
  <Chat
    title={active?.title ?? 'Диалог'}
    subtitle="ИИ-ассистент по Java, Go и математике"
    placeholder="Спросите про код, алгоритм или теорему…"
    footnote="Джупсик может ошибаться. Проверяйте код и выкладки по первоисточникам."
    framed={false}
    ${side === 'left' ? 'headerLeading' : 'headerTrailing'}={<ChatSidebarToggle />}
    emptyTitle="Чем помочь?"
    emptyText="Разберите код, объясните алгоритм или проверьте доказательство."
    conversationKey={activeId}
    messages={messages[activeId] ?? []}
    onSend={handleSend}
    suggestions={suggestions}
  />
</ChatLayout>`;

function ChatDemo({
  initial = startMessages,
  suggestions = [],
  withSimulation = true,
  showAuthor = false,
  showReasoning = false,
  showSources = false,
  height = 680,
  emptyTitle,
  emptyText,
}: {
  initial?: ChatMessage[];
  suggestions?: string[];
  withSimulation?: boolean;
  showAuthor?: boolean;
  showReasoning?: boolean;
  showSources?: boolean;
  height?: number;
  emptyTitle?: string;
  emptyText?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const busy = messages.some((message) => message.streaming);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const send = ({ text }: PromptInputPayload) => {
    if (busy) return;
    const userId = `u-${Date.now()}`;
    if (!withSimulation) {
      setMessages((current) => [...current, { id: userId, role: 'user', content: text }]);
      return;
    }
    const replyId = `a-${Date.now()}`;
    setMessages((current) => [
      ...current,
      { id: userId, role: 'user', content: text },
      { id: replyId, role: 'assistant', content: '', streaming: true },
    ]);
    timer.current = window.setTimeout(() => {
      setMessages((current) =>
        current.map((message) => (message.id === replyId ? demoAssistantMessage(replyId) : message))
      );
      timer.current = null;
    }, demoChatReplyDelay);
  };

  const stop = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setMessages((current) => current.filter((message) => !message.streaming));
  };

  return (
    <div style={{ width: 620, height }}>
      <Chat
        messages={messages}
        onSend={send}
        onStop={stop}
        suggestions={suggestions}
        emptyTitle={emptyTitle}
        emptyText={emptyText}
        showAuthor={showAuthor}
        showReasoning={showReasoning}
        showSources={showSources}
        onRetry={(id) => setMessages((current) => current.filter((message) => message.id !== id))}
      />
    </div>
  );
}

const conversationSource = `<Chat
  messages={messages}
  onSend={handleSend}
  onStop={handleStop}
  onRetry={handleRetry}
/>`;

export const Conversation: Story = {
  render: () => <WorkspaceDemo />,
  parameters: { layout: 'fullscreen', docs: { source: { code: workspaceSource('right') } } },
};

export const SidebarCollapsed: Story = {
  name: 'Sidebar collapsed',
  render: () => <WorkspaceDemo initialOpen={false} />,
  parameters: { layout: 'fullscreen' },
};

export const SidebarLeft: Story = {
  name: 'Sidebar left',
  render: () => <WorkspaceDemo side="left" />,
  parameters: {
    layout: 'fullscreen',
    docs: { source: { code: workspaceSource('left') } },
  },
};

export const SingleChat: Story = {
  name: 'Single chat',
  render: () => <ChatDemo />,
  parameters: { docs: { source: { code: conversationSource } } },
};

export const Empty: Story = {
  render: () => (
    <ChatDemo
      initial={[]}
      suggestions={emptySuggestions}
      emptyTitle="Чем помочь?"
      emptyText="Разберите код, объясните алгоритм или проверьте доказательство."
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `<Chat
  messages={[]}
  emptyTitle="Чем помочь?"
  emptyText="Разберите код, объясните алгоритм или проверьте доказательство."
  suggestions={['Почему утекает горутина?', 'Объясни ранг матрицы', 'Что нового в Java 21']}
  onSend={handleSend}
  onStop={handleStop}
  onRetry={handleRetry}
/>`,
      },
    },
  },
};

export const WithoutSimulation: Story = {
  render: () => <ChatDemo initial={startMessages} withSimulation={false} />,
  parameters: { docs: { source: { code: conversationSource } } },
};

export const PendingAnswer: Story = {
  name: 'Pending answer',
  render: () => (
    <div style={{ height: 560, maxWidth: 720, margin: '0 auto' }}>
      <Chat
        {...chatCopy}
        title="Утечка горутины"
        messages={[
          { id: 'u1', role: 'user', content: 'Почему горутина утекает?' },
          { id: 'a1', role: 'assistant', streaming: true },
        ]}
        onSend={() => {}}
      />
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<Chat
  title="Утечка горутины"
  subtitle="ИИ-ассистент по Java, Go и математике"
  placeholder="Спросите про код, алгоритм или теорему…"
  footnote="Джупсик может ошибаться. Проверяйте код и выкладки по первоисточникам."
  messages={[
    { id: 'u1', role: 'user', content: 'Почему горутина утекает?' },
    { id: 'a1', role: 'assistant', streaming: true },
  ]}
  onSend={handleSend}
/>`,
      },
    },
  },
};

export const WithDetails: Story = {
  name: 'With author, reasoning and sources',
  render: () => <ChatDemo withSimulation={false} showAuthor showReasoning showSources />,
  parameters: {
    docs: {
      source: {
        code: `<Chat
  messages={messages}
  onSend={handleSend}
  onStop={handleStop}
  onRetry={handleRetry}
  showAuthor
  showReasoning
  showSources
/>`,
      },
    },
  },
};

const markdownMessages: ChatMessage[] = [
  {
    id: 'u1',
    role: 'user',
    content: 'Объясни разницу между процессом и потоком и покажи таблицу',
  },
  {
    id: 'a1',
    role: 'assistant',
    content:
      '## Процесс и поток\n\n**Процесс** — своё адресное пространство, **поток** — общая память внутри процесса.\n\n| | Процесс | Поток |\n| --- | --- | --- |\n| Память | своя | общая |\n| Переключение | дороже | дешевле |\n| Падение | изолировано | роняет процесс |\n\nВ Java поток — это `Thread`, в Go — горутина:\n\n```go\ngo func() { fmt.Println("привет") }()\n```\n\n> Горутина дешевле потока ОС примерно на два порядка.',
    reasoningDuration: 3,
  },
];

export const MarkdownAnswer: Story = {
  name: 'Markdown answer',
  render: () => <ChatDemo initial={markdownMessages} withSimulation={false} />,
  parameters: {
    docs: {
      source: {
        code: `<Chat
  messages={markdownMessages}
  onSend={handleSend}
  onStop={handleStop}
  onRetry={handleRetry}
/>`,
      },
    },
  },
};

const a2uiMessages: ChatMessage[] = [
  {
    id: 'u1',
    role: 'user',
    content:
      'После релиза 2.14 orders-api на Go отдаёт 500 на 3% запросов. Разбери инцидент и скажи, что чинить в первую очередь.',
  },
  {
    id: 'a1',
    role: 'assistant',
    extra: <A2uiResponse />,
  },
];

export const A2UI: Story = {
  name: 'A2UI response',
  render: () => <ChatDemo initial={a2uiMessages} withSimulation={false} height={1800} />,
  parameters: {
    docs: {
      source: {
        code: `const a2uiMessages: ChatMessage[] = [
  {
    id: 'u1',
    role: 'user',
    content:
      'После релиза 2.14 orders-api на Go отдаёт 500 на 3% запросов. Разбери инцидент и скажи, что чинить в первую очередь.',
  },
  { id: 'a1', role: 'assistant', extra: <A2uiResponse /> },
];

<Chat
  messages={a2uiMessages}
  onSend={handleSend}
  onStop={handleStop}
  onRetry={handleRetry}
/>`,
      },
    },
  },
};
