import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tooltip } from './tooltip';
import { Button } from './button';

const meta: Meta = {
  title: 'Primitives/Feedback',
};

export default meta;
type Story = StoryObj;

export const Tooltips: Story = {
  render: () => (
    <div className="flex gap-6 py-12">
      <Tooltip text="Примеры запускаются на JDK 21">
        <Button variant="secondary" size="m">
          Наведите на меня
        </Button>
      </Tooltip>
    </div>
  ),
};
