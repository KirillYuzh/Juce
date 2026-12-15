import { createContext, useContext, useMemo, type JSX, type ReactNode } from 'react';

export interface Labels {
  loading: string;
  progress: string;
  close: string;
  closeNotification: string;
  copied: string;

  pagination: string;
  paginationPrevious: string;
  paginationNext: string;
  paginationPage: (page: number) => string;

  breadcrumbs: string;
  sections: string;
  theme: string;
  color: string;
  colorHex: string;
  colorInvalid: string;
  showAll: string;
  collapse: string;
  selectPlaceholder: string;
  addToFavorites: string;
  rating: (rating: number) => string;

  selectAll: string;
  selectRow: string;
  filterPlaceholder: string;
  filterLabel: (column: string) => string;
  noData: string;
  chartDiagram: (labels: string) => string;
  chartGraph: (labels: string) => string;

  cookieUsage: string;
  cookieAccept: string;

  questionnaireProgress: string;
  questionnaireStep: (current: number, total: number) => string;
  answerRequired: string;
  back: string;
  skip: string;
  next: string;
  submit: string;

  uploadPrompt: string;
  anyFiles: string;
  removeFile: (name: string) => string;
  uploadTooLarge: (size: string, names: string) => string;
  uploadWrongType: (names: string) => string;

  copyCode: string;
  code: string;
  codeWithLanguage: (language: string) => string;

  confirm: string;
  cancel: string;

  carousel: string;
  carouselRole: string;
  slideRole: string;
  slideOf: (position: number, total: number) => string;
  slide: (number: number) => string;
  previousSlide: string;
  nextSlide: string;

  openPhoto: (alt: string) => string;
  previousPhoto: string;
  nextPhoto: string;

  toggleSidebar: string;
  sidebar: string;
  collapseSidebar: string;
  expandSidebar: string;

  previousMonth: string;
  nextMonth: string;
  monthsNominative: string[];
  monthsGenitive: string[];
  weekdaysShort: string[];
  weekdaysFull: string[];
  rangeToday: string;
  rangeLastWeek: string;
  rangeThisMonth: string;
  dateFrom: string;
  dateTo: string;
  dateRange: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  quickPeriod: string;
  selectDate: string;
  selectPeriod: string;
  dateSelection: string;
  periodSelection: string;

  mainNav: string;
  mobileNav: string;
  subnav: (title: string) => string;
  logo: string;
  logoHome: string;
  login: string;
  footerTagline: (brand: string) => string;
  footerReply: string;
  footerHours: string;
  productStatus: (status: 'ga' | 'beta' | 'preview') => string;
  search: string;
  openMenu: string;
  closeMenu: string;

  anonymousUser: string;
  userMessage: string;
  assistantMessage: string;
  pendingAnswer: string;
  chatError: string;

  chatSearchPlaceholder: string;
  newChat: string;
  chatEmpty: string;
  chats: string;
  chatSearch: string;
  searchResults: (count: number) => string;
  nothingFound: string;
  chatActions: (title: string) => string;
  copyChat: string;
  downloadChat: string;
  deleteChat: string;
  deleteChatTitle: (title: string) => string;
  deleteChatDescription: string;
  keepChat: string;

  promptPlaceholder: string;
  promptHint: string;
  promptLabel: string;
  removeAttachment: (name: string) => string;
  attachFiles: string;
  stopResponse: string;
  sendMessage: string;
  fileTooLarge: (name: string, size: string) => string;
  fileWrongType: (name: string) => string;

  retryResponse: string;
  copyResponse: string;
  helpfulResponse: string;
  unhelpfulResponse: string;

  sourcesUsed: (count: number) => string;
  opensInNewTab: string;
  copyStack: string;
  stackError: (error: string) => string;

  messages: string;
  scrollToLatest: string;
  scrollToStart: string;

  hideChatList: string;
  showChatList: string;

  reasoningStreaming: string;
  reasoning: string;
  reasoningDuration: (seconds: number) => string;
  stackUnknownError: string;
}

function sourcesWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'источник';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'источника';
  return 'источников';
}

export const defaultLabels: Labels = {
  loading: 'Загрузка',
  progress: 'Прогресс',
  close: 'Закрыть',
  closeNotification: 'Закрыть уведомление',
  copied: 'Скопировано',

  pagination: 'Пагинация',
  paginationPrevious: 'Предыдущая страница',
  paginationNext: 'Следующая страница',
  paginationPage: (page) => `Страница ${page}`,

  breadcrumbs: 'Хлебные крошки',
  sections: 'Разделы',
  theme: 'Тема',
  color: 'Цвет',
  colorHex: 'HEX-код цвета',
  colorInvalid: 'HEX-код должен быть в формате #RGB, #RGBA, #RRGGBB или #RRGGBBAA',
  showAll: 'Показать все',
  collapse: 'Свернуть',
  selectPlaceholder: 'Выберите',
  addToFavorites: 'В избранное',
  rating: (rating) => `Rating ${rating}`,

  selectAll: 'Выбрать все',
  selectRow: 'Выбрать строку',
  filterPlaceholder: 'Фильтр',
  filterLabel: (column) => `Фильтр: ${column}`,
  noData: 'Нет данных',
  chartDiagram: (labels) => `Диаграмма: ${labels}`,
  chartGraph: (labels) => `График: ${labels}`,

  cookieUsage: 'Использование куки',
  cookieAccept: 'Хорошо',

  questionnaireProgress: 'Пройдено вопросов',
  questionnaireStep: (current, total) => `Вопрос ${current} из ${total}`,
  answerRequired: 'Выберите ответ, чтобы продолжить',
  back: 'Назад',
  skip: 'Пропустить',
  next: 'Далее',
  submit: 'Отправить',

  uploadPrompt: 'Нажмите для загрузки или перетащите',
  anyFiles: 'Любые файлы',
  removeFile: (name) => `Удалить ${name}`,
  uploadTooLarge: (size, names) => `Превышен размер, максимум ${size}: ${names}`,
  uploadWrongType: (names) => `Не подходит формат: ${names}`,

  copyCode: 'Скопировать код',
  code: 'Код',
  codeWithLanguage: (language) => `Код: ${language}`,

  confirm: 'Подтвердить',
  cancel: 'Отмена',

  carousel: 'Карусель',
  carouselRole: 'карусель',
  slideRole: 'слайд',
  slideOf: (position, total) => `${position} из ${total}`,
  slide: (number) => `Слайд ${number}`,
  previousSlide: 'Предыдущий слайд',
  nextSlide: 'Следующий слайд',

  openPhoto: (alt) => `Открыть фото: ${alt}`,
  previousPhoto: 'Предыдущее фото',
  nextPhoto: 'Следующее фото',

  toggleSidebar: 'Переключить панель',
  sidebar: 'Боковая панель',
  collapseSidebar: 'Свернуть панель',
  expandSidebar: 'Развернуть панель',

  previousMonth: 'Предыдущий месяц',
  nextMonth: 'Следующий месяц',
  monthsNominative: [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ],
  monthsGenitive: [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ],
  weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  weekdaysFull: ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'],
  rangeToday: 'Сегодня',
  rangeLastWeek: 'Последние 7 дней',
  rangeThisMonth: 'Этот месяц',
  dateFrom: 'с',
  dateTo: 'по',
  dateRange: ', диапазон',
  dateRangeStart: ', начало диапазона',
  dateRangeEnd: ', конец диапазона',
  quickPeriod: 'Быстрый выбор периода',
  selectDate: 'Выберите дату',
  selectPeriod: 'Выберите период',
  dateSelection: 'Выбор даты',
  periodSelection: 'Выбор периода',

  mainNav: 'Основное меню',
  mobileNav: 'Мобильное меню',
  subnav: (title) => `Подразделы: ${title}`,
  logo: 'Джус',
  logoHome: 'На главную',
  login: 'Личный кабинет',
  footerTagline: (brand) =>
    `${brand} помогает разбирать код и задачи, но не принимает решений за разработчика. Проверяйте примеры и выкладки перед публикацией.`,
  footerReply: 'Ответим в течение рабочего дня',
  footerHours: 'Пн–Пт, 9:00–19:00',
  productStatus: (status) =>
    status === 'ga' ? 'Стабильно' : status === 'beta' ? 'Beta' : 'Ранний доступ',
  search: 'Поиск',
  openMenu: 'Открыть меню',
  closeMenu: 'Закрыть меню',

  anonymousUser: 'Без имени',
  userMessage: 'Ваше сообщение',
  assistantMessage: 'Ответ ассистента',
  pendingAnswer: 'Ответ готовится',
  chatError: 'Не удалось получить ответ. Попробуйте ещё раз.',

  chatSearchPlaceholder: 'Поиск',
  newChat: 'Новый диалог',
  chatEmpty: 'Здесь будут диалоги с помощником',
  chats: 'Диалоги',
  chatSearch: 'Поиск по диалогам',
  searchResults: (count) => `Найдено ${count}`,
  nothingFound: 'Ничего не найдено',
  chatActions: (title) => `Действия с чатом «${title}»`,
  copyChat: 'Скопировать',
  downloadChat: 'Скачать',
  deleteChat: 'Удалить',
  deleteChatTitle: (title) => `Удалить чат «${title}»?`,
  deleteChatDescription: 'История переписки удалится без возможности восстановления.',
  keepChat: 'Оставить',

  promptPlaceholder: 'Спросите про код, алгоритм или теорему…',
  promptHint: 'Enter — отправить, Shift+Enter — новая строка',
  promptLabel: 'Сообщение ассистенту',
  removeAttachment: (name) => `Убрать файл ${name}`,
  attachFiles: 'Прикрепить файлы',
  stopResponse: 'Остановить ответ',
  sendMessage: 'Отправить сообщение',
  fileTooLarge: (name, size) => `Файл «${name}» больше ${size}`,
  fileWrongType: (name) => `Файл «${name}» не подходит по типу`,

  retryResponse: 'Повторить ответ',
  copyResponse: 'Скопировать ответ',
  helpfulResponse: 'Полезный ответ',
  unhelpfulResponse: 'Неполезный ответ',

  sourcesUsed: (count) => `Использовано ${count} ${sourcesWord(count)}`,
  opensInNewTab: ' (открывается в новой вкладке)',
  copyStack: 'Скопировать стек',
  stackError: (error) => `Ошибка: ${error}`,

  messages: 'Сообщения',
  scrollToLatest: 'Прокрутить к последнему сообщению',
  scrollToStart: 'Прокрутить к началу',

  hideChatList: 'Скрыть список диалогов',
  showChatList: 'Показать список диалогов',

  reasoningStreaming: 'Думает…',
  reasoning: 'Размышления',
  reasoningDuration: (seconds) => `${seconds} с`,
  stackUnknownError: 'Неизвестная ошибка',
};

const LabelsContext = createContext<Partial<Labels>>({});

export function LabelsProvider({
  labels,
  children,
}: {
  labels: Partial<Labels>;
  children: ReactNode;
}): JSX.Element {
  const parent = useContext(LabelsContext);
  const value = useMemo(() => ({ ...parent, ...labels }), [parent, labels]);

  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
}

export function useLabels(): Labels {
  const overrides = useContext(LabelsContext);
  return useMemo(() => ({ ...defaultLabels, ...overrides }), [overrides]);
}
