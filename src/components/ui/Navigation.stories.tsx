import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion } from './accordion';
import { Tabs } from './tabs';

const meta: Meta = {
  title: 'Primitives/Navigation',
};

export default meta;
type Story = StoryObj;

export const SegmentedTabs: Story = {
  render: () => (
    <Tabs
      defaultValue="java"
      items={[
        { id: 'java', label: 'Java' },
        { id: 'go', label: 'Go' },
        { id: 'math', label: 'Математика' },
      ]}
    />
  ),
};

export const UnderlineTabs: Story = {
  name: 'Underline',
  render: () => (
    <div className="w-[720px]">
      <Tabs
        variant="underline"
        defaultValue="code"
        items={[
          { id: 'code', label: 'Код' },
          { id: 'issues', label: 'Задачи 12' },
          { id: 'pulls', label: 'Пул-реквесты 3' },
          { id: 'actions', label: 'Действия' },
        ]}
      />
    </div>
  ),
};

export const AccordionExample: Story = {
  render: () => (
    <div className="w-[640px] rounded-l border border-border bg-surface p-6 shadow-popover">
      <Accordion
        defaultOpenId="sources"
        items={[
          {
            id: 'sources',
            title: 'Откуда Джупсик берёт примеры?',
            content:
              'Из документации JDK, pkg.go.dev и открытых репозиториев; у каждого утверждения есть ссылка на источник.',
          },
          {
            id: 'limits',
            title: 'Есть ли лимит на запросы?',
            content: 'Учебные аккаунты — до 300 запросов в сутки, у команд лимит выше.',
          },
          {
            id: 'export',
            title: 'Можно ли выгрузить разбор?',
            content: 'Да, в Markdown, Jupyter и LaTeX — вместе с примерами кода.',
          },
        ]}
      />
    </div>
  ),
};
