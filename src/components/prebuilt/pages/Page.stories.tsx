import type { Meta, StoryObj } from '@storybook/react-vite';
import { Page, PageContent, PageHeader, Breadcrumbs } from '../../ui/Page';
import { Button } from '../../ui/Button';
import { Card, CardBody, CardTitle } from '../../ui/Card';
import { Avatar, Badge, Chip, Divider, Progress } from '../../ui/Display';
import { Input } from '../../ui/Fields';
import { List, ListRow } from '../../ui/List';
import { DescriptionList } from '../../ui/DescriptionList';
import { Tabs } from '../../ui/Navigation';
import { Table, type TableColumn } from '../../ui/Table';
import { Stack } from '../../ui/Layout';
import { Section } from '../../ui/Section';
import { Heading, Text, Callout } from '../../ui/Typography';
import { Icon } from '../../ui/Icon';
import { Image } from '../../ui/Image';
import { PhotoGallery } from '../../ui/PhotoGallery';
import { StateMessage } from '../../ui/StateMessage';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '../../ui/code-block';

import { DetailCard } from '../DetailCard';
import styles from './pages.module.css';
import { repoPageData, type RepoFile, type RepoIssue } from './repo/repo.data';
import { bankPageData } from './bank/bank.data';
import { studioPageData } from './studio/studio.data';
import { profilePageData } from './profile/profile.data';
import { useLabels } from '../../../lib/labels';

const meta: Meta = {
  title: 'Primitives/Page',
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
      <span className={styles.fileName}>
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
      <span className={styles.issueTitle}>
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
      <span className={styles.topicList}>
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
          <div className={styles.toolbar}>
            <Badge tone={repoPageData.visibility === 'public' ? 'success' : 'warning'}>
              {repoPageData.visibility === 'public' ? 'Публичный' : 'Приватный'}
            </Badge>
            <Button size="s" variant="secondary" iconLeft="file">
              Ветки
            </Button>
            <Button size="s" variant="secondary" iconLeft="doc">
              Теги
            </Button>
            <div className={styles.toolbarEnd}>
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
                  <div className={styles.repoGrid}>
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
                    <aside className={styles.aside}>
                      <Card>
                        <CardBody>
                          <Stack gap="3">
                            <CardTitle as="h3">О репозитории</CardTitle>
                            <div className={styles.topicList}>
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
                              <div className={styles.langRow} key={language.name}>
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
                            <div className={styles.contributors}>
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
                    <div className={styles.toolbar}>
                      <Badge tone="success">{repoPageData.openIssues} открыто</Badge>
                      <Badge tone="neutral">{closedIssues} закрыто</Badge>
                      <div className={styles.toolbarEnd}>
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
          <div className={styles.accountChips}>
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
                    <Text size="s" className={styles.onPrimaryMuted}>
                      {blackAccount?.title} {blackAccount?.maskedPan}
                    </Text>
                    <Heading level={2}>{money.format(blackAccount?.balance ?? 0)}</Heading>
                  </Stack>
                  <Badge tone="success">Кэшбэк {bankPageData.cashback.percent}%</Badge>
                </Stack>
                <div className={styles.quickActions}>
                  <Button variant="white" iconLeft="plus">
                    Перевести
                  </Button>
                  <Button variant="white" iconLeft="arrowRight">
                    Пополнить
                  </Button>
                  <Button variant="white" iconLeft="doc">
                    Выписка
                  </Button>
                  <Button variant="white" iconLeft="download">
                    Скачать PDF
                  </Button>
                </div>
              </Stack>
            </CardBody>
          </Card>
          <div className={styles.bankGrid}>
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
                            className={item.direction === 'in' ? styles.amountIn : undefined}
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
          <div className={styles.profileStats}>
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
                      className={styles.profileGallery}
                    />
                  </Stack>
                ),
              },
              {
                id: 'about',
                label: 'О себе',
                content: (
                  <div className={styles.profileAbout}>
                    <Stack gap="4">
                      <Heading level={2}>Обо мне</Heading>
                      <Text>{profilePageData.bio}</Text>
                      <div className={styles.topicList}>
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
              <div className={styles.fit}>
                <ProductStatusBadge />
              </div>
              <Heading level={1}>{studioPageData.product.name}</Heading>
              <Text size="l" tone="secondary">
                {studioPageData.product.tagline}
              </Text>
            </Stack>
            <div className={styles.installRow}>
              <div className={styles.installCode}>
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
            <div className={styles.statStrip}>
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

          <Section
            title="Быстрый старт"
            description="Один запрос до первого ответа. Ключ создаётся в консоли."
          >
            <Tabs
              defaultValue="curl"
              variant="segmented"
              className={styles.fit}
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
          </Section>

          <Section
            title="Возможности"
            description="От автодополнения до агентов, которые сами запускают команды в песочнице."
          >
            <div className={styles.featureGrid}>
              {studioPageData.capabilities.map((capability) => (
                <DetailCard
                  key={capability.id}
                  title={capability.title}
                  description={capability.text}
                />
              ))}
            </div>
          </Section>

          <Section title="Документация" description="Всё, что нужно для интеграции в CI и IDE.">
            <div className={styles.docsGrid}>
              {studioPageData.docs.map((doc) => (
                <DetailCard key={doc.id} title={doc.title} description={doc.summary}>
                  <Button
                    size="s"
                    variant="ghost"
                    iconRight="arrowRight"
                    href={doc.href}
                    className={styles.fit}
                  >
                    Открыть
                  </Button>
                </DetailCard>
              ))}
            </div>
          </Section>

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
