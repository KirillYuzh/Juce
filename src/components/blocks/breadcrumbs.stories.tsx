import type { Meta, StoryObj } from '@storybook/react-vite';
import { Breadcrumbs } from './page';

const meta: Meta = {
  title: 'Blocks/Breadcrumbs',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <Breadcrumbs
      items={[
        { label: 'Главная', href: '#/' },
        { label: 'Проекты', href: '#/projects' },
        { label: 'Вектор' },
      ]}
    />
  ),
};
