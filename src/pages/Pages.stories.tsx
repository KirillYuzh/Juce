import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Background as FlowBackground,
  Controls,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AssistantPage } from './AssistantPage';
import { HomePage } from './HomePage';
import { Header } from '../components/blocks/Header';
import { Footer } from '../components/blocks/Footer';
import { homeNav } from '../data/home';
import { Breadcrumbs, Page, PageContent, PageHeader } from '../components/ui/Page';
import { Button, IconButton } from '../components/ui/Button';
import { Checkbox, ChipSelect, Input, Select, Switch, Textarea } from '../components/ui/Fields';
import {
  Avatar,
  Badge,
  Divider,
  Progress,
  Skeleton,
  Spinner,
  type BadgeTone,
} from '../components/ui/Display';
import {
  Card,
  CardAction,
  CardBody,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from '../components/ui/Card';
import { Grid, Stack } from '../components/ui/Layout';
import { Callout, Heading, Text } from '../components/ui/Typography';
import { Icon } from '../components/ui/Icon';
import { Table, type TableColumn, type TableSort } from '../components/ui/Table';
import { Pagination } from '../components/ui/Pagination';
import { AreaChart, BarChart, LineChart } from '../components/ui/charts';
import { StateMessage } from '../components/ui/StateMessage';
import { Timeline, type TimelineItem } from '../components/ui/Timeline';
import { DescriptionList } from '../components/ui/DescriptionList';
import { Tabs } from '../components/ui/Navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/Dialog';
import { AlertDialog } from '../components/ui/AlertDialog';
import { ToastProvider, useToast } from '../components/ui/Toast';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from '../components/ui/Sidebar';
import { Section } from '../components/ui/Section';
import { useThemeTokens } from '../lib/use-theme-tokens';
import SideRays from '../patterns/using-other-libs/react-bits/backgrounds/SideRays/SideRays';
import graphStyles from './Graph.module.css';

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

/* ───────────────────────────── Workspace: данные ───────────────────────────── */

type RequestStatus = 'new' | 'progress' | 'review' | 'done';
type RequestPriority = 'high' | 'medium' | 'low';
type RequestLanguage = 'Java' | 'Go' | 'SQL' | 'TypeScript';
type QueueTab = 'all' | 'priority' | 'done';

interface RequestRow {
  id: string;
  title: string;
  description: string;
  author: string;
  team: string;
  language: RequestLanguage;
  priority: RequestPriority;
  status: RequestStatus;
  updatedMinutes: number;
  tags: string[];
}

const STATUS_VALUES: RequestStatus[] = ['new', 'progress', 'review', 'done'];
const LANGUAGE_VALUES: RequestLanguage[] = ['Java', 'Go', 'SQL', 'TypeScript'];
const PRIORITY_VALUES: RequestPriority[] = ['high', 'medium', 'low'];

const STATUS_LABEL: Record<RequestStatus, string> = {
  new: 'Новый',
  progress: 'В работе',
  review: 'На проверке',
  done: 'Готово',
};

const STATUS_TONE: Record<RequestStatus, BadgeTone> = {
  new: 'accent',
  progress: 'warning',
  review: 'neutral',
  done: 'success',
};

const PRIORITY_LABEL: Record<RequestPriority, string> = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

const PRIORITY_TONE: Record<RequestPriority, BadgeTone> = {
  high: 'error',
  medium: 'warning',
  low: 'neutral',
};

const seedRequests: RequestRow[] = [
  {
    id: 'JR-1042',
    title: 'Утечка горутин в воркере заказов',
    description: 'Под нагрузкой воркер накапливает горутины и не отдаёт память после ретраев.',
    author: 'Анна Соколова',
    team: 'Java-платформа',
    language: 'Go',
    priority: 'high',
    status: 'progress',
    updatedMinutes: 14,
    tags: ['горутины', 'память'],
  },
  {
    id: 'JR-1041',
    title: 'N+1 запрос в сервисе каталога',
    description: 'Список товаров грузится 40 запросами к базе вместо одного join.',
    author: 'Марина Ким',
    team: 'Каталог',
    language: 'Java',
    priority: 'high',
    status: 'review',
    updatedMinutes: 38,
    tags: ['JPA', 'оптимизация'],
  },
  {
    id: 'JR-1039',
    title: 'Пул соединений исчерпан под нагрузкой',
    description: 'При 300 RPS пул HikariCP уходит в ожидание и запросы падают по таймауту.',
    author: 'Илья Морозов',
    team: 'Платежи',
    language: 'Java',
    priority: 'high',
    status: 'new',
    updatedMinutes: 55,
    tags: ['hikari', 'нагрузка'],
  },
  {
    id: 'JR-1036',
    title: 'Долгий cold start у функции отчётов',
    description: 'Первый вызов Lambda занимает 4,2 с из-за инициализации клиента S3.',
    author: 'Дарья Лебедева',
    team: 'Отчётность',
    language: 'Go',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 79,
    tags: ['lambda', 'cold start'],
  },
  {
    id: 'JR-1034',
    title: 'Гонка при записи в кэш сессий',
    description: 'Параллельные запросы перетирают сессию и разлогинивают пользователя.',
    author: 'Анна Соколова',
    team: 'Авторизация',
    language: 'Go',
    priority: 'high',
    status: 'review',
    updatedMinutes: 104,
    tags: ['гонка', 'redis'],
  },
  {
    id: 'JR-1031',
    title: 'Ошибка сериализации BigDecimal в API',
    description: 'Цены с четырьмя знаками приходят строкой, клиент падает на парсинге.',
    author: 'Пётр Волков',
    team: 'Платежи',
    language: 'Java',
    priority: 'medium',
    status: 'done',
    updatedMinutes: 128,
    tags: ['json', 'api'],
  },
  {
    id: 'JR-1029',
    title: 'Индексы не используются в отчёте по складу',
    description: 'План запроса идёт в seq scan на 2,4 млн строк, отчёт открывается минуту.',
    author: 'Марина Ким',
    team: 'Склад',
    language: 'SQL',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 163,
    tags: ['индексы', 'postgres'],
  },
  {
    id: 'JR-1027',
    title: 'Дубли задач при повторной доставке',
    description: 'Консьюмер не проверяет message id и создаёт вторую задачу.',
    author: 'Дарья Лебедева',
    team: 'Оркестратор',
    language: 'Go',
    priority: 'medium',
    status: 'new',
    updatedMinutes: 195,
    tags: ['kafka', 'идемпотентность'],
  },
  {
    id: 'JR-1024',
    title: 'Пагинация теряет последнюю страницу',
    description: 'При нечётном количестве элементов последняя страница отдаёт пустой список.',
    author: 'Илья Морозов',
    team: 'Лента',
    language: 'TypeScript',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 241,
    tags: ['пагинация', 'ux'],
  },
  {
    id: 'JR-1018',
    title: 'Не закрывается транзакция при исключении',
    description: 'В ветке ошибки соединение возвращается в пул с открытой транзакцией.',
    author: 'Анна Соколова',
    team: 'Платежи',
    language: 'Java',
    priority: 'high',
    status: 'review',
    updatedMinutes: 332,
    tags: ['транзакции', 'jdbc'],
  },
  {
    id: 'JR-1012',
    title: 'Retry не срабатывает на ответ 429',
    description: 'HTTP-клиент повторяет только 5xx, на 429 запрос сразу уходит в ошибку.',
    author: 'Дарья Лебедева',
    team: 'Интеграции',
    language: 'TypeScript',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 421,
    tags: ['retry', 'http'],
  },
  {
    id: 'JR-1009',
    title: 'Избыточные аллокации в парсере CSV',
    description: 'Парсер создаёт строку на каждую ячейку, на файле 1 ГБ это 12 ГБ мусора.',
    author: 'Илья Морозов',
    team: 'Импорт',
    language: 'Go',
    priority: 'low',
    status: 'new',
    updatedMinutes: 468,
    tags: ['аллокации', 'csv'],
  },
];

const PAGE_SIZE = 5;

const TAB_ITEMS = [
  { id: 'all', label: 'Все' },
  { id: 'priority', label: 'Срочные' },
  { id: 'done', label: 'Готово' },
];

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'Все статусы' },
  ...STATUS_VALUES.map((value) => ({ value, label: STATUS_LABEL[value] })),
];

const LANGUAGE_FILTER_OPTIONS = [
  { value: 'all', label: 'Все языки' },
  ...LANGUAGE_VALUES.map((value) => ({ value, label: value })),
];

const FORM_LANGUAGE_OPTIONS = LANGUAGE_VALUES.map((value) => ({ value, label: value }));
const FORM_PRIORITY_OPTIONS = PRIORITY_VALUES.map((value) => ({
  value,
  label: PRIORITY_LABEL[value],
}));
const FORM_STATUS_OPTIONS = STATUS_VALUES.map((value) => ({
  value,
  label: STATUS_LABEL[value],
}));

const TAG_OPTIONS = [
  { value: 'память', label: 'память' },
  { value: 'нагрузка', label: 'нагрузка' },
  { value: 'индексы', label: 'индексы' },
  { value: 'гонка', label: 'гонка' },
  { value: 'retry', label: 'retry' },
  { value: 'api', label: 'api' },
];

const volumeByDay = [
  { day: 'Пн', incoming: 18, closed: 15 },
  { day: 'Вт', incoming: 24, closed: 21 },
  { day: 'Ср', incoming: 21, closed: 20 },
  { day: 'Чт', incoming: 27, closed: 22 },
  { day: 'Пт', incoming: 19, closed: 23 },
  { day: 'Сб', incoming: 8, closed: 10 },
  { day: 'Вс', incoming: 6, closed: 7 },
];

const languageLoad = [
  { language: 'Java', hours: 28 },
  { language: 'Go', hours: 22 },
  { language: 'SQL', hours: 11 },
  { language: 'TypeScript', hours: 7 },
];

const responseTrend = [
  { day: 'Пн', minutes: 96 },
  { day: 'Вт', minutes: 88 },
  { day: 'Ср', minutes: 74 },
  { day: 'Чт', minutes: 81 },
  { day: 'Пт', minutes: 63 },
  { day: 'Сб', minutes: 58 },
  { day: 'Вс', minutes: 52 },
];

const activity: TimelineItem[] = [
  {
    id: 'a1',
    title: 'Анна закрыла JR-1031',
    description: 'Проверка исправления N+1 в сервисе каталога пройдена',
    time: '12 мин',
    tone: 'success',
  },
  {
    id: 'a2',
    title: 'Илья взял JR-1042',
    description: 'Разбор утечки горутин в воркере заказов',
    time: '14 мин',
    tone: 'accent',
  },
  {
    id: 'a3',
    title: 'Марина ответила в JR-1034',
    description: 'Добавлен план воспроизведения гонки в кэше сессий',
    time: '38 мин',
    tone: 'neutral',
  },
  {
    id: 'a4',
    title: 'Пётр вернул JR-1018',
    description: 'Нужны тесты на откат транзакции при исключении',
    time: '1 ч',
    tone: 'error',
  },
];

interface Draft {
  id?: string;
  title: string;
  author: string;
  language: RequestLanguage;
  priority: RequestPriority;
  status: RequestStatus;
  description: string;
  tags: string[];
  startNow: boolean;
  notify: boolean;
}

const emptyDraft = (): Draft => ({
  title: '',
  author: '',
  language: 'Java',
  priority: 'medium',
  status: 'new',
  description: '',
  tags: [],
  startNow: false,
  notify: true,
});

const isStatus = (value: string): value is RequestStatus =>
  STATUS_VALUES.some((item) => item === value);

const isLanguage = (value: string): value is RequestLanguage =>
  LANGUAGE_VALUES.some((item) => item === value);

const isPriority = (value: string): value is RequestPriority =>
  PRIORITY_VALUES.some((item) => item === value);

const isTab = (value: string): value is QueueTab =>
  value === 'all' || value === 'priority' || value === 'done';

function sortRequests(rows: RequestRow[], sort: TableSort | null): RequestRow[] {
  if (!sort) return rows;
  const factor = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((left, right) => {
    switch (sort.columnId) {
      case 'id':
        return left.id.localeCompare(right.id, 'ru') * factor;
      case 'title':
        return left.title.localeCompare(right.title, 'ru') * factor;
      case 'language':
        return left.language.localeCompare(right.language, 'ru') * factor;
      case 'updatedMinutes':
        return (left.updatedMinutes - right.updatedMinutes) * factor;
      default:
        return 0;
    }
  });
}

function nextRequestId(rows: RequestRow[]): string {
  const max = rows.reduce((value, row) => {
    const numeric = Number(row.id.split('-')[1]);
    return Number.isFinite(numeric) ? Math.max(value, numeric) : value;
  }, 1000);
  return `JR-${max + 1}`;
}

function formatUpdated(minutes: number): string {
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  return `${Math.floor(hours / 24)} дн назад`;
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} мин`;
  return rest === 0 ? `${hours} ч` : `${hours} ч ${rest} мин`;
}

const KPI_COLUMNS: CSSProperties = {
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
};

const CARD_COLUMNS: CSSProperties = {
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
};

function WorkspaceStory() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<RequestRow[]>(seedRequests);
  const [tab, setTab] = useState<QueueTab>('all');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<RequestStatus | 'all'>('all');
  const [language, setLanguage] = useState<RequestLanguage | 'all'>('all');
  const [sort, setSort] = useState<TableSort | null>({
    columnId: 'updatedMinutes',
    direction: 'desc',
  });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [titleError, setTitleError] = useState(false);
  const [deleting, setDeleting] = useState<RequestRow | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );

  const openEditor = (row?: RequestRow) => {
    setDraft(
      row
        ? {
            id: row.id,
            title: row.title,
            author: row.author,
            language: row.language,
            priority: row.priority,
            status: row.status,
            description: row.description,
            tags: row.tags,
            startNow: row.status === 'progress',
            notify: true,
          }
        : emptyDraft()
    );
    setTitleError(false);
    setEditorOpen(true);
  };

  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setTitleError(true);
      return;
    }

    if (draft.id) {
      setRequests((current) =>
        current.map((row) =>
          row.id === draft.id
            ? {
                ...row,
                title,
                author: draft.author.trim() || row.author,
                language: draft.language,
                priority: draft.priority,
                status: draft.status,
                description: draft.description.trim(),
                tags: draft.tags,
              }
            : row
        )
      );
      toast({ title: 'Запрос обновлён', description: `${draft.id} · ${title}`, tone: 'success' });
    } else {
      const id = nextRequestId(requests);
      const nextStatus: RequestStatus =
        draft.startNow && draft.status === 'new' ? 'progress' : draft.status;
      setRequests((current) => [
        {
          id,
          title,
          description: draft.description.trim(),
          author: draft.author.trim() || 'Вы',
          team: 'Команда «Вектор»',
          language: draft.language,
          priority: draft.priority,
          status: nextStatus,
          updatedMinutes: 0,
          tags: draft.tags,
        },
        ...current,
      ]);
      setPage(1);
      toast({
        title: 'Запрос создан',
        description: draft.notify ? `${id} · автор получит уведомление` : `${id} · без уведомления`,
        tone: 'success',
      });
    }

    setEditorOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const id = deleting.id;
    setRequests((current) => current.filter((row) => row.id !== id));
    setSelected((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    toast({ title: 'Запрос удалён', description: `${id} убран из очереди`, tone: 'neutral' });
  };

  const refresh = () => {
    if (loading) return;
    setLoading(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setLoading(false);
      toast({
        title: 'Очередь синхронизирована',
        description: `${requests.length} запросов загружено за 0,4 с`,
        tone: 'success',
      });
    }, 700);
  };

  const assignSelected = () => {
    if (selected.size === 0) return;
    const count = selected.size;
    setRequests((current) =>
      current.map((row) =>
        selected.has(row.id)
          ? { ...row, status: row.status === 'new' ? 'progress' : row.status }
          : row
      )
    );
    setSelected(new Set());
    toast({
      title: `Назначено: ${count}`,
      description: 'Запросы перешли к вам в работу',
      tone: 'success',
    });
  };

  const resetFilters = () => {
    setQuery('');
    setStatus('all');
    setLanguage('all');
    setTab('all');
    setPage(1);
  };

  const changeTab = (id: string) => {
    if (!isTab(id)) return;
    setTab(id);
    setPage(1);
  };

  const changeStatus = (value: string) => {
    setStatus(isStatus(value) ? value : 'all');
    setPage(1);
  };

  const changeLanguage = (value: string) => {
    setLanguage(isLanguage(value) ? value : 'all');
    setPage(1);
  };

  const columns: TableColumn<RequestRow>[] = [
    {
      kind: 'value',
      id: 'title',
      header: 'Запрос',
      value: (row) => row.title,
      cell: (row) => (
        <Stack gap="1">
          <Text as="span" weight="medium">
            {row.title}
          </Text>
          <Text as="span" size="s" tone="secondary">
            {row.id} · {row.author}
          </Text>
        </Stack>
      ),
    },
    {
      kind: 'value',
      id: 'status',
      header: 'Статус',
      width: '140px',
      value: (row) => STATUS_LABEL[row.status],
      sortable: false,
      cell: (row) => <Badge tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</Badge>,
    },
    {
      kind: 'node',
      id: 'priority',
      header: 'Приоритет',
      width: '130px',
      cell: (row) => (
        <Badge tone={PRIORITY_TONE[row.priority]}>{PRIORITY_LABEL[row.priority]}</Badge>
      ),
    },
    {
      kind: 'value',
      id: 'language',
      header: 'Язык',
      width: '110px',
      value: (row) => row.language,
    },
    {
      kind: 'value',
      id: 'updatedMinutes',
      header: 'Обновлён',
      width: '130px',
      value: (row) => row.updatedMinutes,
      cell: (row) => formatUpdated(row.updatedMinutes),
    },
    {
      kind: 'node',
      id: 'actions',
      header: '',
      align: 'end',
      width: '72px',
      cell: (row) => (
        <Stack direction="row" gap="1" justify="end">
          <IconButton
            icon="trash"
            label={`Удалить ${row.id}`}
            size="s"
            variant="ghost"
            onClick={() => setDeleting(row)}
          />
        </Stack>
      ),
    },
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = requests.filter((row) => {
    if (tab === 'priority' && row.priority !== 'high') return false;
    if (tab === 'done' && row.status !== 'done') return false;
    if (status !== 'all' && row.status !== status) return false;
    if (language !== 'all' && row.language !== language) return false;
    if (!normalizedQuery) return true;
    const haystack = `${row.id} ${row.title} ${row.author} ${row.team}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const sorted = sortRequests(filtered, sort);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openCount = requests.filter((row) => row.status !== 'done').length;
  const urgentCount = requests.filter(
    (row) => row.priority === 'high' && row.status !== 'done'
  ).length;
  const doneCount = requests.filter((row) => row.status === 'done').length;
  const doneShare = requests.length ? Math.round((doneCount / requests.length) * 100) : 0;
  const averageWait = Math.round(
    requests.reduce((sum, row) => sum + row.updatedMinutes, 0) / Math.max(requests.length, 1)
  );

  return (
    <Stack gap="none" style={{ minHeight: '100vh' }}>
      <Header nav={homeNav} />

      <SidebarProvider style={{ flex: 1 }}>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton icon={<Icon name="globe" size={20} />}>
                  Команда «Вектор»
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Пространство</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      icon={<Icon name="doc" size={20} />}
                      isActive={tab === 'all'}
                      onClick={() => changeTab('all')}
                    >
                      Очередь разборов
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{openCount}</SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name="code" size={20} />}>
                      Мои разборы
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name="star" size={20} />}>
                      Метрики
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name="folder" size={20} />}>
                      База знаний
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarSeparator />

            <SidebarGroup>
              <SidebarGroupLabel>Команда</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name="user" size={20} />}>
                      Анна Соколова
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name="user" size={20} />}>
                      Илья Морозов
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name="user" size={20} />}>
                      Марина Ким
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name="user" size={20} />}>
                      Пётр Волков
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarSeparator />

            <SidebarGroup>
              <SidebarGroupLabel>Сводка</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      icon={<Icon name="alertCircle" size={20} />}
                      isActive={tab === 'priority'}
                      onClick={() => changeTab('priority')}
                    >
                      Срочные
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{urgentCount}</SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      icon={<Icon name="checkCircle" size={20} />}
                      isActive={tab === 'done'}
                      onClick={() => changeTab('done')}
                    >
                      Готово за неделю
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{doneCount}</SidebarMenuBadge>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton icon={<Icon name="shield" size={20} />}>
                  Настройки
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>

          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <Stack
            direction="row"
            align="center"
            justify="between"
            gap="4"
            style={{ padding: 'var(--tb-space-3) var(--tb-space-6)' }}
          >
            <Stack direction="row" align="center" gap="3">
              <SidebarTrigger />
              <Text as="span" size="s" weight="medium">
                Кабинет аналитика
              </Text>
              <Badge tone="accent">Бета</Badge>
            </Stack>
            <Stack direction="row" align="center" gap="2">
              <IconButton
                icon="refresh"
                label="Синхронизировать очередь"
                size="s"
                variant="ghost"
                onClick={refresh}
              />
              <Avatar initials="АС" size="s" />
            </Stack>
          </Stack>

          <Divider />

          <Page>
            <PageHeader
              breadcrumbs={
                <Breadcrumbs
                  items={[
                    { label: 'Кабинет', href: '#' },
                    { label: 'Команда «Вектор»', href: '#' },
                    { label: 'Очередь разборов' },
                  ]}
                />
              }
              title="Очередь разборов"
              description="Запросы на разбор кода от команд Java, Go и данных. Сначала — то, что ждёт дольше."
              actions={
                <>
                  <Button
                    variant="secondary"
                    size="m"
                    iconLeft="download"
                    onClick={() =>
                      toast({
                        title: 'Выгрузка готова',
                        description: 'CSV с очередью отправлен на почту',
                        tone: 'neutral',
                      })
                    }
                  >
                    Выгрузить
                  </Button>
                  <Button size="m" iconLeft="plus" onClick={() => openEditor()}>
                    Новый запрос
                  </Button>
                </>
              }
            />

            <PageContent>
              <Stack gap="6">
                <Grid columns={4} gap="4" style={KPI_COLUMNS}>
                  <Card>
                    <CardBody>
                      <Text as="p" size="s" tone="secondary">
                        В очереди
                      </Text>
                      <Stack direction="row" gap="3" align="baseline" wrap>
                        <Heading level={3} as="p">{openCount}</Heading>
                        <Badge tone="warning">{urgentCount} срочных</Badge>
                      </Stack>
                      <Text as="p" size="s" tone="tertiary">
                        Открытые запросы за последние семь дней
                      </Text>
                    </CardBody>
                  </Card>

                  <Card>
                    <CardBody>
                      <Text as="p" size="s" tone="secondary">
                        Среднее ожидание
                      </Text>
                      <Stack direction="row" gap="3" align="baseline" wrap>
                        <Heading level={3} as="p">{formatDuration(averageWait)}</Heading>
                        <Badge tone={averageWait <= 120 ? 'success' : 'error'}>SLA 2 ч</Badge>
                      </Stack>
                      <Text as="p" size="s" tone="tertiary">
                        От поступления до первого ответа
                      </Text>
                    </CardBody>
                  </Card>

                  <Card>
                    <CardBody>
                      <Text as="p" size="s" tone="secondary">
                        Закрыто
                      </Text>
                      <Stack direction="row" gap="3" align="baseline" wrap>
                        <Heading level={3} as="p">{doneCount}</Heading>
                        <Badge tone="success">{doneShare}%</Badge>
                      </Stack>
                      <Progress value={doneShare} label="Доля закрытых запросов" tone="brand" />
                      <Text as="p" size="s" tone="tertiary">
                        Доля закрытых от всех запросов
                      </Text>
                    </CardBody>
                  </Card>

                  <Card>
                    <CardBody>
                      <Text as="p" size="s" tone="secondary">
                        Оценка качества
                      </Text>
                      <Stack direction="row" gap="3" align="baseline" wrap>
                        <Heading level={3} as="p">4,8</Heading>
                        <Badge tone="success">+0,2</Badge>
                      </Stack>
                      <Text as="p" size="s" tone="tertiary">
                        По 128 оценкам авторов за месяц
                      </Text>
                    </CardBody>
                  </Card>
                </Grid>

                <Card>
                  <CardBody>
                    <CardHeader>
                      <Stack gap="1">
                        <CardTitle as="h2">Запросы команды</CardTitle>
                        <CardDescription>
                          {sorted.length} из {requests.length} запросов после фильтров
                        </CardDescription>
                      </Stack>
                      <CardAction>
                        <Badge tone="neutral">SLA 2 ч</Badge>
                      </CardAction>
                    </CardHeader>

                    <CardContent>
                      <Tabs
                        items={TAB_ITEMS}
                        value={tab}
                        onChange={changeTab}
                        label="Быстрые фильтры очереди"
                      />

                      <Stack direction="row" gap="3" align="end" wrap>
                        <Input
                          placeholder="Поиск по теме, номеру или автору"
                          value={query}
                          style={{ width: 280 }}
                          onChange={(event) => {
                            setQuery(event.target.value);
                            setPage(1);
                          }}
                        />
                        <Select
                          options={STATUS_FILTER_OPTIONS}
                          value={status}
                          style={{ width: 180 }}
                          onChange={changeStatus}
                          aria-label="Фильтр по статусу"
                        />
                        <Select
                          options={LANGUAGE_FILTER_OPTIONS}
                          value={language}
                          style={{ width: 170 }}
                          onChange={changeLanguage}
                          aria-label="Фильтр по языку"
                        />
                        <Button
                          variant="outline"
                          size="m"
                          iconLeft="refresh"
                          loading={loading}
                          onClick={refresh}
                        >
                          Обновить
                        </Button>
                      </Stack>

                      {selected.size > 0 && (
                        <Callout
                          tone="info"
                          title={`Выбрано: ${selected.size}`}
                          action={{ label: 'Назначить себе', onClick: assignSelected }}
                        >
                          Запросы перейдут к вам в работу, статус новых сменится на «В работе».
                        </Callout>
                      )}

                      {loading ? (
                        <Stack gap="3">
                          <Stack direction="row" gap="2" align="center">
                            <Spinner size={20} />
                            <Text as="span" size="s" tone="secondary">
                              Загружаем очередь…
                            </Text>
                          </Stack>
                          {Array.from({ length: 5 }, (_, index) => (
                            <Skeleton key={index} height={44} radius="s" />
                          ))}
                        </Stack>
                      ) : (
                        <Table
                          columns={columns}
                          rows={visibleRows}
                          rowKey={(row) => row.id}
                          rowLabel={(row) => `${row.id}: ${row.title}`}
                          sort={sort}
                          onSortChange={setSort}
                          selectable
                          selectedKeys={selected}
                          onSelectionChange={setSelected}
                          onRowClick={openEditor}
                          caption="Запросы на разбор кода"
                          empty={
                            <StateMessage
                              icon={<Icon name="search" size={32} />}
                              title="Ничего не найдено"
                              text="Измените запрос или сбросьте фильтры — в очереди есть другие разборы."
                              action={
                                <Button size="s" variant="secondary" onClick={resetFilters}>
                                  Сбросить фильтры
                                </Button>
                              }
                            />
                          }
                        />
                      )}
                    </CardContent>
                  </CardBody>

                  <CardFooter>
                    <Stack
                      direction="row"
                      align="center"
                      justify="between"
                      gap="3"
                      wrap
                      style={{ width: '100%' }}
                    >
                      <Text as="span" size="s" tone="secondary">
                        Показано {visibleRows.length} из {sorted.length}
                      </Text>
                      <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />
                    </Stack>
                  </CardFooter>
                </Card>

                <Grid columns={3} gap="6" style={CARD_COLUMNS}>
                  <Card>
                    <CardBody>
                      <CardHeader>
                        <Stack gap="1">
                          <CardTitle as="h3">Нагрузка за неделю</CardTitle>
                          <CardDescription>Поступило и закрыто, запросов в день</CardDescription>
                        </Stack>
                      </CardHeader>
                      <AreaChart
                        data={volumeByDay}
                        xKey="day"
                        series={[
                          { key: 'incoming', label: 'Поступило' },
                          { key: 'closed', label: 'Закрыто' },
                        ]}
                        height={200}
                        legend
                      />
                    </CardBody>
                  </Card>

                  <Card>
                    <CardBody>
                      <CardHeader>
                        <Stack gap="1">
                          <CardTitle as="h3">Языки под нагрузкой</CardTitle>
                          <CardDescription>Часы в очереди за неделю</CardDescription>
                        </Stack>
                      </CardHeader>
                      <BarChart
                        data={languageLoad}
                        xKey="language"
                        series={[{ key: 'hours', label: 'Часы' }]}
                        layout="horizontal"
                        height={200}
                        labels
                        valueFormat={(value) => `${value} ч`}
                        aria-label="Часы в очереди по языкам"
                      />
                    </CardBody>
                  </Card>

                  <Card>
                    <CardBody>
                      <CardHeader>
                        <Stack gap="1">
                          <CardTitle as="h3">Первый ответ</CardTitle>
                          <CardDescription>Медиана по дням, минуты</CardDescription>
                        </Stack>
                      </CardHeader>
                      <LineChart
                        data={responseTrend}
                        xKey="day"
                        series={[{ key: 'minutes', label: 'Минуты' }]}
                        height={200}
                        dots
                        valueFormat={(value) => `${value} мин`}
                        aria-label="Медиана первого ответа по дням"
                      />
                    </CardBody>
                  </Card>
                </Grid>

                <Grid columns={2} gap="6" style={CARD_COLUMNS}>
                  <Card>
                    <CardBody>
                      <CardTitle as="h3">Последние события</CardTitle>
                      <Timeline items={activity} />
                    </CardBody>
                  </Card>

                  <Card>
                    <CardBody>
                      <CardTitle as="h3">Регламент очереди</CardTitle>
                      <DescriptionList
                        columns={2}
                        items={[
                          { label: 'Первый ответ', value: 'до 2 часов' },
                          { label: 'Полный разбор', value: 'до 1 рабочего дня' },
                          { label: 'Эскалация', value: 'лид команды' },
                          { label: 'Смена', value: '09:00–19:00 МСК' },
                        ]}
                      />
                      <Divider />
                      <Callout
                        tone="warning"
                        title="Три запроса близки к просрочке"
                        action={{
                          label: 'Напомнить',
                          onClick: () =>
                            toast({
                              title: 'Напоминание отправлено',
                              description: 'Лид команды получил уведомление о просрочке',
                              tone: 'neutral',
                            }),
                        }}
                      >
                        JR-1041, JR-1018 и JR-1034 ждут ответа больше полутора часов.
                      </Callout>
                    </CardBody>
                  </Card>
                </Grid>
              </Stack>
            </PageContent>
          </Page>
        </SidebarInset>
      </SidebarProvider>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent size="m">
          <DialogHeader>
            <DialogTitle>{draft.id ? `Запрос ${draft.id}` : 'Новый запрос'}</DialogTitle>
            <DialogDescription>
              Опишите задачу так, чтобы разбор начался без уточняющих вопросов.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveDraft}>
            <Stack gap="4">
              <Input
                label="Тема"
                placeholder="Например, утечка горутин в воркере"
                value={draft.title}
                error={titleError ? 'Без темы запрос не создать' : undefined}
                required
                onChange={(event) => {
                  setDraft((current) => ({ ...current, title: event.target.value }));
                  if (titleError) setTitleError(false);
                }}
              />
              <Input
                label="Автор"
                value={draft.author}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, author: event.target.value }))
                }
              />
              <Grid columns={2} gap="3" style={CARD_COLUMNS}>
                <Select
                  label="Язык"
                  options={FORM_LANGUAGE_OPTIONS}
                  value={draft.language}
                  onChange={(value) =>
                    setDraft((current) => ({
                      ...current,
                      language: isLanguage(value) ? value : current.language,
                    }))
                  }
                />
                <Select
                  label="Приоритет"
                  options={FORM_PRIORITY_OPTIONS}
                  value={draft.priority}
                  onChange={(value) =>
                    setDraft((current) => ({
                      ...current,
                      priority: isPriority(value) ? value : current.priority,
                    }))
                  }
                />
              </Grid>
              <Select
                label="Статус"
                options={FORM_STATUS_OPTIONS}
                value={draft.status}
                onChange={(value) =>
                  setDraft((current) => ({
                    ...current,
                    status: isStatus(value) ? value : current.status,
                  }))
                }
              />
              <Textarea
                label="Описание"
                placeholder="Что происходит, где падает и что уже проверили"
                rows={3}
                value={draft.description}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, description: event.target.value }))
                }
              />
              <ChipSelect
                label="Метки"
                options={TAG_OPTIONS}
                value={draft.tags}
                onChange={(tags) => setDraft((current) => ({ ...current, tags }))}
              />
              <Stack direction="row" gap="6" wrap align="center">
                <Checkbox
                  label="Взять в работу сразу"
                  checked={draft.startNow}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, startNow: event.target.checked }))
                  }
                />
                <Switch
                  label="Уведомить автора"
                  checked={draft.notify}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, notify: event.target.checked }))
                  }
                />
              </Stack>
              <DialogFooter>
                <Button variant="secondary" size="m" onClick={() => setEditorOpen(false)}>
                  Отмена
                </Button>
                <Button type="submit" size="m">
                  {draft.id ? 'Сохранить' : 'Создать запрос'}
                </Button>
              </DialogFooter>
            </Stack>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Удалить запрос?"
        description={deleting ? `${deleting.id} · ${deleting.title}` : undefined}
        confirmLabel="Удалить"
        cancelLabel="Оставить"
        onConfirm={confirmDelete}
      />
    </Stack>
  );
}

export const Workspace: Story = {
  render: () => (
    <ToastProvider>
      <WorkspaceStory />
    </ToastProvider>
  ),
  parameters: { viewport: { defaultViewport: 'responsive' } },
};

/* ───────────────────────────── Platform: сцена ───────────────────────────── */

const PROBE_STYLE = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none';

interface Palette {
  surface: string;
  bg: string;
  text: string;
  accent: string;
  border: string;
  borderStrong: string;
  radius: string;
  font: string;
  padding: string;
}

function readPalette(host: HTMLElement): Palette {
  const probe = document.createElement('span');
  probe.style.cssText = PROBE_STYLE;
  host.appendChild(probe);
  const style = getComputedStyle(probe);
  const color = (role: string) => {
    probe.style.color = `var(${role})`;
    return style.color;
  };
  const palette: Palette = {
    surface: color('--tb-surface'),
    bg: color('--tb-bg-secondary'),
    text: color('--tb-text-primary'),
    accent: color('--tb-accent'),
    border: color('--tb-border'),
    borderStrong: color('--tb-border-strong'),
    radius: style.getPropertyValue('--tb-radius-control').trim(),
    font: style.getPropertyValue('--tb-font-text').trim(),
    padding: style.getPropertyValue('--tb-space-3').trim(),
  };
  probe.remove();
  return palette;
}

interface Stage {
  id: string;
  title: string;
  caption: string;
  badge: string;
  x: number;
  y: number;
}

const STAGES: Stage[] = [
  { id: 'request', title: 'Запрос', caption: 'Вопрос и репозиторий', badge: 'вход', x: 0, y: 132 },
  { id: 'router', title: 'Роутер', caption: 'Выбор стратегии', badge: 'policy', x: 208, y: 132 },
  { id: 'search', title: 'Поиск', caption: 'BM25 и вектор', badge: 'retrieval', x: 416, y: 36 },
  { id: 'graph', title: 'Граф кода', caption: 'Связи и история', badge: 'graph', x: 416, y: 228 },
  { id: 'answer', title: 'Ответ', caption: 'Шаги и цитаты', badge: 'LLM', x: 636, y: 132 },
  { id: 'check', title: 'Проверка', caption: 'Ссылки и тесты', badge: 'guard', x: 852, y: 132 },
];

const LINKS: [string, string][] = [
  ['request', 'router'],
  ['router', 'search'],
  ['router', 'graph'],
  ['search', 'answer'],
  ['graph', 'answer'],
  ['answer', 'check'],
  ['check', 'search'],
];

const platformStats = [
  { value: '1,2 млн', label: 'разборов в базе', hint: 'Java, Go, SQL и TypeScript' },
  { value: '94%', label: 'ответов с цитатой', hint: 'ссылка на файл и строку' },
  { value: '38 мс', label: 'медиана поиска', hint: 'BM25 и вектор в одном индексе' },
  { value: '6', label: 'языков и нотаций', hint: 'включая ER и sequence' },
];

const pipeline = [
  { label: 'Запрос', value: 'Вопрос, репозиторий и ветка' },
  { label: 'Поиск', value: 'Лексика и вектор по одному индексу' },
  { label: 'Контекст', value: 'Граф зависимостей и история правок' },
  { label: 'Проверка', value: 'Ссылки, тесты и цитаты до отправки' },
];

const interop = [
  {
    badge: '@xyflow/react',
    title: 'Граф контекста',
    text: 'Узлы и рёбра собираются из токенов темы: getComputedStyle отдаёт цвета, шрифт и радиус, а смена data-theme пересобирает сцену заново.',
  },
  {
    badge: 'react-bits',
    title: 'Фон сцены',
    text: 'SideRays рисует лучи на canvas и не понимает var(), поэтому роли --tb-bg, --tb-accent и --tb-text-primary разрешаются в hex.',
  },
  {
    badge: 'X6 · JointJS',
    title: 'Схемы и диаграммы',
    text: 'Тяжёлые схемы на X6 и JointJS показываются рядом с примитивами кита — без обёрток в components, прямо в слое patterns.',
  },
];

const nodeStyle = (palette: Palette): CSSProperties => ({
  width: 176,
  background: palette.surface,
  color: palette.text,
  border: `1px solid ${palette.borderStrong}`,
  borderRadius: palette.radius,
  fontFamily: palette.font,
  padding: palette.padding,
});

const controlsStyle = (palette: Palette): CSSProperties =>
  ({
    background: palette.surface,
    border: `1px solid ${palette.border}`,
    borderRadius: palette.radius,
    overflow: 'hidden',
    '--xy-controls-button-background-color': palette.surface,
    '--xy-controls-button-border-color': palette.border,
    '--xy-controls-button-color': palette.text,
  }) as CSSProperties;

function PlatformStory() {
  const { toast } = useToast();
  const [host, setHost] = useState<HTMLElement | null>(null);
  const tokens = useThemeTokens(host);
  const [palette, setPalette] = useState<Palette | null>(null);

  useEffect(() => {
    if (!host) return;
    setPalette(readPalette(host));
  }, [host, tokens]);

  const graph = useMemo(() => {
    if (!palette) return null;

    const nodes: Node[] = STAGES.map((stage) => ({
      id: stage.id,
      position: { x: stage.x, y: stage.y },
      data: {
        label: (
          <Stack gap="1">
            <Text as="span" weight="semibold">
              {stage.title}
            </Text>
            <Text as="span" size="xs" tone="secondary">
              {stage.caption}
            </Text>
            <Badge>{stage.badge}</Badge>
          </Stack>
        ),
      },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: nodeStyle(palette),
    }));

    const edges: Edge[] = LINKS.map(([source, target]) => ({
      id: `${source}-${target}`,
      source,
      target,
      style: { stroke: palette.borderStrong, strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: palette.borderStrong },
    }));

    return { nodes, edges };
  }, [palette]);

  return (
    <Stack gap="none" style={{ minHeight: '100vh' }}>
      <Header nav={homeNav} />

      <Card ref={setHost} density="l">
        <CardMedia position="back">
          {palette && tokens.accent && tokens.text ? (
            <SideRays
              rayColor1={tokens.accent}
              rayColor2={tokens.text}
              lightMode={!tokens.dark}
              origin="right"
              intensity={2.1}
              opacity={0.85}
            />
          ) : null}
        </CardMedia>
        <CardBody>
          <Page>
            <PageHeader
              breadcrumbs={
                <Breadcrumbs items={[{ label: 'Продукт', href: '#' }, { label: 'Платформа' }]} />
              }
              title="Платформа, где видно весь путь ответа"
              description="Граф контекста, поиск по коду и проверка ссылок — на одном экране. Кит отвечает за интерфейс, сторонние библиотеки — за сцену и графы."
              actions={
                <>
                  <Button
                    size="m"
                    iconRight="arrowRight"
                    onClick={() =>
                      toast({
                        title: 'Кабинет открыт',
                        description: 'Демо-пространство «Вектор» доступно в этой вкладке',
                        tone: 'success',
                      })
                    }
                  >
                    Открыть кабинет
                  </Button>
                  <Button variant="secondary" size="m" href="#/assistant">
                    Документация
                  </Button>
                </>
              }
            />
          </Page>
        </CardBody>
      </Card>

      <Page>
        <PageContent>
          <Stack gap="10">
            <Grid columns={4} gap="4" style={KPI_COLUMNS}>
              {platformStats.map((stat) => (
                <Card key={stat.label}>
                  <CardBody>
                    <Heading level={3} as="p">{stat.value}</Heading>
                    <Text as="p" weight="medium">
                      {stat.label}
                    </Text>
                    <Text as="p" size="s" tone="tertiary">
                      {stat.hint}
                    </Text>
                  </CardBody>
                </Card>
              ))}
            </Grid>

            <Section
              title="Конвейер ответа"
              description="Каждый шаг виден: от роутера до проверки ссылок. Граф собран на @xyflow/react и берёт цвета из темы."
            >
              <Stack gap="6">
                <Card>
                  <CardBody>
                    <div
                      className={graphStyles.graph}
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: 420,
                        overflow: 'hidden',
                      }}
                    >
                      {graph && palette ? (
                        <ReactFlow
                          key={`${palette.surface}-${palette.borderStrong}`}
                          nodes={graph.nodes}
                          edges={graph.edges}
                          fitView
                          nodesConnectable={false}
                          edgesFocusable={false}
                        >
                          <FlowBackground color={palette.border} bgColor={palette.bg} gap={20} />
                          <Controls style={controlsStyle(palette)} />
                          <MiniMap
                            pannable
                            zoomable
                            position="top-right"
                            ariaLabel="Мини-карта конвейера"
                            bgColor={palette.surface}
                            nodeColor={palette.border}
                            nodeStrokeColor={palette.borderStrong}
                            style={{
                              border: `1px solid ${palette.border}`,
                              borderRadius: palette.radius,
                              width: 140,
                              height: 96,
                            }}
                          />
                        </ReactFlow>
                      ) : (
                        <StateMessage
                          icon={<Icon name="branch" size={32} />}
                          title="Собираем сцену"
                          text="Читаем цвета темы и раскладываем узлы конвейера."
                        />
                      )}
                    </div>
                  </CardBody>
                </Card>

                <Grid columns={3} gap="4" style={CARD_COLUMNS}>
                  <Card>
                    <CardBody>
                      <CardTitle as="h3">Что происходит внутри</CardTitle>
                      <DescriptionList items={pipeline} />
                    </CardBody>
                  </Card>

                  <Callout tone="success" title="Ни одного литерального цвета">
                    Граф пересобирается при смене data-theme. Цвета узлов, рёбер и миникарты
                    читаются через getComputedStyle, литералы в атрибутах SVG не используются.
                  </Callout>

                  <Card>
                    <CardBody>
                      <CardTitle as="h3">Контракт сцены</CardTitle>
                      <Text as="p" size="s" tone="secondary">
                        Фон и скрим держат текст читаемым на любой теме. Canvas получает hex, а не
                        var(), поэтому роли разрешаются из темы на месте.
                      </Text>
                      <Button variant="secondary" size="s" iconRight="arrowRight" href="#">
                        Посмотреть исходник
                      </Button>
                    </CardBody>
                  </Card>
                </Grid>
              </Stack>
            </Section>

            <Section
              title="Сторонние библиотеки рядом с китом"
              description="Вендорные сцены живут в слое patterns и вызываются напрямую. Кит даёт токены, типографику и компоненты вокруг."
            >
              <Grid columns={3} gap="4" style={CARD_COLUMNS}>
                {interop.map((item) => (
                  <Card key={item.title}>
                    <CardBody>
                      <CardHeader>
                        <CardTitle as="h3">{item.title}</CardTitle>
                        <CardAction>
                          <Badge tone="accent">{item.badge}</Badge>
                        </CardAction>
                      </CardHeader>
                      <CardDescription>{item.text}</CardDescription>
                      <Button variant="outline" size="s" href="#" iconRight="arrowRight">
                        Открыть пример
                      </Button>
                    </CardBody>
                  </Card>
                ))}
              </Grid>
            </Section>

            <Card tone="inverse" density="l">
              <CardBody>
                <Stack gap="4">
                  <Heading level={2}>Соберите свой экран из тех же примитивов</Heading>
                  <CardDescription>
                    Заголовок, крошки, карточки, таблица и граф — обычные компоненты кита. Страница
                    нужна только для сценария и данных.
                  </CardDescription>
                  <Stack direction="row" gap="3" wrap>
                    <Button
                      variant="white"
                      size="m"
                      onClick={() =>
                        toast({
                          title: 'Заявка отправлена',
                          description: 'Мы ответим в течение рабочего дня',
                          tone: 'neutral',
                        })
                      }
                    >
                      Запросить доступ
                    </Button>
                    <Button variant="secondary" size="m" href="#/assistant">
                      Открыть ассистента
                    </Button>
                  </Stack>
                </Stack>
              </CardBody>
            </Card>
          </Stack>
        </PageContent>
      </Page>

      <Footer />
    </Stack>
  );
}

export const Platform: Story = {
  render: () => (
    <ToastProvider>
      <PlatformStory />
    </ToastProvider>
  ),
  parameters: { viewport: { defaultViewport: 'responsive' } },
};
