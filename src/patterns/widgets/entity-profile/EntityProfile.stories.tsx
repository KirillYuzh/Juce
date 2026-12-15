import type { Meta, StoryObj } from '@storybook/react-vite';

import { EntityProfile } from './EntityProfile';

const SOURCE = `import { EntityProfile } from './EntityProfile';

export const Default = () => <EntityProfile />;`;

const meta = {
  title: 'Blocks/EntityProfile',
  component: EntityProfile,
  parameters: {
    layout: 'fullscreen',
    docs: { source: { code: SOURCE } },
  },
} satisfies Meta<typeof EntityProfile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <EntityProfile />,
};
