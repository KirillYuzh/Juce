export interface EntityProfileStat {
  value: number;
  label: string;
}

export interface EntityProfileAchievement {
  label: string;
  image: string;
  diamonds: number;
  earned: boolean;
}

export interface EntityProfileWork {
  id: string;
  title: string;
  image: string;
  meta: string;
}

export interface EntityProfileIdentifier {
  label: string;
  href?: string;
}

export interface EntityProfileTab {
  id: string;
  label: string;
}

export interface EntityProfileData {
  backLabel: string;
  label: string;
  avatar: string;
  name: string;
  initials: string;
  handle: string;
  role: string;
  rating: number;
  ratingLabel: string;
  bio: string;
  location: string;
  identifiers: EntityProfileIdentifier[];
  stats: EntityProfileStat[];
  achievements: EntityProfileAchievement[];
  achievementsMoreLabel: string;
  tabs: EntityProfileTab[];
  publications: EntityProfileWork[];
  projects: EntityProfileWork[];
  events: EntityProfileWork[];
}

const BACKGROUND = '/external/background.webp';
const ACHIEVEMENT = '/external/mentorship.png';

export const entityProfileData: EntityProfileData = {
  backLabel: 'К сотрудникам',
  label: 'Профиль участника',
  avatar: '/external/avatar-4.webp',
  name: 'Анна Смирнова',
  initials: 'АС',
  handle: '@a.smirnova',
  role: 'Доцент кафедры информатики',
  rating: 310,
  ratingLabel: 'Рейтинг',
  bio: 'Исследует методы машинного обучения и цифровые среды университета.',
  location: 'Университет, Москва',
  identifiers: [
    { label: 'ORCID', href: 'https://orcid.org/0000-0001-2345-6789' },
    { label: 'Scopus', href: 'https://www.scopus.com/authid/detail.uri?authorId=123456' },
    { label: 'eLibrary' },
  ],
  stats: [
    { value: 2, label: 'публикации' },
    { value: 2, label: 'проекта' },
    { value: 2, label: 'мероприятия' },
    { value: 25, label: 'цитат' },
  ],
  achievements: [
    { label: 'Наставник года', image: ACHIEVEMENT, diamonds: 120, earned: true },
    { label: 'Грант 2024', image: ACHIEVEMENT, diamonds: 80, earned: true },
    { label: 'Лучший лектор', image: ACHIEVEMENT, diamonds: 60, earned: true },
    { label: 'Медиа-приз', image: ACHIEVEMENT, diamonds: 45, earned: true },
    { label: 'Открытие года', image: ACHIEVEMENT, diamonds: 30, earned: true },
    { label: 'Автор года', image: ACHIEVEMENT, diamonds: 20, earned: true },
    { label: 'Амбассадор', image: ACHIEVEMENT, diamonds: 15, earned: false },
    { label: 'Мастер курса', image: ACHIEVEMENT, diamonds: 10, earned: false },
  ],
  achievementsMoreLabel: 'Все достижения',
  tabs: [
    { id: 'works', label: 'Все работы' },
    { id: 'publications', label: 'Публикации' },
    { id: 'projects', label: 'Проекты' },
    { id: 'events', label: 'Мероприятия' },
    { id: 'achievements', label: 'Достижения' },
  ],
  publications: [
    {
      id: 'publication-1',
      title: 'Нейросетевые методы прогнозирования успеваемости студентов',
      image: BACKGROUND,
      meta: '18 цитирований',
    },
    {
      id: 'publication-2',
      title: 'Организация обратной связи в дистанционном обучении',
      image: BACKGROUND,
      meta: '7 цитирований',
    },
  ],
  projects: [
    {
      id: 'project-1',
      title: 'Цифровые среды университета',
      image: BACKGROUND,
      meta: 'В работе',
    },
    {
      id: 'project-2',
      title: 'ML-практикум',
      image: BACKGROUND,
      meta: 'Завершён',
    },
  ],
  events: [
    {
      id: 'event-1',
      title: 'Нейро-практикум 2025',
      image: BACKGROUND,
      meta: '12 марта 2025',
    },
    {
      id: 'event-2',
      title: 'День открытых данных',
      image: BACKGROUND,
      meta: '5 июня 2025',
    },
  ],
};
