import type { BadgeTone } from '../../../ui/Display';

export interface RepoLanguage {
  name: string;
  percent: number;
  tone: BadgeTone;
}

export interface RepoFile {
  path: string;
  kind: 'dir' | 'file';
  message: string;
  author: string;
  updatedAt: string;
}

export interface RepoRelease {
  tag: string;
  title: string;
  publishedAt: string;
  notes: string;
  prerelease?: boolean;
}

export interface RepoContributor {
  login: string;
  initials: string;
  commits: number;
}

export interface RepoIssueLabel {
  label: string;
  tone: BadgeTone;
}

export interface RepoIssue {
  number: number;
  title: string;
  labels: RepoIssueLabel[];
  author: string;
  openedAt: string;
  comments: number;
  state: 'open' | 'closed';
}

export interface RepoPageData {
  owner: string;
  name: string;
  description: string;
  visibility: 'public' | 'private';
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  openPullRequests: number;
  defaultBranch: string;
  topics: string[];
  homepage: string;
  license: string;
  languages: RepoLanguage[];
  files: RepoFile[];
  releases: RepoRelease[];
  contributors: RepoContributor[];
  issues: RepoIssue[];
}

export const repoPageData: RepoPageData = {
  owner: 'juce-labs',
  name: 'juce-ui',
  description:
    'React UI kit: примитивы, AI-паттерны, блоки и страницы. Токены, темы, доступность и Storybook из коробки.',
  visibility: 'public',
  stars: 4281,
  forks: 317,
  watchers: 64,
  openIssues: 23,
  openPullRequests: 7,
  defaultBranch: 'main',
  topics: ['react', 'typescript', 'design-system', 'storybook', 'a11y', 'ui-kit'],
  homepage: 'juce.design',
  license: 'MIT',
  languages: [
    { name: 'TypeScript', percent: 72, tone: 'accent' },
    { name: 'CSS', percent: 14, tone: 'neutral' },
    { name: 'Go', percent: 8, tone: 'success' },
    { name: 'Shell', percent: 4, tone: 'warning' },
    { name: 'Other', percent: 2, tone: 'error' },
  ],
  files: [
    {
      path: '.github',
      kind: 'dir',
      message: 'Добавить релизный workflow по тегу',
      author: 'anna-k',
      updatedAt: '2 дня назад',
    },
    {
      path: 'docs',
      kind: 'dir',
      message: 'Описать формулу вложенного радиуса',
      author: 'kirill',
      updatedAt: '3 дня назад',
    },
    {
      path: 'openspec',
      kind: 'dir',
      message: 'Контракт темизации и форм',
      author: 'marina',
      updatedAt: '5 дней назад',
    },
    {
      path: 'scripts',
      kind: 'dir',
      message: 'Проверка содержимого пакета',
      author: 'ilya',
      updatedAt: 'неделю назад',
    },
    {
      path: 'src',
      kind: 'dir',
      message: 'Вынести расчёт вложенного радиуса в lib',
      author: 'kirill',
      updatedAt: 'неделю назад',
    },
    {
      path: 'tools',
      kind: 'dir',
      message: 'Зафиксировать baseline отступов',
      author: 'anna-k',
      updatedAt: '2 недели назад',
    },
    {
      path: 'CHANGELOG.md',
      kind: 'file',
      message: 'Релиз 0.6.1',
      author: 'kirill',
      updatedAt: '12 ноя',
    },
    {
      path: 'package.json',
      kind: 'file',
      message: 'Поднять peer-зависимости до React 19',
      author: 'marina',
      updatedAt: '12 ноя',
    },
    {
      path: 'README.md',
      kind: 'file',
      message: 'Описать первый кадр без мигания темы',
      author: 'ilya',
      updatedAt: '15 ноя',
    },
    {
      path: 'vite.config.ts',
      kind: 'file',
      message: 'Разделять шрифты на сборке',
      author: 'anna-k',
      updatedAt: '18 ноя',
    },
  ],
  releases: [
    {
      tag: 'v0.6.1',
      title: 'Вложенный радиус и стабильные доки',
      publishedAt: '12 ноя',
      notes: 'Формула inner = outer − padding, единый пакет и 4 CSS-входа.',
    },
    {
      tag: 'v0.6.0',
      title: 'Темы через data-theme',
      publishedAt: '28 окт',
      notes: 'Удалён класс .dark, роли радиусов и движения переехали в structure.css.',
    },
    {
      tag: 'v0.5.4',
      title: 'Доступность полей и таблиц',
      publishedAt: '9 окт',
      notes: 'Доступные имена, focus-visible и клавиатура в составных контролах.',
      prerelease: true,
    },
  ],
  contributors: [
    { login: 'kirill', initials: 'КЮ', commits: 412 },
    { login: 'anna-k', initials: 'АК', commits: 188 },
    { login: 'marina', initials: 'МС', commits: 97 },
    { login: 'ilya', initials: 'ИП', commits: 64 },
    { login: 'tolya', initials: 'АТ', commits: 21 },
  ],
  issues: [
    {
      number: 412,
      title: 'Nested radius не обновляется при смене density',
      labels: [
        { label: 'баг', tone: 'error' },
        { label: 'радиусы', tone: 'warning' },
      ],
      author: 'anna-k',
      openedAt: '2 часа назад',
      comments: 4,
      state: 'open',
    },
    {
      number: 408,
      title: 'ThemeProvider даёт hydration mismatch в SSR',
      labels: [
        { label: 'баг', tone: 'error' },
        { label: 'SSR', tone: 'accent' },
      ],
      author: 'ilya',
      openedAt: 'вчера',
      comments: 9,
      state: 'open',
    },
    {
      number: 401,
      title: 'Carousel перехватывает стрелки в поле ввода',
      labels: [
        { label: 'a11y', tone: 'accent' },
        { label: 'клавиатура', tone: 'neutral' },
      ],
      author: 'marina',
      openedAt: '3 дня назад',
      comments: 6,
      state: 'open',
    },
    {
      number: 396,
      title: 'Добавить размер xs для Button',
      labels: [{ label: 'enhancement', tone: 'success' }],
      author: 'kirill',
      openedAt: '5 дней назад',
      comments: 2,
      state: 'closed',
    },
  ],
};
