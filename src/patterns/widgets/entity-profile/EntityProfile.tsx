import { useState } from 'react';

import { Avatar } from '../../../components/ui/avatar';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Divider } from '../../../components/ui/divider';
import { Grid } from '../../../components/ui/grid';
import { Heading } from '../../../components/ui/heading';
import { Icon } from '../../../components/ui/icon';
import { Image } from '../../../components/ui/image';
import { MediaCard } from '../../../components/blocks/media-card';
import { Stack } from '../../../components/ui/stack';
import { Tabs } from '../../../components/ui/tabs';
import { Text } from '../../../components/ui/text';
import { cn } from '../../../lib/cn';
import {
  AchievementTrack,
  ChevronRightIcon,
  LocationIcon,
  ShelfTrack,
} from '../../components/creator-profile-icons';
import {
  entityProfileData,
  type EntityProfileAchievement,
  type EntityProfileData,
  type EntityProfileWork,
} from './entity-profile.data';

export interface EntityProfileProps {
  data?: EntityProfileData;
}

const RULE_CLASS = 'bg-transparent bg-linear-to-r from-transparent via-border to-transparent';

function SectionTitle({ title }: { title: string }) {
  return (
    <Heading as="h2" level={4} className="text-l leading-[1.15] font-semibold">
      {title}
    </Heading>
  );
}

function MediaGrid({
  items,
  data,
}: {
  items: readonly EntityProfileWork[];
  data: EntityProfileData;
}) {
  return (
    <Grid columns={2} gap="4" className="max-[720px]:grid-cols-1">
      {items.map((item) => (
        <MediaCard
          key={item.id}
          image={item.image}
          alt=""
          title={item.title}
          author={{
            name: data.name,
            src: data.avatar,
            initials: data.initials,
          }}
          footer={
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Icon name="star" size={14} />
              {item.likes}
            </span>
          }
        />
      ))}
    </Grid>
  );
}

function AchievementsRail({
  achievements,
  moreCount,
  moreLabel,
  onMore,
}: {
  achievements: EntityProfileAchievement[];
  moreCount: number;
  moreLabel: string;
  onMore: () => void;
}) {
  return (
    <div data-slot="entity-profile-achievements" className="relative h-14 px-1">
      <div className="pointer-events-none absolute top-7 -right-0.5 -left-0.5 h-[29px]">
        <AchievementTrack className="block size-full" />
      </div>
      <div className="relative flex items-start justify-between px-3">
        {achievements.map((achievement) => (
          <span key={achievement.label} className="group/achievement relative flex">
            <Button
              variant="ghost"
              size="auto"
              aria-label={achievement.label}
              className="relative h-12 w-[42px] cursor-pointer overflow-hidden rounded-s bg-transparent p-0 hover:bg-transparent"
            >
              <Image
                src={achievement.image}
                alt=""
                className="relative z-1 size-[42px] transition-transform duration-base ease-out group-hover/achievement:-translate-y-0.5"
                imgClassName="object-contain"
              />
            </Button>
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-0.5 -translate-x-1/2 rounded-s border border-border bg-surface px-2.5 py-1.5 text-xs leading-4 whitespace-nowrap text-foreground opacity-0 shadow-popover transition-opacity duration-fast ease-out group-hover/achievement:opacity-100 group-focus-within/achievement:opacity-100"
            >
              {achievement.label}
            </span>
          </span>
        ))}
        {moreCount > 0 && (
          <span className="relative flex">
            <Button
              variant="secondary"
              size="s"
              aria-label={moreLabel}
              onClick={onMore}
              className="mt-2.5 h-7 rounded-pill px-2.5 text-xs text-muted-foreground"
            >
              +{moreCount}
              <ChevronRightIcon className="size-4" />
            </Button>
          </span>
        )}
      </div>
    </div>
  );
}

function AchievementsShelf({ achievements }: { achievements: EntityProfileAchievement[] }) {
  const ordered = [...achievements].sort(
    (left, right) => Number(right.earned) - Number(left.earned)
  );
  const rows = Array.from({ length: Math.ceil(ordered.length / 5) }, (_, row) =>
    ordered.slice(row * 5, row * 5 + 5)
  );

  return (
    <section className="flex w-full flex-col pt-6 pb-12" aria-label="Достижения">
      <div className="flex flex-col gap-10">
        {rows.map((row) => (
          <div key={row[0]?.label ?? 'achievements'} className="relative">
            <ShelfTrack className="pointer-events-none absolute top-12 left-0 h-14 w-full" />
            <ul className="relative m-0 grid min-h-[152px] list-none auto-cols-[92px] grid-flow-col justify-between px-11">
              {row.map((achievement) => (
                <li
                  key={achievement.label}
                  className={cn('flex justify-center', !achievement.earned && 'opacity-30')}
                >
                  <Button
                    variant="ghost"
                    size="auto"
                    className="group/achievement flex h-auto w-[148px] cursor-pointer flex-col items-center gap-3 rounded-s bg-transparent p-0 font-normal hover:bg-transparent"
                  >
                    <span className="relative block h-[100px] w-20">
                      <Image
                        src={achievement.image}
                        alt=""
                        className="relative z-1 size-20 transition-transform duration-base ease-out group-hover/achievement:-translate-y-1"
                        imgClassName="object-contain"
                      />
                    </span>
                    <span className="flex w-full flex-col items-center gap-1.5">
                      <Text as="span" size="xs" className="w-full text-center wrap-anywhere">
                        {achievement.label}
                      </Text>
                      <span className="flex w-max max-w-[182px] flex-wrap items-center justify-center gap-2">
                        <Badge variant="glow">{achievement.diamonds}</Badge>
                      </span>
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function EntityProfile({ data = entityProfileData }: EntityProfileProps) {
  const [subscribed, setSubscribed] = useState(false);
  const [activeTab, setActiveTab] = useState(data.tabs[0]?.id ?? 'works');

  const earned = data.achievements
    .filter((achievement) => achievement.earned)
    .sort((left, right) => right.diamonds - left.diamonds);
  const rail = earned.slice(0, 4);

  const workSections = [
    { id: 'publications', title: 'Публикации', items: data.publications },
    { id: 'projects', title: 'Проекты', items: data.projects },
    { id: 'events', title: 'Мероприятия', items: data.events },
  ] as const;
  const section = workSections.find((entry) => entry.id === activeTab);

  const content =
    activeTab === 'achievements' ? (
      <AchievementsShelf achievements={data.achievements} />
    ) : section ? (
      <section className="flex min-w-0 flex-col gap-4">
        <SectionTitle title={section.title} />
        <MediaGrid items={section.items} data={data} />
      </section>
    ) : (
      <div className="flex min-w-0 flex-col gap-8">
        {workSections.map((entry) => (
          <section key={entry.id} className="flex min-w-0 flex-col gap-4">
            <SectionTitle title={entry.title} />
            <MediaGrid items={entry.items} data={data} />
          </section>
        ))}
      </div>
    );

  return (
    <div
      data-slot="entity-profile"
      className="relative isolate mx-auto flex min-h-screen w-full max-w-[1920px] gap-12 bg-background pr-6 pl-4 text-foreground max-[960px]:flex-col max-[960px]:gap-6 max-[960px]:px-4"
    >
      <aside className="flex w-[380px] shrink-0 flex-col pb-4 max-[960px]:w-full">
        <div className="flex h-14 shrink-0 items-center">
          <Button
            variant="ghost"
            size="s"
            iconLeft="chevronLeft"
            href="#"
            className="rounded-pill px-3 text-xs text-muted-foreground hover:text-foreground"
          >
            {data.backLabel}
          </Button>
        </div>

        <div className="sticky top-0 mt-18 max-[960px]:static max-[960px]:mt-0">
          <header className="flex flex-col gap-6 p-3">
            <div className="flex flex-col gap-5">
              <Avatar
                variant="gradient"
                src={data.avatar}
                alt={data.name}
                initials={data.initials}
                size="xl"
                rating={data.rating}
                ratingLabel={data.ratingLabel}
              />

              <div className="min-w-0 px-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <Text
                    as="h1"
                    size="xl"
                    weight="semibold"
                    className="text-[24px] leading-7 tracking-[-0.025rem] wrap-anywhere"
                  >
                    {data.name}
                  </Text>
                  <Text as="p" size="m" tone="secondary" className="leading-5">
                    {data.handle}
                  </Text>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 px-2">
              <Grid columns={4} gap="2">
                {data.stats.map((stat) => (
                  <Stack key={stat.label} gap="1" className="min-w-0">
                    <Text
                      as="span"
                      size="xl"
                      weight="semibold"
                      className="text-[24px] leading-7 tabular-nums"
                    >
                      {stat.value}
                    </Text>
                    <Text as="span" size="xs" tone="tertiary" className="truncate">
                      {stat.label}
                    </Text>
                  </Stack>
                ))}
              </Grid>
              <Button
                variant={subscribed ? 'secondary' : 'accent'}
                size="m"
                iconLeft={subscribed ? undefined : 'plus'}
                className="h-10 w-full"
                onClick={() => setSubscribed((current) => !current)}
              >
                {subscribed ? 'Подписан' : 'Подписаться'}
              </Button>
            </div>

            <Divider className={RULE_CLASS} />
            <div className="flex min-w-0 flex-col gap-2 px-2">
              <Text as="p" size="m" weight="medium" className="wrap-anywhere">
                {data.role}
              </Text>
              <Text
                as="p"
                size="m"
                tone="muted"
                className="line-clamp-3 whitespace-pre-line wrap-anywhere"
              >
                {data.bio}
              </Text>
            </div>

            <Divider className={RULE_CLASS} />
            <AchievementsRail
              achievements={rail}
              moreCount={Math.max(0, earned.length - rail.length)}
              moreLabel={data.achievementsMoreLabel}
              onMore={() => setActiveTab('achievements')}
            />

            <div className="flex flex-col gap-3">
              <div className="flex min-h-8 w-full min-w-0 items-center gap-2.5 rounded-s px-2 py-1.5">
                <LocationIcon className="size-5 shrink-0 text-muted-foreground" />
                <Text as="span" size="s" tone="secondary" className="min-w-0 flex-1 wrap-anywhere">
                  {data.location}
                </Text>
              </div>
              <Divider className={RULE_CLASS} />
              <ul className="m-0 flex w-full list-none flex-wrap gap-1.5 p-0">
                {data.identifiers.map((identifier) => (
                  <li key={identifier.label}>
                    {identifier.href ? (
                      <Button
                        variant="secondary"
                        size="s"
                        href={identifier.href}
                        className="h-7 rounded-pill px-2.5 text-xs"
                      >
                        {identifier.label}
                      </Button>
                    ) : (
                      <Badge
                        tone="neutral"
                        className="h-7 items-center rounded-pill px-2.5 text-xs"
                      >
                        {identifier.label}
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </header>
        </div>
      </aside>

      <div
        className="relative isolate w-full min-w-0 flex-1 pb-16"
        role="group"
        aria-label={data.label}
      >
        <div className="h-[196px] max-[960px]:h-0" />
        <div className="select-none">
          <div className="flex h-14 w-full items-center">
            <Tabs
              items={data.tabs}
              value={activeTab}
              onChange={setActiveTab}
              variant="underline"
              label="Разделы профиля"
            />
          </div>
          <div className="flex w-full flex-col gap-10 pt-6">{content}</div>
        </div>
      </div>
    </div>
  );
}
