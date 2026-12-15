export interface ProfileStat {
  id: string;
  label: string;
  value: string;
}

export interface ProfileFact {
  id: string;
  label: string;
  value: string;
}

export interface ProfilePhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

export interface ProfileReview {
  id: string;
  author: string;
  initials: string;
  text: string;
  date: string;
  rating: string;
}

export interface ProfilePageData {
  name: string;
  role: string;
  location: string;
  avatar: string;
  cover: string;
  coverAlt: string;
  intro: string;
  bio: string;
  specialties: string[];
  stats: ProfileStat[];
  facts: ProfileFact[];
  photos: ProfilePhoto[];
  reviews: ProfileReview[];
}

export const profilePageData: ProfilePageData = {
  name: 'Ван Сяо',
  role: 'Фотограф и режиссёр',
  location: 'Санкт-Петербург',
  avatar: '/images/wang/smile.png',
  cover: '/images/wang/roof.png',
  coverAlt: 'Крыши Санкт-Петербурга на закате',
  intro:
    'Избранные работы: люди, город и свет. Снимаю на естественном свете, без тяжёлой ретуши.',
  bio: 'Восемь лет снимаю портреты и репортажи. Работаю с командами, театрами и небольшими брендами. Люблю длинные истории и честные кадры.',
  specialties: ['Портрет', 'Репортаж', 'Архитектура', 'Коммерция'],
  stats: [
    { id: 'projects', label: 'Проекты', value: '64' },
    { id: 'works', label: 'Работы', value: '128' },
    { id: 'followers', label: 'Подписчики', value: '12,4 тыс.' },
  ],
  facts: [
    { id: 'city', label: 'Город', value: 'Санкт-Петербург' },
    { id: 'shoot', label: 'Съёмка', value: 'Портрет и репортаж' },
    { id: 'gear', label: 'Техника', value: 'Leica Q3, Godox AD200' },
    { id: 'languages', label: 'Языки', value: 'Русский, английский, китайский' },
    { id: 'status', label: 'Статус', value: 'Открыт для проектов' },
  ],
  photos: [
    {
      id: 'conversation',
      src: '/images/wang/conversation.jpeg',
      alt: 'Разговор у окна в мастерской',
      caption: 'Диалог',
    },
    {
      id: 'explain',
      src: '/images/wang/explain.jpeg',
      alt: 'Объяснение у доски',
      caption: 'Мастерская',
    },
    {
      id: 'laugh',
      src: '/images/wang/laugh.jpeg',
      alt: 'Смех во время съёмки',
      caption: 'Между кадрами',
    },
    {
      id: 'listen',
      src: '/images/wang/listen.png',
      alt: 'Портрет в профиль',
      caption: 'Тишина',
    },
    {
      id: 'smile',
      src: '/images/wang/smile.png',
      alt: 'Портрет с улыбкой',
      caption: 'Улыбка',
    },
    {
      id: 'roof',
      src: '/images/wang/roof.png',
      alt: 'Крыши на закате',
      caption: 'Город',
    },
  ],
  reviews: [
    {
      id: 'marina',
      author: 'Марина',
      initials: 'М',
      text: 'Тонко поймал свет и настроение команды.',
      date: 'Ноябрь 2026',
      rating: '5,0',
    },
    {
      id: 'ilya',
      author: 'Илья',
      initials: 'И',
      text: 'Быстро, спокойно, без лишней суеты.',
      date: 'Октябрь 2026',
      rating: '5,0',
    },
    {
      id: 'anna',
      author: 'Анна',
      initials: 'А',
      text: 'Финальные кадры превзошли бриф.',
      date: 'Сентябрь 2026',
      rating: '4,9',
    },
  ],
};
