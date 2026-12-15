import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MediaCard } from './media-card';
import { Badge } from '../ui/badge';
import { Icon } from '../ui/icon';

const MEDIA_CARD_SOURCE = `import { useState } from 'react';
import { MediaCard } from './media-card';
import { Badge } from '../ui/badge';
import { Icon } from '../ui/icon';

export function PublicationsGrid() {
  const [starred, setStarred] = useState(false);

  return (
    <div className="grid grid-cols-3 gap-4">
      <MediaCard
    image="/external/background.webp"
    alt="Обложка публикации"
    title="Нейросети в научном рецензировании"
    author={{
      name: "Анна Ковалёва",
      src: "/external/avatar-1.webp",
      initials: "АК",
    }}
    badge={<Badge tone="accent">Рецензировано</Badge>}
    footer={
      <>
        <span className="inline-flex items-center gap-1">
          <Icon name="heart" size={14} />
          12
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon name="eye" size={14} />
          1 284
        </span>
      </>
    }
    starred={starred}
    onStarToggle={() => setStarred((value) => !value)}
      />
    </div>
  );
}`;

const meta: Meta<typeof MediaCard> = {
  title: 'Blocks/Media card',
  component: MediaCard,
};

export default meta;
type Story = StoryObj<typeof MediaCard>;

const publications = [
  {
    id: 'review',
    title: 'Нейросети в научном рецензировании',
    author: 'Анна Ковалёва',
    avatar: '/external/avatar-1.webp',
    initials: 'АК',
    citations: 12,
    views: '1 284',
    badge: <Badge tone="accent">Рецензировано</Badge>,
  },
  {
    id: 'graphs',
    title: 'Графовые модели цитирования',
    author: 'Илья Петров',
    avatar: '/external/avatar-2.webp',
    initials: 'ИП',
    citations: 7,
    views: '642',
  },
  {
    id: 'climate',
    title: 'Климатические ряды открытых станций',
    author: 'Мария Соколова',
    avatar: '/external/avatar-3.webp',
    initials: 'МС',
    citations: 34,
    views: '3 910',
  },
  {
    id: 'genome',
    title: 'Сборка генома без эталонной последовательности',
    author: 'Дмитрий Орлов',
    avatar: '/external/avatar-4.webp',
    initials: 'ДО',
    citations: 5,
    views: '418',
  },
];

function PublicationsGrid() {
  const [starred, setStarred] = useState<Record<string, boolean>>({ review: true });

  return (
    <div className="grid grid-cols-4 gap-4" style={{ width: 1120 }}>
      {publications.map((item) => (
        <MediaCard
          key={item.id}
          image="/external/background.webp"
          alt={item.title}
          title={item.title}
          author={{ name: item.author, src: item.avatar, initials: item.initials }}
          badge={item.badge}
          footer={
            <>
              <span className="inline-flex items-center gap-1">
                <Icon name="heart" size={14} />
                {item.citations}
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon name="eye" size={14} />
                {item.views}
              </span>
            </>
          }
          starred={Boolean(starred[item.id])}
          onStarToggle={() =>
            setStarred((current) => ({ ...current, [item.id]: !current[item.id] }))
          }
        />
      ))}
    </div>
  );
}

export const Default: Story = {
  render: () => <PublicationsGrid />,
  parameters: { docs: { source: { code: MEDIA_CARD_SOURCE } } },
};
