import { useState } from 'react';
import { Avatar } from '../ui/avatar';
import { Badge, type BadgeTone } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { DatePicker } from '../ui/date-picker';
import { DescriptionList } from '../ui/description-list';
import { Grid } from '../ui/grid';
import { Stack } from '../ui/stack';
import { Table, type TableColumn, type TableFilters, type TableSort } from '../ui/table';
import { Callout } from '../ui/callout';
import { Heading } from '../ui/heading';
import { Text } from '../ui/text';

interface Hypothesis {
  id: string;
  hypothesis: string;
  signal: string;
  status: string;
  tone: BadgeTone;
}

const hypotheses: Hypothesis[] = [
  {
    id: 'cache',
    hypothesis: 'Гонка в кэше',
    signal: 'concurrent map writes',
    status: 'Подтверждена',
    tone: 'error',
  },
  {
    id: 'pool',
    hypothesis: 'Пул соединений',
    signal: 'p99 2,4 с без 5xx',
    status: 'Отклонена',
    tone: 'neutral',
  },
  {
    id: 'rate-limit',
    hypothesis: 'Лимит партнёра',
    signal: 'ошибки только /search',
    status: 'Проверяется',
    tone: 'warning',
  },
  {
    id: 'memory',
    hypothesis: 'OOM после кэша',
    signal: 'RSS 7,9 ГБ без падений',
    status: 'Отклонена',
    tone: 'neutral',
  },
];

const hypothesisColumns: TableColumn<Hypothesis>[] = [
  {
    id: 'hypothesis',
    kind: 'value',
    header: 'Гипотеза',
    value: (row) => row.hypothesis,
    filterable: true,
  },
  {
    id: 'signal',
    kind: 'value',
    header: 'Сигнал',
    value: (row) => row.signal,
    filterable: true,
  },
  {
    id: 'status',
    kind: 'node',
    header: 'Статус',
    cell: (row) => <Badge tone={row.tone}>{row.status}</Badge>,
  },
];

const ownerOptions = [
  { value: 'sokolov', label: 'Максим Соколов' },
  { value: 'lebedeva', label: 'Ирина Лебедева' },
  { value: 'platform', label: 'Смена platform' },
];

const windowOptions = [
  { value: 'today', label: 'Сегодня, 18:00' },
  { value: 'tomorrow', label: 'Завтра, 10:00' },
  { value: 'after-freeze', label: 'После код-фриза' },
];

const incidentFacts = [
  { label: 'Сервис', value: 'orders-api' },
  { label: 'Релиз', value: '2.14.0, 14:21' },
  { label: 'Первый сбой', value: '14:27' },
  { label: 'Доля 5xx', value: '3,1% при 1 240 rps' },
  { label: 'Откат', value: '14:39, снова 0,02%' },
  { label: 'Потери', value: '1 861 отклонённый заказ' },
];

export function A2uiResponse() {
  const [filters, setFilters] = useState<TableFilters>({});
  const [sort, setSort] = useState<TableSort | null>({ columnId: 'hypothesis', direction: 'asc' });
  const [owner, setOwner] = useState('sokolov');
  const [deployWindow, setDeployWindow] = useState('today');
  const [raceCheck, setRaceCheck] = useState(true);
  const [approved, setApproved] = useState(false);

  return (
    <Stack gap="5">
      <Stack direction="row" gap="3" align="center" wrap>
        <Avatar initials="МС" />
        <Stack gap="1">
          <Heading level={3}>Инцидент 2.14: гонка в кэше заказов</Heading>
          <Text size="s" tone="secondary">
            orders-api · Go 1.23 · дежурный Максим Соколов
          </Text>
        </Stack>
        <Badge tone="error">P1</Badge>
      </Stack>

      <Callout tone="error" title="Причина: запись в общий map без блокировки">
        <Text size="s">
          При промахе OrderCache.Get кладёт результат в общий map, а мьютекс берёт только на чтение.
          На 1 240 rps это 3,1% ответов с 500 — около 38 ошибок в секунду. Откат 2.14 вернул 0,02%,
          значит виноват код релиза, а не нагрузка.
        </Text>
      </Callout>

      <DescriptionList columns={3} items={incidentFacts} />

      <Stack gap="2">
        <Stack direction="row" justify="between" align="baseline" gap="3" wrap>
          <Text as="span" size="s" weight="medium">
            Бюджет ошибок за сутки
          </Text>
          <Text as="span" size="s" tone="secondary">
            израсходовано 62% из 0,1% SLO
          </Text>
        </Stack>
        <Progress value={62} label="Бюджет ошибок израсходован на 62%" />
      </Stack>

      <Stack gap="2">
        <Text as="span" size="s" weight="medium">
          Гипотезы дежурного
        </Text>
        <Table
          columns={hypothesisColumns}
          rows={hypotheses}
          rowKey={(row) => row.id}
          density="s"
          caption="Что проверяли и чем закончилось"
          filters={filters}
          onFiltersChange={setFilters}
          sort={sort}
          onSortChange={setSort}
        />
      </Stack>

      <Card>
        <CardBody>
          <Stack gap="4">
            <CardHeader>
              <Stack gap="1">
                <CardTitle as="h4">Что меняем в 2.14.1</CardTitle>
                <Text size="s" tone="secondary">
                  Блокировка записи в кэш, тест на гонку и контрольный замер доли 5xx.
                </Text>
              </Stack>
              <Badge tone="accent">Fix</Badge>
            </CardHeader>

            <Grid columns={2} gap="3">
              <Input label="Ветка" defaultValue="fix/orders-cache-lock" />
              <Input label="Тикет" defaultValue="ORD-2417" />
            </Grid>

            <Grid columns={2} gap="3">
              <Select label="Владелец" value={owner} onChange={setOwner} options={ownerOptions} />
              <Select
                label="Окно деплоя"
                value={deployWindow}
                onChange={setDeployWindow}
                options={windowOptions}
              />
            </Grid>

            <Stack gap="1">
              <Text as="span" size="s" tone="secondary">
                Контрольный замер
              </Text>
              <DatePicker placeholder="Когда проверить 5xx" aria-label="Дата контрольного замера" />
            </Stack>

            <Stack gap="3">
              <Text as="span" size="s" weight="medium">
                Проверки перед выкладкой
              </Text>
              <Stack direction="row" gap="6" wrap>
                <Checkbox
                  label="Тест на гонку в CI"
                  checked={raceCheck}
                  onChange={(event) => setRaceCheck(event.target.checked)}
                />
                <Checkbox label="Нагрузочный прогон 30 минут" defaultChecked />
                <Checkbox label="Алерт на 5xx в дашборде" defaultChecked />
              </Stack>
            </Stack>
          </Stack>
        </CardBody>
        <CardFooter>
          <Stack gap="3">
            <Stack direction="row" gap="2" wrap>
              <Button onClick={() => setApproved(true)} disabled={approved}>
                Согласовать план
              </Button>
              <Button variant="secondary">Открыть ветку</Button>
              <Button variant="ghost">Отложить до утра</Button>
            </Stack>
            {approved && (
              <Callout tone="success" title="План согласован">
                <Text size="s">
                  2.14.1 уедет в 18:00, замер 5xx — через 24 часа. Если доля ошибок не вернётся к
                  0,02%, откатываем и разбираем лог повторно.
                </Text>
              </Callout>
            )}
          </Stack>
        </CardFooter>
      </Card>
    </Stack>
  );
}
