import type { IconName } from '../../../ui/Icon';

export interface BankAccount {
  id: string;
  kind: 'debit' | 'credit' | 'savings';
  title: string;
  maskedPan: string;
  balance: number;
  currency: 'RUB';
  cashbackPercent?: number;
  creditLimit?: number;
}

export interface BankTransaction {
  id: string;
  accountId: string;
  merchant: string;
  category: string;
  amount: number;
  direction: 'in' | 'out';
  occurredAt: string;
  status: 'done' | 'pending' | 'failed';
}

export interface TransferTemplate {
  id: string;
  title: string;
  recipient: string;
  mask: string;
  icon: IconName;
  amount?: number;
}

export interface CashbackSummary {
  month: string;
  percent: number;
  limit: number;
  earned: number;
}

export interface StatementSummary {
  period: string;
  from: string;
  to: string;
  income: number;
  outcome: number;
}

export interface BankPageData {
  client: { name: string; initials: string; segment: string };
  accounts: BankAccount[];
  transactions: BankTransaction[];
  templates: TransferTemplate[];
  cashback: CashbackSummary;
  statement: StatementSummary;
}

export const bankPageData: BankPageData = {
  client: { name: 'Анна Смирнова', initials: 'АС', segment: 'Premium' },
  accounts: [
    {
      id: 'black',
      kind: 'debit',
      title: 'Black',
      maskedPan: '•• 4417',
      balance: 128450.2,
      currency: 'RUB',
      cashbackPercent: 5,
    },
    {
      id: 'savings',
      kind: 'savings',
      title: 'Копилка',
      maskedPan: '•• 9032',
      balance: 340000,
      currency: 'RUB',
      cashbackPercent: 2,
    },
    {
      id: 'credit',
      kind: 'credit',
      title: 'Кредитная',
      maskedPan: '•• 1180',
      balance: -82300,
      currency: 'RUB',
      creditLimit: 500000,
    },
  ],
  transactions: [
    {
      id: 't1',
      accountId: 'black',
      merchant: 'Зарплата',
      category: 'Доход',
      amount: 182000,
      direction: 'in',
      occurredAt: 'Сегодня, 09:12',
      status: 'done',
    },
    {
      id: 't2',
      accountId: 'black',
      merchant: 'Пятёрочка',
      category: 'Продукты',
      amount: 1284,
      direction: 'out',
      occurredAt: 'Сегодня, 08:40',
      status: 'done',
    },
    {
      id: 't3',
      accountId: 'black',
      merchant: 'Яндекс Go',
      category: 'Транспорт',
      amount: 459,
      direction: 'out',
      occurredAt: 'Вчера, 21:05',
      status: 'done',
    },
    {
      id: 't4',
      accountId: 'black',
      merchant: 'Аренда квартиры',
      category: 'Жильё',
      amount: 55000,
      direction: 'out',
      occurredAt: 'Вчера, 10:00',
      status: 'done',
    },
    {
      id: 't5',
      accountId: 'savings',
      merchant: 'Пополнение копилки',
      category: 'Перевод',
      amount: 20000,
      direction: 'in',
      occurredAt: '28 ноя, 19:22',
      status: 'done',
    },
    {
      id: 't6',
      accountId: 'black',
      merchant: 'Ozon',
      category: 'Покупки',
      amount: 7420,
      direction: 'out',
      occurredAt: '28 ноя, 14:11',
      status: 'pending',
    },
    {
      id: 't7',
      accountId: 'credit',
      merchant: 'Перевод Анне',
      category: 'Перевод',
      amount: 5000,
      direction: 'out',
      occurredAt: '27 ноя, 18:03',
      status: 'done',
    },
    {
      id: 't8',
      accountId: 'black',
      merchant: 'Netflix',
      category: 'Подписки',
      amount: 899,
      direction: 'out',
      occurredAt: '26 ноя, 03:00',
      status: 'failed',
    },
    {
      id: 't9',
      accountId: 'black',
      merchant: 'ВкусВилл',
      category: 'Продукты',
      amount: 2310,
      direction: 'out',
      occurredAt: '25 ноя, 20:47',
      status: 'done',
    },
    {
      id: 't10',
      accountId: 'savings',
      merchant: 'Проценты по вкладу',
      category: 'Доход',
      amount: 1412,
      direction: 'in',
      occurredAt: '25 ноя, 00:05',
      status: 'done',
    },
  ],
  templates: [
    {
      id: 'tr1',
      title: 'Анна',
      recipient: 'Анна Смирнова',
      mask: '•• 7721',
      icon: 'user',
      amount: 5000,
    },
    { id: 'tr2', title: 'Мама', recipient: 'Ольга Смирнова', mask: '•• 3304', icon: 'user' },
    {
      id: 'tr3',
      title: 'Аренда',
      recipient: 'ИП Ковалёв',
      mask: '•• 1208',
      icon: 'file',
      amount: 55000,
    },
    { id: 'tr4', title: 'Ипотека', recipient: 'Сбербанк', mask: '•• 9001', icon: 'doc' },
  ],
  cashback: { month: 'Ноябрь', percent: 5, limit: 3000, earned: 1240 },
  statement: {
    period: 'Ноябрь 2026',
    from: '1 ноя',
    to: '30 ноя',
    income: 182000,
    outcome: 96740,
  },
};
