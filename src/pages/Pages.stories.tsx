import type { Meta, StoryObj } from '@storybook/react-vite';
import { AssistantPage } from './AssistantPage';
import { HomePage } from './HomePage';
import { PlatformPage } from './showcase/PlatformPage';
import { WorkspacePage } from './showcase/WorkspacePage';

const meta: Meta = {
  title: 'Templates/Pages',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
  },
};

export default meta;
type Story = StoryObj;

export const Home: Story = {
  render: () => <HomePage />,
  parameters: { viewport: { defaultViewport: 'responsive' } },
};

export const Assistant: Story = {
  render: () => <AssistantPage />,
  parameters: { viewport: { defaultViewport: 'responsive' } },
};

export const Workspace: Story = {
  render: () => <WorkspacePage />,
  parameters: { viewport: { defaultViewport: 'responsive' } },
};

export const Platform: Story = {
  render: () => <PlatformPage />,
  parameters: { viewport: { defaultViewport: 'responsive' } },
};
