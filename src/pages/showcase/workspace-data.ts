export type RequestLanguage = 'Java' | 'Go' | 'SQL' | 'TypeScript';
export type RequestPriority = 'high' | 'medium' | 'low';
export type RequestStatus = 'new' | 'progress' | 'review' | 'done';
export type WorkspaceTab = 'all' | 'priority' | 'done';

export interface WorkspaceRequest {
  id: string;
  title: string;
  description: string;
  author: string;
  team: string;
  owner: string;
  language: RequestLanguage;
  priority: RequestPriority;
  status: RequestStatus;
  updatedMinutes: number;
  comments: number;
  tags: string[];
}

export const LANGUAGE_LABEL: Record<RequestLanguage, string> = {
  Java: 'Java',
  Go: 'Go',
  SQL: 'SQL',
  TypeScript: 'TypeScript',
};

export const PRIORITY_LABEL: Record<RequestPriority, string> = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

export const STATUS_LABEL: Record<RequestStatus, string> = {
  new: 'Новый',
  progress: 'В работе',
  review: 'На проверке',
  done: 'Готово',
};

export const seedRequests: WorkspaceRequest[] = [
  {
    id: 'JR-1042',
    title: 'Утечка горутин в воркере заказов',
    description: 'Под нагрузкой воркер накапливает горутины и не отдаёт память после ретраев.',
    author: 'Анна Соколова',
    team: 'Java-платформа',
    owner: 'Илья Морозов',
    language: 'Go',
    priority: 'high',
    status: 'progress',
    updatedMinutes: 14,
    comments: 8,
    tags: ['горутины', 'память'],
  },
  {
    id: 'JR-1041',
    title: 'N+1 запрос в сервисе каталога',
    description: 'Список товаров грузится 40 запросами к базе вместо одного join.',
    author: 'Марина Ким',
    team: 'Каталог',
    owner: 'Анна Соколова',
    language: 'Java',
    priority: 'high',
    status: 'review',
    updatedMinutes: 38,
    comments: 5,
    tags: ['JPA', 'оптимизация'],
  },
  {
    id: 'JR-1039',
    title: 'Пул соединений исчерпан под нагрузкой',
    description: 'При 300 RPS пул HikariCP уходит в ожидание и запросы падают по таймауту.',
    author: 'Илья Морозов',
    team: 'Платежи',
    owner: 'Пётр Волков',
    language: 'Java',
    priority: 'high',
    status: 'new',
    updatedMinutes: 55,
    comments: 2,
    tags: ['hikari', 'нагрузка'],
  },
  {
    id: 'JR-1036',
    title: 'Долгий cold start у функции отчётов',
    description: 'Первый вызов Lambda занимает 4.2 с из-за инициализации клиента S3.',
    author: 'Дарья Лебедева',
    team: 'Отчётность',
    owner: 'Илья Морозов',
    language: 'Go',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 79,
    comments: 4,
    tags: ['lambda', 'cold start'],
  },
  {
    id: 'JR-1034',
    title: 'Гонка при записи в кэш сессий',
    description: 'Параллельные запросы перетирают сессию и разлогинивают пользователя.',
    author: 'Анна Соколова',
    team: 'Авторизация',
    owner: 'Марина Ким',
    language: 'Go',
    priority: 'high',
    status: 'review',
    updatedMinutes: 104,
    comments: 11,
    tags: ['гонка', 'redis'],
  },
  {
    id: 'JR-1031',
    title: 'Ошибка сериализации BigDecimal в API',
    description: 'Цены с четырьмя знаками приходят строкой, клиент падает на парсинге.',
    author: 'Пётр Волков',
    team: 'Платежи',
    owner: 'Анна Соколова',
    language: 'Java',
    priority: 'medium',
    status: 'done',
    updatedMinutes: 128,
    comments: 3,
    tags: ['json', 'api'],
  },
  {
    id: 'JR-1029',
    title: 'Индексы не используются в отчёте по складу',
    description: 'План запроса идёт в seq scan на 2.4 млн строк, отчёт открывается минуту.',
    author: 'Марина Ким',
    team: 'Склад',
    owner: 'Пётр Волков',
    language: 'SQL',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 163,
    comments: 6,
    tags: ['индексы', 'postgres'],
  },
  {
    id: 'JR-1027',
    title: 'Дубли задач при повторной доставке',
    description: 'Консьюмер не проверяет message id и создаёт вторую задачу.',
    author: 'Дарья Лебедева',
    team: 'Оркестратор',
    owner: 'Марина Ким',
    language: 'Go',
    priority: 'medium',
    status: 'new',
    updatedMinutes: 195,
    comments: 1,
    tags: ['kafka', 'идемпотентность'],
  },
  {
    id: 'JR-1024',
    title: 'Пагинация теряет последнюю страницу',
    description: 'При нечётном количестве элементов последняя страница отдаёт пустой список.',
    author: 'Илья Морозов',
    team: 'Лента',
    owner: 'Анна Соколова',
    language: 'TypeScript',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 241,
    comments: 4,
    tags: ['пагинация', 'ux'],
  },
  {
    id: 'JR-1021',
    title: 'Неверный часовой пояс в напоминаниях',
    description: 'Расписание хранится в UTC, но клиент показывает сдвиг на два часа.',
    author: 'Марина Ким',
    team: 'Уведомления',
    owner: 'Пётр Волков',
    language: 'Java',
    priority: 'low',
    status: 'new',
    updatedMinutes: 288,
    comments: 2,
    tags: ['timezone'],
  },
  {
    id: 'JR-1018',
    title: 'Не закрывается транзакция при исключении',
    description: 'В ветке ошибки соединение возвращается в пул с открытой транзакцией.',
    author: 'Анна Соколова',
    team: 'Платежи',
    owner: 'Илья Морозов',
    language: 'Java',
    priority: 'high',
    status: 'review',
    updatedMinutes: 332,
    comments: 9,
    tags: ['транзакции', 'jdbc'],
  },
  {
    id: 'JR-1015',
    title: 'Медленный запрос в ленте активности',
    description: 'Сортировка по created_at без индекса добавляет 800 мс к ответу.',
    author: 'Пётр Волков',
    team: 'Лента',
    owner: 'Марина Ким',
    language: 'SQL',
    priority: 'low',
    status: 'done',
    updatedMinutes: 377,
    comments: 3,
    tags: ['индексы'],
  },
  {
    id: 'JR-1012',
    title: 'Retry не срабатывает на ответ 429',
    description: 'HTTP-клиент повторяет только 5xx, на 429 запрос сразу уходит в ошибку.',
    author: 'Дарья Лебедева',
    team: 'Интеграции',
    owner: 'Анна Соколова',
    language: 'TypeScript',
    priority: 'medium',
    status: 'progress',
    updatedMinutes: 421,
    comments: 5,
    tags: ['retry', 'http'],
  },
  {
    id: 'JR-1009',
    title: 'Избыточные аллокации в парсере CSV',
    description: 'Парсер создаёт строку на каждую ячейку, на файле 1 ГБ это 12 ГБ мусора.',
    author: 'Илья Морозов',
    team: 'Импорт',
    owner: 'Пётр Волков',
    language: 'Go',
    priority: 'low',
    status: 'new',
    updatedMinutes: 468,
    comments: 1,
    tags: ['аллокации', 'csv'],
  },
  {
    id: 'JR-1006',
    title: 'Ошибка миграции на пустой таблице',
    description: 'Скрипт падает, если в таблице ещё нет строк: не срабатывает guard.',
    author: 'Марина Ким',
    team: 'Миграции',
    owner: 'Илья Морозов',
    language: 'Java',
    priority: 'medium',
    status: 'done',
    updatedMinutes: 512,
    comments: 2,
    tags: ['миграции', 'flyway'],
  },
  {
    id: 'JR-1003',
    title: 'Неверный тип в событии оплаты',
    description: 'Сумма приходит как float, и 0.1 + 0.2 даёт расхождение в копейку.',
    author: 'Анна Соколова',
    team: 'Платежи',
    owner: 'Анна Соколова',
    language: 'Go',
    priority: 'high',
    status: 'done',
    updatedMinutes: 604,
    comments: 7,
    tags: ['деньги', 'сериализация'],
  },
];

export type VolumePoint = {
  day: string;
  incoming: number;
  closed: number;
};

export const volumeByDay: VolumePoint[] = [
  { day: 'Пн', incoming: 18, closed: 15 },
  { day: 'Вт', incoming: 24, closed: 21 },
  { day: 'Ср', incoming: 21, closed: 20 },
  { day: 'Чт', incoming: 27, closed: 22 },
  { day: 'Пт', incoming: 19, closed: 23 },
  { day: 'Сб', incoming: 8, closed: 10 },
  { day: 'Вс', incoming: 6, closed: 7 },
];

export type LanguageLoadPoint = {
  language: string;
  hours: number;
};

export const languageLoad: LanguageLoadPoint[] = [
  { language: 'Java', hours: 28 },
  { language: 'Go', hours: 22 },
  { language: 'SQL', hours: 11 },
  { language: 'TypeScript', hours: 7 },
];

export function formatUpdated(minutes: number): string {
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  return `${Math.floor(hours / 24)} дн назад`;
}
