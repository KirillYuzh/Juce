import type { Meta, StoryObj } from '@storybook/react-vite';
import { Page, PageContent, PageHeader, Breadcrumbs } from '../page';
import { Button } from '../../ui/button';
import { Card, CardBody, CardTitle } from '../../ui/card';
import { Avatar } from '../../ui/avatar';
import { Badge } from '../../ui/badge';
import { Chip } from '../../ui/chip';
import { Divider } from '../../ui/divider';
import { Progress } from '../../ui/progress';
import { Input } from '../../ui/input';
import { List, ListRow } from '../../ui/list';
import { DescriptionList } from '../../ui/description-list';
import { Tabs } from '../../ui/tabs';
import { Table, type TableColumn } from '../../ui/table';
import { Stack } from '../../ui/stack';

import { Heading } from '../../ui/heading';
import { Text } from '../../ui/text';
import { Callout } from '../../ui/callout';
import { Icon } from '../../ui/icon';
import { Image } from '../../ui/image';
import { PhotoGallery } from '../photo-gallery';
import { StateMessage } from '../../ui/state-message';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '../../ui/code-block';

import { DetailCard } from '../detail-card';
import { repoPageData, type RepoFile, type RepoIssue } from './repo/repo.data';
import { bankPageData } from './bank/bank.data';
import { studioPageData } from './studio/studio.data';
import { profilePageData } from './profile/profile.data';
import { useLabels } from '../../../lib/labels';

const meta: Meta = {
  title: 'Blocks/Page',
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

import { formatCompact } from '../../../lib/format-compact';

const fileColumns: TableColumn<RepoFile>[] = [
  {
    id: 'path',
    kind: 'node',
    header: 'Имя',
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2">
        <Icon name={row.kind === 'dir' ? 'file' : 'doc'} size={16} />
        <span>{row.path}</span>
      </span>
    ),
  },
  {
    id: 'message',
    kind: 'value',
    header: 'Последний коммит',
    value: (row) => row.message,
    sortable: true,
  },
  {
    id: 'author',
    kind: 'value',
    header: 'Автор',
    value: (row) => row.author,
    sortable: true,
    width: '110px',
  },
  {
    id: 'updatedAt',
    kind: 'value',
    header: 'Обновлено',
    value: (row) => row.updatedAt,
    align: 'end',
    width: '150px',
  },
];

const issueColumns: TableColumn<RepoIssue>[] = [
  {
    id: 'title',
    kind: 'node',
    header: 'Задача',
    cell: (row) => (
      <span className="flex flex-wrap items-baseline gap-2">
        <Text as="span" size="s" tone="tertiary">
          #{row.number}
        </Text>
        <Text as="span">{row.title}</Text>
      </span>
    ),
  },
  {
    id: 'labels',
    kind: 'node',
    header: 'Метки',
    cell: (row) => (
      <span className="flex flex-wrap gap-2">
        {row.labels.map((label) => (
          <Badge key={label.label} tone={label.tone}>
            {label.label}
          </Badge>
        ))}
      </span>
    ),
  },
  {
    id: 'author',
    kind: 'value',
    header: 'Автор',
    value: (row) => row.author,
    width: '110px',
  },
  {
    id: 'comments',
    kind: 'value',
    header: 'Комментарии',
    value: (row) => row.comments,
    align: 'end',
    width: '120px',
  },
  {
    id: 'state',
    kind: 'value',
    header: 'Статус',
    value: (row) => (row.state === 'open' ? 'Открыта' : 'Закрыта'),
    align: 'end',
    width: '100px',
  },
];

const closedIssues = repoPageData.issues.filter((issue) => issue.state === 'closed').length;

const blackAccount = bankPageData.accounts[0];
const blackTransactions = bankPageData.transactions
  .filter((item) => item.accountId === blackAccount?.id)
  .slice(0, 6);

const cashbackPercent = Math.round(
  (bankPageData.cashback.earned / bankPageData.cashback.limit) * 100
);

function ProductStatusBadge() {
  const labels = useLabels();
  return <Badge tone="accent">{labels.productStatus(studioPageData.product.status)}</Badge>;
}

export const Default: Story = {
  render: () => (
    <Page>
      <PageHeader
        title="Проект «Вектор»"
        description="Сводка по репозиторию, задачам и последним изменениям."
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: 'Главная', href: '#' },
              { label: 'Проекты', href: '#' },
              { label: 'Вектор' },
            ]}
          />
        }
        actions={
          <>
            <Button size="s" variant="secondary">
              Экспорт
            </Button>
            <Button size="s">Настройки</Button>
          </>
        }
      />
      <PageContent>
        <Stack gap="6">
          <Heading level={2}>Обзор</Heading>
          <Text tone="secondary">
            Страница собрана из Page, PageHeader и PageContent: шапка держит заголовок, хлебные
            крошки и действия, контент — ширину контейнера и вертикальные отступы.
          </Text>
          <Button size="s" variant="ghost">
            Открыть отчёт
          </Button>
        </Stack>
      </PageContent>
    </Page>
  ),
};

export const Repo: Story = {
  name: 'GitHub: репозиторий',
  render: () => (
    <Page>
      <PageHeader
        breadcrumbs={
          <Breadcrumbs
            items={[{ label: repoPageData.owner, href: '#' }, { label: repoPageData.name }]}
          />
        }
        leading={<Avatar initials={repoPageData.name.slice(0, 1).toUpperCase()} size="l" />}
        title={
          <span>
            {repoPageData.owner} / <strong>{repoPageData.name}</strong>
          </span>
        }
        description={repoPageData.description}
        actions={
          <>
            <Button size="s" variant="secondary" iconLeft="star">
              Star {formatCompact(repoPageData.stars)}
            </Button>
            <Button size="s" variant="secondary" iconLeft="user">
              Fork {formatCompact(repoPageData.forks)}
            </Button>
            <Button size="s" variant="secondary" iconLeft="search">
              Watch {repoPageData.watchers}
            </Button>
          </>
        }
      />
      <PageContent>
        <Stack gap="6">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={repoPageData.visibility === 'public' ? 'success' : 'warning'}>
              {repoPageData.visibility === 'public' ? 'Публичный' : 'Приватный'}
            </Badge>
            <Button size="s" variant="secondary" iconLeft="file">
              Ветки
            </Button>
            <Button size="s" variant="secondary" iconLeft="doc">
              Теги
            </Button>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Text size="s" tone="secondary">
                {repoPageData.openIssues} задач · {repoPageData.openPullRequests} пул-реквестов
              </Text>
            </div>
          </div>
          <Tabs
            defaultValue="code"
            variant="underline"
            label="Разделы репозитория"
            items={[
              {
                id: 'code',
                label: 'Код',
                content: (
                  <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_296px]">
                    <Stack gap="4">
                      <Table
                        columns={fileColumns}
                        rows={repoPageData.files}
                        rowKey={(row) => row.path}
                        density="m"
                        caption="Файлы и каталоги"
                      />
                      <Card>
                        <CardBody>
                          <Stack gap="3">
                            <Stack direction="row" gap="2" align="center">
                              <Icon name="doc" size={18} />
                              <CardTitle as="h3">README.md</CardTitle>
                            </Stack>
                            <Divider />
                            <Heading level={2}>{repoPageData.name}</Heading>
                            <Text tone="secondary">{repoPageData.description}</Text>
                            <Text>
                              Пакет отдаёт четыре CSS-входа, темы объявлены через data-theme, а
                              вложенный радиус считается по формуле inner = outer − padding.
                            </Text>
                          </Stack>
                        </CardBody>
                      </Card>
                    </Stack>
                    <aside className="flex flex-col gap-4">
                      <Card>
                        <CardBody>
                          <Stack gap="3">
                            <CardTitle as="h3">О репозитории</CardTitle>
                            <div className="flex flex-wrap gap-2">
                              {repoPageData.topics.map((topic) => (
                                <Badge key={topic} tone="neutral">
                                  {topic}
                                </Badge>
                              ))}
                            </div>
                            <DescriptionList
                              columns={1}
                              items={[
                                { id: 'home', label: 'Сайт', value: repoPageData.homepage },
                                { id: 'license', label: 'Лицензия', value: repoPageData.license },
                                { id: 'branch', label: 'Ветка', value: repoPageData.defaultBranch },
                                {
                                  id: 'stars',
                                  label: 'Звёзды',
                                  value: formatCompact(repoPageData.stars),
                                },
                                {
                                  id: 'forks',
                                  label: 'Форки',
                                  value: formatCompact(repoPageData.forks),
                                },
                                { id: 'watch', label: 'Наблюдатели', value: repoPageData.watchers },
                              ]}
                            />
                          </Stack>
                        </CardBody>
                      </Card>
                      <Card>
                        <CardBody>
                          <Stack gap="3">
                            <CardTitle as="h3">Релизы</CardTitle>
                            <List divided>
                              {repoPageData.releases.map((release, index) => (
                                <ListRow
                                  key={release.tag}
                                  title={release.tag}
                                  description={release.title}
                                  meta={release.publishedAt}
                                  trailing={
                                    <Badge
                                      tone={
                                        release.prerelease
                                          ? 'warning'
                                          : index === 0
                                            ? 'success'
                                            : 'neutral'
                                      }
                                    >
                                      {release.prerelease
                                        ? 'Pre'
                                        : index === 0
                                          ? 'Latest'
                                          : 'Релиз'}
                                    </Badge>
                                  }
                                />
                              ))}
                            </List>
                          </Stack>
                        </CardBody>
                      </Card>
                      <Card>
                        <CardBody>
                          <Stack gap="3">
                            <CardTitle as="h3">Языки</CardTitle>
                            {repoPageData.languages.map((language) => (
                              <div className="flex flex-col gap-1" key={language.name}>
                                <Stack direction="row" justify="between" align="center">
                                  <Text size="s">{language.name}</Text>
                                  <Text size="s" tone="secondary">
                                    {language.percent}%
                                  </Text>
                                </Stack>
                                <Progress
                                  value={language.percent}
                                  label={`${language.name} ${language.percent}%`}
                                />
                              </div>
                            ))}
                          </Stack>
                        </CardBody>
                      </Card>
                      <Card>
                        <CardBody>
                          <Stack gap="3">
                            <CardTitle as="h3">Контрибьюторы</CardTitle>
                            <div className="flex flex-wrap gap-3">
                              {repoPageData.contributors.map((contributor) => (
                                <Stack key={contributor.login} gap="2" align="center">
                                  <Avatar initials={contributor.initials} size="s" />
                                  <Text size="xs" tone="secondary">
                                    {contributor.login}
                                  </Text>
                                </Stack>
                              ))}
                            </div>
                          </Stack>
                        </CardBody>
                      </Card>
                    </aside>
                  </div>
                ),
              },
              {
                id: 'issues',
                label: 'Задачи',
                content: (
                  <Stack gap="4">
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge tone="success">{repoPageData.openIssues} открыто</Badge>
                      <Badge tone="neutral">{closedIssues} закрыто</Badge>
                      <div className="ml-auto flex flex-wrap items-center gap-2">
                        <Button size="s" iconLeft="plus">
                          Новая задача
                        </Button>
                      </div>
                    </div>
                    <Table
                      columns={issueColumns}
                      rows={repoPageData.issues}
                      rowKey={(row) => row.number}
                      density="m"
                      caption="Задачи репозитория"
                    />
                  </Stack>
                ),
              },
              {
                id: 'pulls',
                label: 'Пул-реквесты',
                content: (
                  <StateMessage
                    title="Открытых пул-реквестов нет"
                    text={`${repoPageData.openPullRequests} изменения ждут ревью, но все они в черновиках.`}
                    action={
                      <Button size="s" variant="secondary" iconLeft="plus">
                        Создать пул-реквест
                      </Button>
                    }
                  />
                ),
              },
              {
                id: 'actions',
                label: 'Действия',
                content: (
                  <Card>
                    <CardBody>
                      <Stack gap="3">
                        <CardTitle as="h3">Последние запуски</CardTitle>
                        <List divided>
                          <ListRow
                            title="check"
                            description="typecheck, eslint, ast-grep, тесты"
                            meta="12 мин"
                            trailing={<Badge tone="success">Успех</Badge>}
                          />
                          <ListRow
                            title="build-storybook"
                            description="сборка документации"
                            meta="4 мин"
                            trailing={<Badge tone="success">Успех</Badge>}
                          />
                          <ListRow
                            title="release"
                            description="публикация по тегу"
                            meta="ожидает тег"
                            trailing={<Badge tone="warning">Ожидание</Badge>}
                          />
                        </List>
                      </Stack>
                    </CardBody>
                  </Card>
                ),
              },
            ]}
          />
        </Stack>
      </PageContent>
    </Page>
  ),
};

export const Bank: Story = {
  name: 'Банк: счета и операции',
  render: () => (
    <Page>
      <PageHeader
        breadcrumbs={<Breadcrumbs items={[{ label: 'Главная', href: '#' }, { label: 'Счета' }]} />}
        leading={<Avatar initials={bankPageData.client.initials} size="l" />}
        title="Счета и операции"
        description={`${bankPageData.client.name} · ${bankPageData.client.segment}`}
        actions={
          <>
            <Button size="s" variant="secondary" iconLeft="eye">
              Скрыть баланс
            </Button>
            <Button size="s" iconLeft="plus">
              Перевести
            </Button>
          </>
        }
      />
      <PageContent>
        <Stack gap="6">
          <div className="flex flex-wrap gap-2">
            {bankPageData.accounts.map((account, index) => (
              <Chip
                key={account.id}
                size="l"
                active={index === 0}
                variant={index === 0 ? 'solid' : 'outline'}
              >
                {account.title}
              </Chip>
            ))}
          </div>
          <Card tone="inverse">
            <CardBody>
              <Stack gap="5">
                <Stack direction="row" justify="between" align="start" wrap gap="4">
                  <Stack gap="1">
                    <Text size="s" className="text-primary-foreground/78!">
                      {blackAccount?.title} {blackAccount?.maskedPan}
                    </Text>
                    <Heading level={2}>{money.format(blackAccount?.balance ?? 0)}</Heading>
                  </Stack>
                  <Badge tone="success">Кэшбэк {bankPageData.cashback.percent}%</Badge>
                </Stack>
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" iconLeft="plus">
                    Перевести
                  </Button>
                  <Button variant="secondary" iconLeft="arrowRight">
                    Пополнить
                  </Button>
                  <Button variant="secondary" iconLeft="doc">
                    Выписка
                  </Button>
                  <Button variant="secondary" iconLeft="download">
                    Скачать PDF
                  </Button>
                </div>
              </Stack>
            </CardBody>
          </Card>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card>
              <CardBody>
                <Stack gap="4">
                  <Stack direction="row" justify="between" align="center" wrap gap="3">
                    <CardTitle as="h3">Операции</CardTitle>
                    <Tabs
                      defaultValue="all"
                      variant="segmented"
                      label="Тип операций"
                      items={[
                        { id: 'all', label: 'Все' },
                        { id: 'in', label: 'Поступления' },
                        { id: 'out', label: 'Списания' },
                      ]}
                    />
                  </Stack>
                  <Input placeholder="Поиск по операциям" />
                  <List divided>
                    {blackTransactions.map((item) => (
                      <ListRow
                        key={item.id}
                        leading={<Avatar initials={item.merchant.slice(0, 1)} size="s" />}
                        title={item.merchant}
                        description={`${item.category} · ${item.occurredAt}`}
                        meta={
                          item.status === 'pending' ? (
                            <Badge tone="warning">В обработке</Badge>
                          ) : item.status === 'failed' ? (
                            <Badge tone="error">Ошибка</Badge>
                          ) : undefined
                        }
                        trailing={
                          <Text
                            as="span"
                            className={item.direction === 'in' ? 'text-success-text' : undefined}
                          >
                            {item.direction === 'in' ? '+' : '−'}
                            {money.format(item.amount)}
                          </Text>
                        }
                      />
                    ))}
                  </List>
                </Stack>
              </CardBody>
            </Card>
            <Stack gap="4">
              <Card>
                <CardBody>
                  <Stack gap="3">
                    <CardTitle as="h3">Переводы</CardTitle>
                    <List divided>
                      {bankPageData.templates.map((template) => (
                        <ListRow
                          key={template.id}
                          leading={<Icon name={template.icon} size={20} />}
                          title={template.title}
                          description={template.recipient}
                          meta={template.mask}
                          trailing={
                            <Button size="s" variant="ghost">
                              {template.amount ? money.format(template.amount) : 'Перевести'}
                            </Button>
                          }
                        />
                      ))}
                    </List>
                  </Stack>
                </CardBody>
              </Card>
              <Card>
                <CardBody>
                  <Stack gap="3">
                    <CardTitle as="h3">
                      Кэшбэк за {bankPageData.cashback.month.toLowerCase()}
                    </CardTitle>
                    <Stack direction="row" justify="between" align="baseline">
                      <Text size="s" tone="secondary">
                        Начислено {money.format(bankPageData.cashback.earned)}
                      </Text>
                      <Text size="s" tone="secondary">
                        Лимит {money.format(bankPageData.cashback.limit)}
                      </Text>
                    </Stack>
                    <Progress
                      value={cashbackPercent}
                      label={`Использовано ${cashbackPercent}% лимита`}
                    />
                  </Stack>
                </CardBody>
              </Card>
              <Card>
                <CardBody>
                  <Stack gap="3">
                    <CardTitle as="h3">Выписка</CardTitle>
                    <DescriptionList
                      columns={1}
                      items={[
                        { id: 'period', label: 'Период', value: bankPageData.statement.period },
                        {
                          id: 'range',
                          label: 'Даты',
                          value: `${bankPageData.statement.from} — ${bankPageData.statement.to}`,
                        },
                        {
                          id: 'income',
                          label: 'Поступления',
                          value: money.format(bankPageData.statement.income),
                        },
                        {
                          id: 'outcome',
                          label: 'Списания',
                          value: money.format(bankPageData.statement.outcome),
                        },
                      ]}
                    />
                    <Button size="s" variant="secondary" iconLeft="download" fullWidth>
                      Скачать PDF
                    </Button>
                  </Stack>
                </CardBody>
              </Card>
            </Stack>
          </div>
        </Stack>
      </PageContent>
    </Page>
  ),
};

export const Profile: Story = {
  name: 'Фотограф: профиль',
  render: () => (
    <Page>
      <PageHeader
        breadcrumbs={
          <Breadcrumbs items={[{ label: 'Авторы', href: '#' }, { label: profilePageData.name }]} />
        }
        media={<Image src={profilePageData.cover} alt={profilePageData.coverAlt} />}
        leading={
          <Avatar
            src={profilePageData.avatar}
            alt={profilePageData.name}
            size="l"
            style={{ width: 96, height: 96 }}
          />
        }
        title={profilePageData.name}
        description={`${profilePageData.role} · ${profilePageData.location}`}
        actions={
          <>
            <Button iconLeft="plus">Подписаться</Button>
            <Button variant="secondary" iconLeft="mail">
              Написать
            </Button>
          </>
        }
      />
      <PageContent>
        <Stack gap="6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {profilePageData.stats.map((stat) => (
              <Stack key={stat.id} gap="1">
                <Heading level={3}>{stat.value}</Heading>
                <Text size="s" tone="secondary">
                  {stat.label}
                </Text>
              </Stack>
            ))}
          </div>
          <Tabs
            defaultValue="works"
            variant="underline"
            label="Разделы профиля"
            items={[
              {
                id: 'works',
                label: 'Работы',
                content: (
                  <Stack gap="4">
                    <Text tone="secondary">{profilePageData.intro}</Text>
                    <PhotoGallery
                      items={profilePageData.photos}
                      columns={2}
                      gap="4"
                      className="[&>div]:grid-cols-1 sm:[&>div]:grid-cols-2"
                    />
                  </Stack>
                ),
              },
              {
                id: 'about',
                label: 'О себе',
                content: (
                  <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                    <Stack gap="4">
                      <Heading level={2}>Обо мне</Heading>
                      <Text>{profilePageData.bio}</Text>
                      <div className="flex flex-wrap gap-2">
                        {profilePageData.specialties.map((item) => (
                          <Badge key={item} tone="accent">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </Stack>
                    <DescriptionList
                      columns={1}
                      items={profilePageData.facts.map((fact) => ({
                        id: fact.id,
                        label: fact.label,
                        value: fact.value,
                      }))}
                    />
                  </div>
                ),
              },
              {
                id: 'reviews',
                label: 'Отзывы',
                content: (
                  <List divided>
                    {profilePageData.reviews.map((review) => (
                      <ListRow
                        key={review.id}
                        leading={<Avatar initials={review.initials} size="s" />}
                        title={review.author}
                        description={review.text}
                        meta={review.date}
                        trailing={<Badge tone="success">{review.rating}</Badge>}
                      />
                    ))}
                  </List>
                ),
              },
            ]}
          />
        </Stack>
      </PageContent>
    </Page>
  ),
};

export const Studio: Story = {
  name: 'Студия разработчика',
  render: () => (
    <Page>
      <PageContent>
        <Stack gap="10">
          <Stack gap="6">
            <Stack gap="2">
              <div className="w-fit self-start">
                <ProductStatusBadge />
              </div>
              <Heading level={1}>{studioPageData.product.name}</Heading>
              <Text size="l" tone="secondary">
                {studioPageData.product.tagline}
              </Text>
            </Stack>
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-[1_1_260px]">
                <CodeBlock>
                  <CodeBlockHeader>
                    <CodeBlockTitle>Установка</CodeBlockTitle>
                    <CodeBlockActions>
                      <CodeBlockCopyButton value="npm i @studio/sdk" />
                    </CodeBlockActions>
                  </CodeBlockHeader>
                  <CodeBlockContent language="bash">npm i @studio/sdk</CodeBlockContent>
                </CodeBlock>
              </div>
              <Button iconLeft="arrowRight">Открыть консоль</Button>
              <Button variant="secondary" iconLeft="doc" href={studioPageData.product.docsHref}>
                Документация
              </Button>
            </div>
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
              {studioPageData.stats.map((stat) => (
                <Stack key={stat.id} gap="1">
                  <Heading level={3}>{stat.value}</Heading>
                  <Text size="s" tone="secondary">
                    {stat.label}
                  </Text>
                </Stack>
              ))}
            </div>
          </Stack>

          <Stack gap="6">
            <Stack gap="2">
              <Heading level={2}>Быстрый старт</Heading>
              <Text tone="secondary">Один запрос до первого ответа. Ключ создаётся в консоли.</Text>
            </Stack>
            <Tabs
              defaultValue="curl"
              variant="segmented"
              className="w-fit self-start"
              label="Язык запроса"
              items={studioPageData.quickstarts.map((quickstart) => ({
                id: quickstart.id,
                label: quickstart.label,
                content: (
                  <CodeBlock>
                    <CodeBlockHeader>
                      <CodeBlockTitle>{quickstart.label}</CodeBlockTitle>
                      <CodeBlockActions>
                        <CodeBlockCopyButton value={quickstart.code} />
                      </CodeBlockActions>
                    </CodeBlockHeader>
                    <CodeBlockContent language={quickstart.language}>
                      {quickstart.code}
                    </CodeBlockContent>
                  </CodeBlock>
                ),
              }))}
            />
          </Stack>

          <Stack gap="6">
            <Stack gap="2">
              <Heading level={2}>Возможности</Heading>
              <Text tone="secondary">
                От автодополнения до агентов, которые сами запускают команды в песочнице.
              </Text>
            </Stack>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {studioPageData.capabilities.map((capability) => (
                <DetailCard
                  key={capability.id}
                  title={capability.title}
                  description={capability.text}
                />
              ))}
            </div>
          </Stack>

          <Stack gap="6">
            <Stack gap="2">
              <Heading level={2}>Документация</Heading>
              <Text tone="secondary">Всё, что нужно для интеграции в CI и IDE.</Text>
            </Stack>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {studioPageData.docs.map((doc) => (
                <DetailCard key={doc.id} title={doc.title} description={doc.summary}>
                  <Button
                    size="s"
                    variant="ghost"
                    iconRight="arrowRight"
                    href={doc.href}
                    className="w-fit self-start"
                  >
                    Открыть
                  </Button>
                </DetailCard>
              ))}
            </div>
          </Stack>

          <Callout tone="info" title="Лимиты beta">
            <Text size="s">
              На beta действует 60 запросов в минуту на команду. Ошибки с кодом 429 нужно повторять
              с экспоненциальной задержкой.
            </Text>
          </Callout>
        </Stack>
      </PageContent>
    </Page>
  ),
};
