import type { CodeLanguage } from '../../../ui/code-block';
import type { IconName } from '../../../ui/Icon';

export interface StudioQuickstart {
  id: 'curl' | 'ts' | 'python';
  label: string;
  language: CodeLanguage;
  code: string;
}

export interface StudioCapability {
  id: string;
  title: string;
  text: string;
  icon: IconName;
}

export interface StudioDoc {
  id: string;
  title: string;
  summary: string;
  href: string;
}

export interface StudioStat {
  id: string;
  label: string;
  value: string;
}

export interface StudioPageData {
  product: { name: string; tagline: string; status: 'ga' | 'beta' | 'preview'; docsHref: string };
  quickstarts: StudioQuickstart[];
  capabilities: StudioCapability[];
  docs: StudioDoc[];
  stats: StudioStat[];
}

export const studioPageData: StudioPageData = {
  product: {
    name: 'Studio',
    tagline: 'Агентная среда для кода: модели, инструменты и запуск в один клик.',
    status: 'beta',
    docsHref: '#',
  },
  quickstarts: [
    {
      id: 'curl',
      label: 'cURL',
      language: 'bash',
      code: `curl https://api.studio.dev/v1/chat \\
  -H "Authorization: Bearer $STUDIO_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "gigachat-pro",
    "messages": [{ "role": "user", "content": "Найди утечку горутины" }]
  }'`,
    },
    {
      id: 'ts',
      label: 'TypeScript',
      language: 'ts',
      code: `import { Studio } from '@studio/sdk';

const studio = new Studio({ apiKey: process.env.STUDIO_API_KEY });

const reply = await studio.chat({
  model: 'gigachat-pro',
  messages: [{ role: 'user', content: 'Найди утечку горутины' }],
});

console.log(reply.choices[0]?.message.content);`,
    },
    {
      id: 'python',
      label: 'Python',
      language: 'text',
      code: `from studio import Studio

studio = Studio(api_key=os.environ["STUDIO_API_KEY"])

reply = studio.chat(
    model="gigachat-pro",
    messages=[{"role": "user", "content": "Найди утечку горутины"}],
)

print(reply.choices[0].message.content)`,
    },
  ],
  capabilities: [
    {
      id: 'complete',
      title: 'Автодополнение',
      text: 'Подсказывает следующие строки по контексту репозитория и отбрасывает варианты без проверки типов.',
      icon: 'code',
    },
    {
      id: 'chat',
      title: 'Диалог по коду',
      text: 'Отвечает с ссылками на файлы и строки, умеет объяснять падения тестов и стектрейсы.',
      icon: 'search',
    },
    {
      id: 'review',
      title: 'Ревью изменений',
      text: 'Разбирает диф, находит гонки, утечки и нарушения конвенций до мержа.',
      icon: 'shield',
    },
    {
      id: 'agents',
      title: 'Агенты и инструменты',
      text: 'Запускает команды в песочнице, правит файлы и возвращает воспроизводимый результат.',
      icon: 'refresh',
    },
    {
      id: 'docs',
      title: 'Поиск по документации',
      text: 'Индексирует ваши спецификации и отвечает по ним, а не по памяти модели.',
      icon: 'doc',
    },
    {
      id: 'sandbox',
      title: 'Песочница',
      text: 'Изолированное окружение с лимитами по времени и памяти для каждой задачи.',
      icon: 'globe',
    },
  ],
  docs: [
    {
      id: 'auth',
      title: 'Аутентификация и ключи',
      summary: 'Создание API-ключа, области доступа и ротация.',
      href: '#',
    },
    {
      id: 'chat',
      title: 'Chat API',
      summary: 'Сообщения, стриминг, вызовы инструментов и лимиты.',
      href: '#',
    },
    {
      id: 'agents',
      title: 'Агенты и задачи',
      summary: 'Постановка задачи, песочница и чтение артефактов.',
      href: '#',
    },
    {
      id: 'webhooks',
      title: 'Webhooks',
      summary: 'События запуска, завершения и ошибок с подписью.',
      href: '#',
    },
    {
      id: 'errors',
      title: 'Ошибки и лимиты',
      summary: 'Коды ответов, retry-политика и бюджеты.',
      href: '#',
    },
  ],
  stats: [
    { id: 'requests', label: 'Запросов в месяц', value: '2,4 млн' },
    { id: 'teams', label: 'Команд на beta', value: '1 280' },
    { id: 'uptime', label: 'Uptime', value: '99,95%' },
  ],
};
