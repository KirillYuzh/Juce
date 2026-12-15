export interface NavChild {
  title: string;
  href: string;
}

/** A parent item is a submenu trigger (button), not a link, so only leaves require `href`. */
export type NavItem =
  | { title: string; href: string; children?: undefined }
  | { title: string; children: NavChild[]; href?: string };

export const homeNav: NavItem[] = [
  {
    title: 'Платформа',
    children: [
      { title: 'Ассистент Джупсик', href: '#/assistant' },
      { title: 'Поиск по документации', href: '#' },
      { title: 'Разбор кода', href: '#' },
      { title: 'Задачи и тесты', href: '#' },
      { title: 'Конспекты лекций', href: '#' },
      { title: 'Шпаргалки', href: '#' },
    ],
  },
  {
    title: 'Разработчикам',
    children: [
      { title: 'Java-разработчикам', href: '#/researchers' },
      { title: 'Go-командам', href: '#/researchers' },
      { title: 'ML-инженерам', href: '#/researchers' },
      { title: 'Студентам', href: '#/researchers' },
      { title: 'Учебным группам', href: '#/researchers' },
    ],
  },
  {
    title: 'Материалы',
    children: [
      { title: 'Статьи', href: '#' },
      { title: 'Задачи', href: '#' },
      { title: 'Конспекты', href: '#' },
      { title: 'Разборы собеседований', href: '#' },
    ],
  },
  {
    title: 'Ещё',
    children: [
      { title: 'Документация', href: '#' },
      { title: 'API платформы', href: '#' },
      { title: 'Помощь', href: '#' },
      { title: 'О проекте', href: '#' },
    ],
  },
];
