import type { Meta, StoryObj } from '@storybook/react-vite';

import { Leaderboard } from './Leaderboard';
import type { LeaderboardRow } from './Leaderboard';

const rows: LeaderboardRow[] = [
  {
    rank: 1,
    label: 'Анна Смирнова',
    avatar: '/external/avatar-3.webp',
    parent: 'Кафедра информатики',
    score: 980,
  },
  {
    rank: 2,
    label: 'Игорь Волков',
    avatar: '/external/avatar-1.webp',
    parent: 'Кафедра физики',
    score: 870,
    delta: 2,
  },
  {
    rank: 3,
    label: 'Мария Кузнецова',
    avatar: '/external/avatar-2.webp',
    score: 760,
    delta: -1,
  },
  {
    rank: 4,
    label: 'Павел Орлов',
    avatar: '/external/avatar-4.webp',
    parent: 'Кафедра математики',
    score: 640,
    isNew: true,
  },
  { rank: 5, label: 'Ольга Белова', avatar: '/external/avatar-1.webp', score: 590 },
];

const SOURCE = `import { Leaderboard } from './Leaderboard';

const rows = [
  {
    rank: 1,
    label: 'Анна Смирнова',
    avatar: '/external/avatar-3.webp',
    parent: 'Кафедра информатики',
    score: 980,
  },
  {
    rank: 2,
    label: 'Игорь Волков',
    avatar: '/external/avatar-1.webp',
    parent: 'Кафедра физики',
    score: 870,
    delta: 2,
  },
  {
    rank: 3,
    label: 'Мария Кузнецова',
    avatar: '/external/avatar-2.webp',
    score: 760,
    delta: -1,
  },
  {
    rank: 4,
    label: 'Павел Орлов',
    avatar: '/external/avatar-4.webp',
    parent: 'Кафедра математики',
    score: 640,
    isNew: true,
  },
  { rank: 5, label: 'Ольга Белова', avatar: '/external/avatar-1.webp', score: 590 },
];

export const Default = () => <Leaderboard rows={rows} />;`;

const EXTRA_SOURCE = `import { Leaderboard } from './Leaderboard';

const rows = [
  { rank: 1, label: 'Анна Смирнова', avatar: '/external/avatar-3.webp', parent: 'Кафедра информатики', score: 980, secondary: 24, tertiary: 420 },
  { rank: 2, label: 'Игорь Волков', avatar: '/external/avatar-1.webp', parent: 'Кафедра физики', score: 870, delta: 2, secondary: 20, tertiary: 360 },
  { rank: 3, label: 'Мария Кузнецова', avatar: '/external/avatar-2.webp', score: 760, delta: -1, secondary: 16, tertiary: 300 },
  { rank: 4, label: 'Павел Орлов', avatar: '/external/avatar-4.webp', parent: 'Кафедра математики', score: 640, isNew: true, secondary: 12, tertiary: 240 },
  { rank: 5, label: 'Ольга Белова', avatar: '/external/avatar-1.webp', score: 590, secondary: 8, tertiary: 180 },
];

export const WithExtraColumns = () => <Leaderboard rows={rows} />;`;

const meta = {
  title: 'Blocks/Leaderboard',
  component: Leaderboard,
  args: { rows },
} satisfies Meta<typeof Leaderboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { docs: { source: { code: SOURCE } } },
};

export const WithExtraColumns: Story = {
  parameters: { docs: { source: { code: EXTRA_SOURCE } } },
  args: {
    rows: rows.map((row, index) => ({
      ...row,
      secondary: 24 - index * 4,
      tertiary: 420 - index * 60,
    })),
  },
};
