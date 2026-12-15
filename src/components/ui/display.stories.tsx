import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from './avatar';
import { AvatarName } from './avatar-name';
import { Badge } from './badge';
import { Chip } from './chip';
import { Divider } from './divider';
import { Logo } from './logo';
import { Progress } from './progress';
import { Skeleton } from './skeleton';
import { Spinner } from './spinner';
import { Icon } from './icon';
import { Stack } from './stack';

const meta: Meta = {
  title: 'Primitives/Display',
};

export default meta;
type Story = StoryObj;

export const Badges: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Badge>Neutral</Badge>
      <Badge tone="accent">Premium</Badge>
      <Badge tone="success">Собрано</Badge>
      <Badge tone="error">Ошибка сборки</Badge>
      <Badge tone="warning">На проверке</Badge>
    </div>
  ),
};

export const Chips: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Chip>Все</Chip>
      <Chip active>Java</Chip>
      <Chip>Go</Chip>
      <Chip>Математика</Chip>
    </div>
  ),
};

export const OutlineChips: Story = {
  name: 'Outline chips',
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', maxWidth: 360 }}>
      <Chip variant="outline">Java</Chip>
      <Chip variant="outline">Go</Chip>
      <Chip variant="outline" active>
        Математика
      </Chip>
      <Chip variant="outline">Алгоритмы</Chip>
    </div>
  ),
};

export const DarkChips: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        gap: 8,
        flexWrap: 'wrap',
        padding: 24,
        borderRadius: 16,
        background: '#333',
      }}
    >
      <Chip tone="dark">О проекте</Chip>
      <Chip tone="dark">Вакансии</Chip>
      <Chip tone="dark">Разборы задач</Chip>
    </div>
  ),
};

export const Avatars: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Avatar size="s" initials="Дж" />
        <Avatar initials="Дж" />
        <Avatar size="l" initials="АС" />
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Avatar variant="gradient" size="s" initials="Дж" />
        <Avatar variant="gradient" initials="Дж" />
        <Avatar variant="gradient" size="l" initials="АС" />
        <Avatar
          variant="gradient"
          size="xl"
          src="/external/avatar-4.webp"
          alt="Пользователь"
          initials="Дж"
          rating={310}
        />
      </div>
    </div>
  ),
};

export const AvatarNames: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <AvatarName src="/external/avatar-1.webp" name="Анна Смирнова" />
        <AvatarName name="Анна Смирнова" />
        <AvatarName />
      </div>
      <div style={{ width: 140 }}>
        <AvatarName name="Александра Константиновна Преображенская" />
      </div>
    </div>
  ),
};

export const ProgressBars: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: 360 }}>
      <div>
        <div className="tb-text-s" style={{ marginBottom: 8 }}>
          Акцентная
        </div>
        <Progress value={35} />
      </div>
      <div>
        <div className="tb-text-s" style={{ marginBottom: 8 }}>
          Прогресс
        </div>
        <Progress value={70} tone="brand" />
      </div>
    </div>
  ),
};

export const Spinners: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Spinner size={16} />
      <Spinner size={24} />
      <Spinner size={40} />
    </div>
  ),
};

export const Skeletons: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 360 }}>
      <Skeleton height={24} width="60%" />
      <Skeleton height={16} />
      <Skeleton height={16} />
      <Skeleton height={120} radius="l" />
    </div>
  ),
};

export const Dividers: Story = {
  render: () => (
    <Stack gap="4" style={{ width: 360 }}>
      <p className="tb-text-m">До раздела</p>
      <Divider />
      <p className="tb-text-m">После раздела</p>
    </Stack>
  ),
};

export const Logos: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <Logo />
      <Logo className="tb-h2" />
    </div>
  ),
};

export const IconsGallery: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', maxWidth: 400 }}>
      <Icon name="search" />
      <Icon name="user" />
      <Icon name="menu" />
      <Icon name="chevronDown" />
      <Icon name="arrowRight" />
      <Icon name="info" />
      <Icon name="star" />
      <Icon name="shield" />
    </div>
  ),
};
