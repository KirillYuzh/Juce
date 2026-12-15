import type { Meta, StoryObj } from '@storybook/react-vite';
import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card';

const meta: Meta = {
  title: 'Primitives/Hover card',
};

export default meta;
type Story = StoryObj;

const linkClass =
  'cursor-pointer rounded-xxs border-0 bg-transparent p-0 font-text text-m leading-6 font-medium text-link underline focus-visible:focus-outline';

export const Default: Story = {
  render: () => (
    <p className="m-0 w-[320px] font-text text-m">
      Подробности — в{' '}
      <HoverCard delay={80}>
        <HoverCardTrigger>
          <button type="button" className={linkClass}>
            правилах
          </button>
        </HoverCardTrigger>
        <HoverCardContent>
          <span className="flex flex-col gap-1.5">
            <strong className="font-heading text-s font-semibold">Java-разработка</strong>
            <span className="text-muted-foreground">
              Разборы generics, байткода и JVM — с примерами и тестами.
            </span>
          </span>
        </HoverCardContent>
      </HoverCard>{' '}
      на сайте.
    </p>
  ),
};

export const AlwaysOpen: Story = {
  render: () => (
    <div className="w-[320px]">
      <HoverCard defaultOpen>
        <HoverCardTrigger>
          <button type="button" className={linkClass}>
            Наведите на меня
          </button>
        </HoverCardTrigger>
        <HoverCardContent>
          <span className="flex flex-col gap-1.5">
            <strong className="font-heading text-s font-semibold">Подсказка</strong>
            <span className="text-muted-foreground">
              Карточка открыта по умолчанию — удобно для скриншотов.
            </span>
          </span>
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
};
