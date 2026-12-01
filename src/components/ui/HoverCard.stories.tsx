import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { HoverCard, HoverCardContent, HoverCardTrigger } from './HoverCard';

const meta: Meta = {
  title: 'Primitives/Hover card',
};

export default meta;
type Story = StoryObj;

const link: CSSProperties = {
  padding: 0,
  border: 0,
  background: 'none',
  font: '500 15px/24px var(--tb-font-text)',
  color: 'var(--tb-text-link)',
  textDecoration: 'underline',
  cursor: 'pointer',
};

const card: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
};

const note: CSSProperties = { font: '600 14px/20px var(--tb-font-heading)' };

export const Default: Story = {
  render: () => (
    <p style={{ width: 320, margin: 0, font: '400 15px/24px var(--tb-font-text)' }}>
      Подробности — в{' '}
      <HoverCard delay={80}>
        <HoverCardTrigger>
          <button type="button" style={link}>
            правилах
          </button>
        </HoverCardTrigger>
        <HoverCardContent>
          <span style={card}>
            <strong style={note}>Java-разработка</strong>
            <span style={{ color: 'var(--tb-text-secondary)' }}>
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
    <div style={{ width: 320 }}>
      <HoverCard defaultOpen>
        <HoverCardTrigger>
          <button type="button" style={link}>
            Наведите на меня
          </button>
        </HoverCardTrigger>
        <HoverCardContent>
          <span style={card}>
            <strong style={note}>Подсказка</strong>
            <span style={{ color: 'var(--tb-text-secondary)' }}>
              Карточка открыта по умолчанию — удобно для скриншотов.
            </span>
          </span>
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
};
