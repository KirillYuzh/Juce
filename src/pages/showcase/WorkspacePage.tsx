import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Header } from '../../components/blocks/Header';
import { homeNav } from '../../data/home';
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
} from '../../components/ui/Sidebar';
import { Breadcrumbs, Page, PageContent, PageHeader } from '../../components/ui/Page';
import { Button, IconButton } from '../../components/ui/Button';
import { Avatar, Badge, Divider, Progress, Skeleton, Spinner } from '../../components/ui/Display';
import { Icon } from '../../components/ui/Icon';
import { Callout, Heading, Text } from '../../components/ui/Typography';
import {
  Card,
  CardAction,
  CardBody,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { Checkbox, ChipSelect, Input, Select, Switch, Textarea } from '../../components/ui/Fields';
import { Table, type TableColumn, type TableSort } from '../../components/ui/Table';
import { Pagination } from '../../components/ui/Pagination';
import { AreaChart, BarChart } from '../../components/ui/charts';
import { StateMessage } from '../../components/ui/StateMessage';
import { Timeline, type TimelineItem } from '../../components/ui/Timeline';
import { DescriptionList } from '../../components/ui/DescriptionList';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/Dialog';
import { AlertDialog } from '../../components/ui/AlertDialog';
import { ToastProvider, useToast } from '../../components/ui/Toast';
import { Tabs } from '../../components/ui/Navigation';
import styles from './WorkspacePage.module.css';
import {
  formatUpdated,
  LANGUAGE_LABEL,
  languageLoad,
  PRIORITY_LABEL,
  seedRequests,
  STATUS_LABEL,
  volumeByDay,
  type RequestLanguage,
  type RequestPriority,
  type RequestStatus,
  type WorkspaceRequest,
  type WorkspaceTab,
} from './workspace-data';

const PAGE_SIZE = 5;

const TAB_ITEMS = [
  { id: 'all', label: 'Все' },
  { id: 'priority', label: 'Срочные' },
  { id: 'done', label: 'Завершённые' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'Все статусы' },
  { value: 'new', label: 'Новые' },
  { value: 'progress', label: 'В работе' },
  { value: 'review', label: 'На проверке' },
  { value: 'done', label: 'Готово' },
];

const LANGUAGE_OPTIONS = [
  { value: 'all', label: 'Все языки' },
  { value: 'Java', label: 'Java' },
  { value: 'Go', label: 'Go' },
  { value: 'SQL', label: 'SQL' },
  { value: 'TypeScript', label: 'TypeScript' },
];

const FORM_LANGUAGE_OPTIONS = [
  { value: 'Java', label: 'Java' },
  { value: 'Go', label: 'Go' },
  { value: 'SQL', label: 'SQL' },
  { value: 'TypeScript', label: 'TypeScript' },
];

const FORM_PRIORITY_OPTIONS = [
  { value: 'high', label: 'Высокий' },
  { value: 'medium', label: 'Средний' },
  { value: 'low', label: 'Низкий' },
];

const FORM_STATUS_OPTIONS = [
  { value: 'new', label: 'Новый' },
  { value: 'progress', label: 'В работе' },
  { value: 'review', label: 'На проверке' },
  { value: 'done', label: 'Готово' },
];

const TAG_OPTIONS = [
  { value: 'баг', label: 'Баг' },
  { value: 'производительность', label: 'Производительность' },
  { value: 'архитектура', label: 'Архитектура' },
  { value: 'тесты', label: 'Тесты' },
  { value: 'документация', label: 'Документация' },
];

const PRIORITY_TONE = {
  high: 'error',
  medium: 'warning',
  low: 'neutral',
} as const;

const STATUS_TONE = {
  new: 'neutral',
  progress: 'warning',
  review: 'accent',
  done: 'success',
} as const;

interface DraftState {
  id: string | null;
  title: string;
  description: string;
  author: string;
  team: string;
  language: RequestLanguage;
  priority: RequestPriority;
  status: RequestStatus;
  tags: string[];
  startNow: boolean;
  notify: boolean;
}

const emptyDraft = (): DraftState => ({
  id: null,
  title: '',
  description: '',
  author: 'Анна Соколова',
  team: 'Вектор',
  language: 'Java',
  priority: 'medium',
  status: 'new',
  tags: [],
  startNow: false,
  notify: true,
});

const isRequestStatus = (value: string): value is RequestStatus =>
  value === 'new' || value === 'progress' || value === 'review' || value === 'done';

const isRequestLanguage = (value: string): value is RequestLanguage =>
  value === 'Java' || value === 'Go' || value === 'SQL' || value === 'TypeScript';

const isRequestPriority = (value: string): value is RequestPriority =>
  value === 'high' || value === 'medium' || value === 'low';

function sortRequests(rows: WorkspaceRequest[], sort: TableSort | null): WorkspaceRequest[] {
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

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} мин`;
  return rest === 0 ? `${hours} ч` : `${hours} ч ${rest} мин`;
}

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

function Workspace() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<WorkspaceRequest[]>(seedRequests);
  const [tab, setTab] = useState<WorkspaceTab>('all');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<RequestStatus | 'all'>('all');
  const [language, setLanguage] = useState<RequestLanguage | 'all'>('all');
  const [sort, setSort] = useState<TableSort | null>({
    columnId: 'updatedMinutes',
    direction: 'asc',
  });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<DraftState>(emptyDraft);
  const [titleError, setTitleError] = useState(false);
  const [deleting, setDeleting] = useState<WorkspaceRequest | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );

  const openEditor = (row?: WorkspaceRequest) => {
    if (row) {
      setDraft({
        id: row.id,
        title: row.title,
        description: row.description,
        author: row.author,
        team: row.team,
        language: row.language,
        priority: row.priority,
        status: row.status,
        tags: row.tags,
        startNow: row.status === 'progress',
        notify: true,
      });
    } else {
      setDraft(emptyDraft());
    }
    setTitleError(false);
    setEditorOpen(true);
  };

  const nextRequestId = () => {
    const max = requests.reduce((value, row) => {
      const numeric = Number(row.id.split('-')[1]);
      return Number.isFinite(numeric) ? Math.max(value, numeric) : value;
    }, 1000);
    return `JR-${max + 1}`;
  };

  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setTitleError(true);
      return;
    }
    const nextStatus: RequestStatus =
      draft.startNow && draft.status === 'new' ? 'progress' : draft.status;
    if (draft.id) {
      setRequests((current) =>
        current.map((row) =>
          row.id === draft.id
            ? {
                ...row,
                title,
                description: draft.description.trim(),
                author: draft.author.trim() || row.author,
                team: draft.team,
                language: draft.language,
                priority: draft.priority,
                status: nextStatus,
                tags: draft.tags,
              }
            : row
        )
      );
      setEditorOpen(false);
      toast({
        title: 'Запрос обновлён',
        description: `${draft.id} · ${title}`,
        tone: 'success',
      });
      return;
    }
    const id = nextRequestId();
    setRequests((current) => [
      {
        id,
        title,
        description: draft.description.trim(),
        author: draft.author.trim() || 'Вы',
        team: draft.team,
        owner: 'Вы',
        language: draft.language,
        priority: draft.priority,
        status: nextStatus,
        updatedMinutes: 0,
        comments: 0,
        tags: draft.tags,
      },
      ...current,
    ]);
    setEditorOpen(false);
    setPage(1);
    toast({
      title: 'Запрос создан',
      description: draft.notify ? `${id} · автор получит уведомление` : `${id} · без уведомления`,
      tone: 'success',
    });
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
    toast({ title: 'Запрос удалён', description: `${id} убран из очереди`, tone: 'error' });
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
    }, 900);
  };

  const assignSelected = () => {
    if (selected.size === 0) return;
    const count = selected.size;
    setRequests((current) =>
      current.map((row) =>
        selected.has(row.id)
          ? { ...row, owner: 'Вы', status: row.status === 'new' ? 'progress' : row.status }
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
    if (id === 'all' || id === 'priority' || id === 'done') {
      setTab(id);
      setPage(1);
    }
  };

  const changeStatus = (value: string) => {
    setStatus(isRequestStatus(value) ? value : 'all');
    setPage(1);
  };

  const changeLanguage = (value: string) => {
    setLanguage(isRequestLanguage(value) ? value : 'all');
    setPage(1);
  };

  const columns: TableColumn<WorkspaceRequest>[] = [
    {
      kind: 'value',
      id: 'id',
      header: 'Номер',
      width: '104px',
      value: (row) => row.id,
      cell: (row) => (
        <Text as="span" size="s" tone="tertiary">
          {row.id}
        </Text>
      ),
    },
    {
      kind: 'value',
      id: 'title',
      header: 'Запрос',
      value: (row) => row.title,
      cell: (row) => (
        <div className={styles.rowTitle}>
          <Text as="span" weight="medium">
            {row.title}
          </Text>
          <Text as="span" size="xs" tone="tertiary">
            {row.author} · {row.team} · {row.comments} комментариев
          </Text>
        </div>
      ),
    },
    {
      kind: 'value',
      id: 'language',
      header: 'Язык',
      width: '104px',
      value: (row) => row.language,
      cell: (row) => (
        <Text as="span" size="s">
          {LANGUAGE_LABEL[row.language]}
        </Text>
      ),
    },
    {
      kind: 'node',
      id: 'priority',
      header: 'Приоритет',
      width: '116px',
      cell: (row) => (
        <Badge tone={PRIORITY_TONE[row.priority]}>{PRIORITY_LABEL[row.priority]}</Badge>
      ),
    },
    {
      kind: 'node',
      id: 'status',
      header: 'Статус',
      width: '132px',
      cell: (row) => <Badge tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</Badge>,
    },
    {
      kind: 'value',
      id: 'updatedMinutes',
      header: 'Обновлено',
      align: 'end',
      width: '116px',
      value: (row) => row.updatedMinutes,
      cell: (row) => (
        <Text as="span" size="s" tone="secondary">
          {formatUpdated(row.updatedMinutes)}
        </Text>
      ),
    },
    {
      kind: 'node',
      id: 'actions',
      header: '',
      align: 'end',
      width: '88px',
      cell: (row) => (
        <div className={styles.rowActions}>
          <IconButton
            icon="doc"
            label={`Открыть ${row.id}`}
            size="xs"
            variant="plain"
            onClick={() => openEditor(row)}
          />
          <IconButton
            icon="trash"
            label={`Удалить ${row.id}`}
            size="xs"
            variant="plain"
            onClick={() => setDeleting(row)}
          />
        </div>
      ),
    },
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = requests.filter((row) => {
    if (tab === 'priority' && row.priority !== 'high') return false;
    if (tab === 'done' && row.status !== 'done') return false;
    if (status !== 'all' && row.status !== status) return false;
    if (language !== 'all' && row.language !== language) return false;
    if (normalizedQuery) {
      const haystack = `${row.id} ${row.title} ${row.author} ${row.team}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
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
  const doneShare = Math.round((doneCount / Math.max(requests.length, 1)) * 100);
  const waitingTotal = requests
    .filter((row) => row.status !== 'done')
    .reduce((sum, row) => sum + row.updatedMinutes, 0);
  const averageWait = Math.round(waitingTotal / Math.max(openCount, 1));

  return (
    <div className={styles.page}>
      <Header nav={homeNav} />

      <div className={styles.shell}>
        <SidebarProvider>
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
            <div className={styles.appbar}>
              <div className={styles.appbarStart}>
                <SidebarTrigger />
                <Text as="span" size="s" weight="medium">
                  Кабинет аналитика
                </Text>
                <Badge tone="accent">Beta</Badge>
              </div>
              <div className={styles.appbarEnd}>
                <IconButton icon="search" label="Поиск по кабинету" size="s" variant="ghost" />
                <IconButton
                  icon="refresh"
                  label="Синхронизировать очередь"
                  size="s"
                  variant="ghost"
                  onClick={refresh}
                />
                <Avatar initials="АС" size="s" />
              </div>
            </div>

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
                <div className={styles.dashboard}>
                  <div className={styles.kpis}>
                    <Card className={styles.kpi}>
                      <CardBody>
                        <Text as="p" size="s" tone="secondary">
                          В очереди
                        </Text>
                        <div className={styles.kpiRow}>
                          <Heading level={3}>{openCount}</Heading>
                          <Badge tone="warning">{urgentCount} срочных</Badge>
                        </div>
                        <Text as="p" size="s" tone="tertiary">
                          Открытые запросы за последние семь дней
                        </Text>
                      </CardBody>
                    </Card>

                    <Card className={styles.kpi}>
                      <CardBody>
                        <Text as="p" size="s" tone="secondary">
                          Среднее ожидание
                        </Text>
                        <div className={styles.kpiRow}>
                          <Heading level={3}>{formatDuration(averageWait)}</Heading>
                          <Badge tone={averageWait <= 120 ? 'success' : 'error'}>SLA 2 ч</Badge>
                        </div>
                        <Text as="p" size="s" tone="tertiary">
                          От поступления до первого ответа
                        </Text>
                      </CardBody>
                    </Card>

                    <Card className={styles.kpi}>
                      <CardBody>
                        <Text as="p" size="s" tone="secondary">
                          Закрыто
                        </Text>
                        <div className={styles.kpiRow}>
                          <Heading level={3}>{doneCount}</Heading>
                          <Badge tone="success">{doneShare}%</Badge>
                        </div>
                        <Progress value={doneShare} label="Доля закрытых запросов" tone="brand" />
                        <Text as="p" size="s" tone="tertiary">
                          Доля закрытых от всех запросов
                        </Text>
                      </CardBody>
                    </Card>

                    <Card className={styles.kpi}>
                      <CardBody>
                        <Text as="p" size="s" tone="secondary">
                          Оценка качества
                        </Text>
                        <div className={styles.kpiRow}>
                          <Heading level={3}>4,8</Heading>
                          <Badge tone="success">+0,2</Badge>
                        </div>
                        <Text as="p" size="s" tone="tertiary">
                          По 128 оценкам авторов за месяц
                        </Text>
                      </CardBody>
                    </Card>
                  </div>

                  <Card className={styles.tableCard}>
                    <CardBody>
                      <CardHeader>
                        <div>
                          <CardTitle as="h2">Запросы команды</CardTitle>
                          <CardDescription>
                            {sorted.length} из {requests.length} запросов после фильтров
                          </CardDescription>
                        </div>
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

                        <div className={styles.toolbar}>
                          <Input
                            placeholder="Поиск по теме, номеру или автору"
                            value={query}
                            onChange={(event) => {
                              setQuery(event.target.value);
                              setPage(1);
                            }}
                            fieldClassName={styles.searchField}
                          />
                          <Select
                            options={STATUS_OPTIONS}
                            value={status}
                            onChange={changeStatus}
                            aria-label="Фильтр по статусу"
                            fieldClassName={styles.filterField}
                          />
                          <Select
                            options={LANGUAGE_OPTIONS}
                            value={language}
                            onChange={changeLanguage}
                            aria-label="Фильтр по языку"
                            fieldClassName={styles.filterField}
                          />
                          <Button
                            variant="outline"
                            iconLeft="refresh"
                            loading={loading}
                            onClick={refresh}
                          >
                            Обновить
                          </Button>
                        </div>

                        {selected.size > 0 && (
                          <div className={styles.bulk}>
                            <Text as="span" size="s" weight="medium">
                              Выбрано: {selected.size}
                            </Text>
                            <div className={styles.bulkActions}>
                              <Button size="s" onClick={assignSelected}>
                                Назначить себе
                              </Button>
                              <Button
                                size="s"
                                variant="ghost"
                                onClick={() => setSelected(new Set())}
                              >
                                Снять выбор
                              </Button>
                            </div>
                          </div>
                        )}

                        {loading ? (
                          <div className={styles.loading} aria-busy="true" aria-live="polite">
                            <div className={styles.loadingHead}>
                              <Spinner size={20} />
                              <Text as="span" size="s" tone="secondary">
                                Загружаем очередь…
                              </Text>
                            </div>
                            {Array.from({ length: 5 }, (_, index) => (
                              <Skeleton key={index} height={44} radius="s" />
                            ))}
                          </div>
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
                            density="m"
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

                    <CardFooter className={styles.cardFooter}>
                      <Text as="span" size="s" tone="secondary">
                        Показано {visibleRows.length} из {sorted.length}
                      </Text>
                      <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} />
                    </CardFooter>
                  </Card>

                  <div className={styles.analytics}>
                    <Card>
                      <CardBody>
                        <CardHeader>
                          <div>
                            <CardTitle as="h3">Нагрузка за неделю</CardTitle>
                            <CardDescription>Поступило и закрыто, запросов в день</CardDescription>
                          </div>
                        </CardHeader>
                        <AreaChart
                          data={volumeByDay}
                          xKey="day"
                          series={[
                            { key: 'incoming', label: 'Поступило' },
                            { key: 'closed', label: 'Закрыто' },
                          ]}
                          height={180}
                          legend
                        />
                      </CardBody>
                    </Card>

                    <Card>
                      <CardBody>
                        <CardHeader>
                          <div>
                            <CardTitle as="h3">Языки под нагрузкой</CardTitle>
                            <CardDescription>Часы в очереди за неделю</CardDescription>
                          </div>
                        </CardHeader>
                        <BarChart
                          data={languageLoad}
                          xKey="language"
                          series={[{ key: 'hours', label: 'Часы' }]}
                          layout="horizontal"
                          height={190}
                          labels
                          valueFormat={(value) => `${value} ч`}
                          aria-label="Часы в очереди по языкам"
                        />
                      </CardBody>
                    </Card>

                    <Card>
                      <CardBody>
                        <CardTitle as="h3">Последние события</CardTitle>
                        <Timeline items={activity} />
                      </CardBody>
                    </Card>
                  </div>

                  <div className={styles.bottom}>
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

                    <Card>
                      <CardBody>
                        <CardTitle as="h3">Как ускорить разбор</CardTitle>
                        <DescriptionList
                          items={[
                            {
                              label: 'Шаг 1',
                              value: 'Приложите минимальный воспроизводящий пример',
                            },
                            { label: 'Шаг 2', value: 'Укажите версию JDK или Go и конфигурацию' },
                            { label: 'Шаг 3', value: 'Добавьте логи из места падения' },
                          ]}
                        />
                        <Button
                          variant="secondary"
                          size="s"
                          href="#/assistant"
                          iconRight="arrowRight"
                        >
                          Открыть ассистента
                        </Button>
                      </CardBody>
                    </Card>
                  </div>
                </div>
              </PageContent>
            </Page>
          </SidebarInset>
        </SidebarProvider>
      </div>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent size="m">
          <DialogHeader>
            <DialogTitle>{draft.id ? `Запрос ${draft.id}` : 'Новый запрос'}</DialogTitle>
            <DialogDescription>
              Опишите задачу так, чтобы разбор начался без уточняющих вопросов.
            </DialogDescription>
          </DialogHeader>
          <form className={styles.form} onSubmit={saveDraft}>
            <Input
              label="Тема"
              placeholder="Например, утечка горутин в воркере"
              value={draft.title}
              error={titleError ? 'Без темы запрос не создать' : undefined}
              onChange={(event) => {
                setDraft((current) => ({ ...current, title: event.target.value }));
                if (titleError) setTitleError(false);
              }}
              required
            />
            <Input
              label="Автор"
              value={draft.author}
              onChange={(event) =>
                setDraft((current) => ({ ...current, author: event.target.value }))
              }
            />
            <div className={styles.formRow}>
              <Select
                label="Язык"
                options={FORM_LANGUAGE_OPTIONS}
                value={draft.language}
                onChange={(value) =>
                  setDraft((current) => ({
                    ...current,
                    language: isRequestLanguage(value) ? value : current.language,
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
                    priority: isRequestPriority(value) ? value : current.priority,
                  }))
                }
              />
            </div>
            <Select
              label="Статус"
              options={FORM_STATUS_OPTIONS}
              value={draft.status}
              onChange={(value) =>
                setDraft((current) => ({
                  ...current,
                  status: isRequestStatus(value) ? value : current.status,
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
            <div className={styles.formChoices}>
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
            </div>
            <DialogFooter>
              <Button variant="secondary" size="m" onClick={() => setEditorOpen(false)}>
                Отмена
              </Button>
              <Button type="submit" size="m">
                {draft.id ? 'Сохранить' : 'Создать запрос'}
              </Button>
            </DialogFooter>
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
    </div>
  );
}

export function WorkspacePage() {
  return (
    <ToastProvider>
      <Workspace />
    </ToastProvider>
  );
}
