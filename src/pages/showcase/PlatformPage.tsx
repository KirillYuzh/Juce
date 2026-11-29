import { useState } from 'react';
import { Header } from '../../components/blocks/Header';
import { Footer } from '../../components/blocks/Footer';
import { homeNav } from '../../data/home';
import { Breadcrumbs, Page, PageHeader } from '../../components/ui/Page';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Display';
import { Heading, Text, Callout } from '../../components/ui/Typography';
import {
  Card,
  CardAction,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/Card';
import { Stack } from '../../components/ui/Layout';
import { Section } from '../../components/ui/Section';
import { DescriptionList } from '../../components/ui/DescriptionList';
import { ToastProvider, useToast } from '../../components/ui/Toast';
import { useThemeTokens } from '../../lib/use-theme-tokens';
import SideRays from '../../patterns/using-other-libs/react-bits/backgrounds/SideRays/SideRays';
import { PlatformGraph } from './PlatformGraph';
import styles from './PlatformPage.module.css';

const stats = [
  { value: '1,2 млн', label: 'разборов в базе', hint: 'Java, Go, SQL и TypeScript' },
  { value: '94%', label: 'ответов с цитатой', hint: 'ссылка на файл и строку' },
  { value: '38 мс', label: 'медиана поиска', hint: 'BM25 и вектор в одном индексе' },
  { value: '6', label: 'языков и нотаций', hint: 'включая ER и sequence' },
];

const stages = [
  { label: 'Запрос', value: 'Вопрос, репозиторий и ветка' },
  { label: 'Поиск', value: 'Лексика и вектор по одному индексу' },
  { label: 'Контекст', value: 'Граф зависимостей и история правок' },
  { label: 'Проверка', value: 'Ссылки, тесты и цитаты до отправки' },
];

const interop = [
  {
    badge: '@xyflow/react',
    title: 'Граф контекста',
    text: 'Узлы и рёбра собираются из токенов темы: getComputedStyle отдаёт цвета, шрифт и радиус, а смена data-theme пересобирает сцену заново.',
  },
  {
    badge: 'react-bits',
    title: 'Фон сцены',
    text: 'SideRays рисует лучи на canvas и не понимает var(), поэтому роли --tb-bg, --tb-accent и --tb-text-primary разрешаются в hex хуком useThemeTokens.',
  },
  {
    badge: 'X6 · JointJS',
    title: 'Схемы и диаграммы',
    text: 'Тяжёлые схемы на X6 и JointJS показываются рядом с примитивами кита — без обёрток в components, прямо в слое patterns.',
  },
];

const pageValues = [
  {
    title: 'Один словарь цвета',
    text: 'Страница не знает, светлая тема или тёмная: все роли приходят из --tb-*. Проверяется линтером CSS.',
  },
  {
    title: 'Текст поверх фона',
    text: 'Между canvas и контентом лежит скрим из --tb-bg. Контраст держится на любой теме, включая тёмные пресеты.',
  },
  {
    title: 'Интерактив без магии',
    text: 'Граф можно тащить, масштабировать и складывать в миникарту — это штатное поведение React Flow, а не самодельный canvas.',
  },
];

function Platform() {
  const { toast } = useToast();
  const [host, setHost] = useState<HTMLElement | null>(null);
  const { accent, text, dark } = useThemeTokens(host);

  return (
    <div className={styles.page}>
      <Header nav={homeNav} />

      <main>
        <section ref={setHost} className={styles.hero}>
          <div className={styles.heroBackdrop} aria-hidden="true">
            {accent && text ? (
              <SideRays
                rayColor1={accent}
                rayColor2={text}
                lightMode={!dark}
                origin="right"
                intensity={2.1}
                opacity={0.85}
              />
            ) : null}
          </div>
          <div className={styles.scrim} aria-hidden="true" />
          <div className={styles.heroContent}>
            <Page>
              <PageHeader
                breadcrumbs={
                  <Breadcrumbs items={[{ label: 'Продукт', href: '#' }, { label: 'Платформа' }]} />
                }
                title="Платформа, где видно весь путь ответа"
                description="Граф контекста, поиск по коду и проверка ссылок — на одном экране. Кит отвечает за интерфейс, сторонние библиотеки — за сцену и графы."
                actions={
                  <>
                    <Button
                      size="m"
                      iconRight="arrowRight"
                      onClick={() =>
                        toast({
                          title: 'Кабинет открыт',
                          description: 'Демо-пространство «Вектор» доступно в этой вкладке',
                          tone: 'success',
                        })
                      }
                    >
                      Открыть кабинет
                    </Button>
                    <Button variant="secondary" size="m" href="#/assistant">
                      Документация
                    </Button>
                  </>
                }
              />
            </Page>
          </div>
        </section>

        <div className={styles.content}>
          <div className="tb-container">
            <div className={styles.stats}>
              {stats.map((stat) => (
                <Card key={stat.label}>
                  <CardBody>
                    <Heading level={3}>{stat.value}</Heading>
                    <Text as="p" weight="medium">
                      {stat.label}
                    </Text>
                    <Text as="p" size="s" tone="tertiary">
                      {stat.hint}
                    </Text>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>

          <div className="tb-container">
            <Section
              title="Конвейер ответа"
              description="Каждый шаг виден: от роутера до проверки ссылок. Граф собран на @xyflow/react и берёт цвета из темы."
            >
              <div className={styles.flowLayout}>
                <Card className={styles.flowCard}>
                  <CardBody>
                    <PlatformGraph />
                  </CardBody>
                </Card>

                <div className={styles.flowSide}>
                  <Card>
                    <CardBody>
                      <CardTitle as="h3">Что происходит внутри</CardTitle>
                      <DescriptionList items={stages} />
                    </CardBody>
                  </Card>

                  <Callout tone="success" title="Ни одного литерального цвета">
                    Граф пересобирается при смене data-theme. Цвета узлов, рёбер и миникарты
                    читаются через getComputedStyle, литералы в атрибутах SVG не используются.
                  </Callout>

                  <Card>
                    <CardBody>
                      <CardTitle as="h3">Контракт сцены</CardTitle>
                      <Text as="p" size="s" tone="secondary">
                        Фон и скрим держат текст читаемым на любой теме. Canvas получает hex, а не
                        var(), поэтому роли разрешает useThemeTokens.
                      </Text>
                      <Button variant="secondary" size="s" iconRight="arrowRight" href="#">
                        Посмотреть исходник
                      </Button>
                    </CardBody>
                  </Card>
                </div>
              </div>
            </Section>
          </div>

          <div className="tb-container">
            <Section
              title="Сторонние библиотеки рядом с китом"
              description="Вендорные сцены живут в слое patterns и вызываются напрямую. Кит даёт токены, типографику и компоненты вокруг."
            >
              <div className={styles.interop}>
                {interop.map((item) => (
                  <Card key={item.title}>
                    <CardBody>
                      <CardHeader>
                        <CardTitle as="h3">{item.title}</CardTitle>
                        <CardAction>
                          <Badge tone="accent">{item.badge}</Badge>
                        </CardAction>
                      </CardHeader>
                      <CardDescription>{item.text}</CardDescription>
                      <Button variant="outline" size="s" href="#" iconRight="arrowRight">
                        Открыть пример
                      </Button>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </Section>
          </div>

          <div className="tb-container">
            <Section
              title="Что держит страницу"
              description="Три правила, по которым собран этот экран и которые проверяются автоматически."
            >
              <div className={styles.values}>
                {pageValues.map((value) => (
                  <Card key={value.title} tone="secondary">
                    <CardBody>
                      <CardTitle as="h3">{value.title}</CardTitle>
                      <Text as="p" size="s" tone="secondary">
                        {value.text}
                      </Text>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </Section>
          </div>

          <div className="tb-container">
            <Card tone="inverse" density="l">
              <CardBody>
                <Stack gap="4">
                  <Heading level={2}>Соберите свой экран из тех же примитивов</Heading>
                  <CardDescription>
                    Заголовок, крошки, карточки, таблица и граф — обычные компоненты кита. Страница
                    нужна только для сценария и данных.
                  </CardDescription>
                  <Stack direction="row" gap="3" wrap>
                    <Button
                      variant="white"
                      size="m"
                      onClick={() =>
                        toast({
                          title: 'Заявка отправлена',
                          description: 'Мы ответим в течение рабочего дня',
                          tone: 'neutral',
                        })
                      }
                    >
                      Запросить доступ
                    </Button>
                    <Button variant="secondary" size="m" href="#/assistant">
                      Открыть ассистента
                    </Button>
                  </Stack>
                </Stack>
              </CardBody>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export function PlatformPage() {
  return (
    <ToastProvider>
      <Platform />
    </ToastProvider>
  );
}
