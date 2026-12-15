import type { Meta, StoryObj } from '@storybook/react-vite';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';
import { Icon } from './icon';

const meta: Meta = {
  title: 'Primitives/Collapsible',
};

export default meta;
type Story = StoryObj;

const triggerClass =
  'inline-flex min-h-10 items-center gap-2 rounded-s bg-secondary-soft px-3.5 font-text text-s leading-5 font-medium';
const contentClass = 'mt-2 rounded-s bg-muted p-4 font-text text-s leading-5.5 font-normal';

export const Default: Story = {
  render: () => (
    <div className="w-[360px]">
      <Collapsible>
        <CollapsibleTrigger className={triggerClass}>
          Условия использования
          <Icon name="chevronDown" size={16} />
        </CollapsibleTrigger>
        <CollapsibleContent className={contentClass}>
          Базовый доступ бесплатен, командный тариф — 10 000 ₽ в месяц.
        </CollapsibleContent>
      </Collapsible>
    </div>
  ),
};

export const OpenByDefault: Story = {
  render: () => (
    <div className="w-[360px]">
      <Collapsible defaultOpen>
        <CollapsibleTrigger className={triggerClass}>
          Условия использования
          <Icon name="chevronDown" size={16} />
        </CollapsibleTrigger>
        <CollapsibleContent className={contentClass}>
          Базовый доступ бесплатен, командный тариф — 10 000 ₽ в месяц.
        </CollapsibleContent>
      </Collapsible>
    </div>
  ),
};

export const WithoutAnimationOfMount: Story = {
  name: 'Keep mounted',
  render: () => (
    <div className="w-[360px]">
      <Collapsible keepMounted>
        <CollapsibleTrigger className={triggerClass}>
          Документы
          <Icon name="chevronDown" size={16} />
        </CollapsibleTrigger>
        <CollapsibleContent className={contentClass}>
          Содержимое остаётся в DOM и скрывается атрибутом hidden.
        </CollapsibleContent>
      </Collapsible>
    </div>
  ),
};
