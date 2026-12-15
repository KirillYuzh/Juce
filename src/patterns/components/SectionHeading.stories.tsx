import type { Meta, StoryObj } from '@storybook/react-vite';
import { SectionHeading } from './SectionHeading';

const meta = {
  title: 'Blocks/SectionHeading',
  component: SectionHeading,
  args: {
    title: "Creators' playbooks.",
    subtitle: 'Learn how it’s made.',
  },
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof SectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcon: Story = {
  args: {
    title: "Creators' open projects.",
    subtitle: 'From shorts to films.',
    icon: '🎬',
  },
};

export const LeftAligned: Story = {
  args: {
    title: 'Built for teams',
    subtitle: 'Ship campaigns in days',
    align: 'left',
  },
};

export const Small: Story = {
  args: { title: 'Latest releases', subtitle: 'Fresh from the community', size: 'md' },
};
