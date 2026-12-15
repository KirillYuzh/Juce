import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import {
  EntityWithCards,
  EntityWithCardsCard,
  EntityWithCardsCardImage,
  EntityWithCardsCardName,
  EntityWithCardsDescription,
  EntityWithCardsFooter,
  EntityWithCardsMeta,
  EntityWithCardsName,
} from './EntityWithCards';
import { LocationIcon } from './creator-profile-icons';

const BACKGROUND = '/external/background.webp';

interface DemoWork {
  image: string;
  title: string;
}

interface DemoPerson {
  name: string;
  nameLines?: string[];
  role: string;
  location: string;
  avatar?: string;
  rating?: number;
  ratingLabel?: string;
  works: DemoWork[];
}

const people: DemoPerson[] = [
  {
    name: 'Анна Смирнова',
    nameLines: ['Смирнова', 'Анна'],
    role: 'Доцент кафедры информатики',
    location: 'Университет, Москва',
    avatar: '/external/avatar-1.webp',
    works: [
      { image: BACKGROUND, title: 'Алгоритмы и структуры данных' },
      { image: BACKGROUND, title: 'Практикум по программированию' },
      { image: BACKGROUND, title: 'Конспект лекций' },
    ],
  },
  {
    name: 'Игорь Волков',
    role: 'Профессор кафедры физики',
    location: 'Университет, Москва',
    avatar: '/external/avatar-2.webp',
    rating: 4.8,
    ratingLabel: 'Рейтинг',
    works: [
      { image: BACKGROUND, title: 'Механика' },
      { image: BACKGROUND, title: 'Оптика и волны' },
    ],
  },
];

const initialsOf = (name: string) => {
  const clean = name.replace(/[^\p{L}\p{N}]/gu, '');
  return clean.charAt(0).toUpperCase() || '—';
};

function PersonRow({ person }: { person: DemoPerson }) {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <EntityWithCards>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex items-start gap-5">
          <Avatar
            variant="gradient"
            src={person.avatar}
            alt={person.name}
            initials={initialsOf(person.name)}
            size="xl"
            rating={person.rating}
            ratingLabel={person.ratingLabel}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1.5">
            <EntityWithCardsName aria-label={person.name}>
              {person.nameLines
                ? person.nameLines.map((line, index) => (
                    <span key={line} className="block [overflow-wrap:anywhere]">
                      {index === 0 ? line : ` ${line}`}
                    </span>
                  ))
                : person.name}
            </EntityWithCardsName>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <EntityWithCardsDescription>{person.role}</EntityWithCardsDescription>
          <EntityWithCardsMeta icon={<LocationIcon className="size-4 flex-none" />}>
            {person.location}
          </EntityWithCardsMeta>
        </div>

        <EntityWithCardsFooter>
          <Button
            variant={subscribed ? 'secondary' : 'accent'}
            size="s"
            className="min-w-32"
            iconLeft={subscribed ? undefined : 'plus'}
            onClick={() => setSubscribed((current) => !current)}
          >
            {subscribed ? 'Подписан' : 'Подписаться'}
          </Button>
          <Button variant="ghost" size="s">
            Профиль
          </Button>
        </EntityWithCardsFooter>
      </div>

      <div className="flex gap-4 overflow-hidden rounded-s">
        {person.works.map((work) => (
          <EntityWithCardsCard key={work.title} href="#" aria-label={work.title}>
            <EntityWithCardsCardImage src={work.image} alt="" />
            <EntityWithCardsCardName>{work.title}</EntityWithCardsCardName>
          </EntityWithCardsCard>
        ))}
      </div>
    </EntityWithCards>
  );
}

const SOURCE = `import { useState } from 'react';

import { Avatar } from '../../components/ui/avatar';
import { Button } from '../../components/ui/button';
import {
  EntityWithCards,
  EntityWithCardsCard,
  EntityWithCardsCardImage,
  EntityWithCardsCardName,
  EntityWithCardsDescription,
  EntityWithCardsFooter,
  EntityWithCardsMeta,
  EntityWithCardsName,
} from './EntityWithCards';
import { LocationIcon } from './creator-profile-icons';

const BACKGROUND = '/external/background.webp';

const people = [
  {
    name: 'Анна Смирнова',
    nameLines: ['Смирнова', 'Анна'],
    role: 'Доцент кафедры информатики',
    location: 'Университет, Москва',
    avatar: '/external/avatar-1.webp',
    works: [
      { image: BACKGROUND, title: 'Алгоритмы и структуры данных' },
      { image: BACKGROUND, title: 'Практикум по программированию' },
      { image: BACKGROUND, title: 'Конспект лекций' },
    ],
  },
  {
    name: 'Игорь Волков',
    role: 'Профессор кафедры физики',
    location: 'Университет, Москва',
    avatar: '/external/avatar-2.webp',
    rating: 4.8,
    ratingLabel: 'Рейтинг',
    works: [
      { image: BACKGROUND, title: 'Механика' },
      { image: BACKGROUND, title: 'Оптика и волны' },
    ],
  },
];

const initialsOf = (name: string) => {
  const clean = name.replace(/[^\\p{L}\\p{N}]/gu, '');
  return clean.charAt(0).toUpperCase() || '—';
};

function PersonRow({ person }: { person: (typeof people)[number] }) {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <EntityWithCards>
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex items-start gap-5">
          <Avatar
            variant="gradient"
            src={person.avatar}
            alt={person.name}
            initials={initialsOf(person.name)}
            size="xl"
            rating={'rating' in person ? person.rating : undefined}
            ratingLabel={'ratingLabel' in person ? person.ratingLabel : undefined}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1.5">
            <EntityWithCardsName aria-label={person.name}>
              {'nameLines' in person && person.nameLines
                ? person.nameLines.map((line, index) => (
                    <span key={line} className="block [overflow-wrap:anywhere]">
                      {index === 0 ? line : ' ' + line}
                    </span>
                  ))
                : person.name}
            </EntityWithCardsName>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <EntityWithCardsDescription>{person.role}</EntityWithCardsDescription>
          <EntityWithCardsMeta icon={<LocationIcon className="size-4 flex-none" />}>
            {person.location}
          </EntityWithCardsMeta>
        </div>

        <EntityWithCardsFooter>
          <Button
            variant={subscribed ? 'secondary' : 'accent'}
            size="s"
            className="min-w-32"
            iconLeft={subscribed ? undefined : 'plus'}
            onClick={() => setSubscribed((current) => !current)}
          >
            {subscribed ? 'Подписан' : 'Подписаться'}
          </Button>
          <Button variant="ghost" size="s">
            Профиль
          </Button>
        </EntityWithCardsFooter>
      </div>

      <div className="flex gap-4 overflow-hidden rounded-s">
        {person.works.map((work) => (
          <EntityWithCardsCard key={work.title} href="#" aria-label={work.title}>
            <EntityWithCardsCardImage src={work.image} alt="" />
            <EntityWithCardsCardName>{work.title}</EntityWithCardsCardName>
          </EntityWithCardsCard>
        ))}
      </div>
    </EntityWithCards>
  );
}

export const Default = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 960 }}>
    {people.map((person) => (
      <PersonRow key={person.name} person={person} />
    ))}
  </div>
);`;

const meta = {
  title: 'Blocks/EntityWithCards',
  component: EntityWithCards,
} satisfies Meta<typeof EntityWithCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { docs: { source: { code: SOURCE } } },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 960 }}>
      {people.map((person) => (
        <PersonRow key={person.name} person={person} />
      ))}
    </div>
  ),
};
