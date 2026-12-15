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
    docs: {
      source: {
        code: `import { SectionHeading } from './SectionHeading';

export const Default = () => (
  <SectionHeading title="Creators' playbooks." subtitle="Learn how it’s made." />
);`,
      },
    },
  },
} satisfies Meta<typeof SectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcon: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { SectionHeading } from './SectionHeading';

export const WithIcon = () => (
  <SectionHeading
    title="Creators' open projects."
    subtitle="From shorts to films."
    icon="🎬"
  />
);`,
      },
    },
  },
  args: {
    title: "Creators' open projects.",
    subtitle: 'From shorts to films.',
    icon: '🎬',
  },
};

export const LeftAligned: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { SectionHeading } from './SectionHeading';

export const LeftAligned = () => (
  <SectionHeading title="Built for teams" subtitle="Ship campaigns in days" align="left" />
);`,
      },
    },
  },
  args: {
    title: 'Built for teams',
    subtitle: 'Ship campaigns in days',
    align: 'left',
  },
};

export const Small: Story = {
  parameters: {
    docs: {
      source: {
        code: `import { SectionHeading } from './SectionHeading';

export const Small = () => (
  <SectionHeading title="Latest releases" subtitle="Fresh from the community" size="md" />
);`,
      },
    },
  },
  args: { title: 'Latest releases', subtitle: 'Fresh from the community', size: 'md' },
};
