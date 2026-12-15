import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorPicker } from './color-picker';

const meta: Meta = {
  title: 'Primitives/Color picker',
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <ColorPicker defaultValue="#ff6574" hint="Свотч, стрелки на клавиатуре или HEX" />
    </div>
  ),
};
