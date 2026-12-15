import type { Meta, StoryObj } from '@storybook/react-vite';
import { CookieNotice } from './cookie-notice';

const meta: Meta = {
  title: 'Blocks/Cookie notice',
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

export const Cookie: Story = {
  render: () => (
    <div className="min-h-screen">
      <CookieNotice />
    </div>
  ),
};
