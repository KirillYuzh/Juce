import { Avatar } from '../../components/ui/avatar';
import { Badge } from '../../components/ui/badge';
import { Text } from '../../components/ui/text';
import { cn } from '../../lib/cn';

export interface LeaderboardRow {
  rank: number;
  label: string;
  avatar?: string;
  parent?: string;
  score: number;
  delta?: number;
  secondary?: number;
  tertiary?: number;
  isNew?: boolean;
}

export interface LeaderboardProps {
  rows: LeaderboardRow[];
}

const LABELS = {
  rank: '#',
  participant: 'Участник',
  score: 'Баллы',
  secondary: 'Публикации',
  tertiary: 'Просмотры',
  new: 'Новый',
} as const;

const PODIUM: Record<number, string> = {
  1: 'from-gold to-gold-soft',
  2: 'from-silver to-silver-soft',
  3: 'from-bronze to-bronze-soft',
};

const HEAD_CLASS =
  'px-3 py-2 text-left text-xs font-medium whitespace-nowrap text-subtle-foreground';
const HEAD_NUM_CLASS =
  'px-3 py-2 text-right text-xs font-medium whitespace-nowrap text-subtle-foreground';
const CELL_CLASS = 'px-3 py-2 align-middle';
const CELL_NUM_CLASS = 'px-3 py-2 text-right align-middle tabular-nums';

const formatNumber = (value: number) => value.toLocaleString('ru-RU').replace(/\u00a0/g, ' ');

const initialsOf = (label: string) =>
  label
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

const rankBadge = (rank: number) => {
  const podium = PODIUM[rank];
  if (!podium) {
    return (
      <span className="inline-flex w-6 justify-center text-subtle-foreground tabular-nums">
        {rank}
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex size-6 items-center justify-center rounded-xs bg-linear-to-br text-xs font-semibold text-black tabular-nums',
        podium
      )}
    >
      {rank}
    </span>
  );
};

export function Leaderboard({ rows }: LeaderboardProps) {
  const hasSecondary = rows.some((row) => row.secondary !== undefined);
  const hasTertiary = rows.some((row) => row.tertiary !== undefined);
  const hasDelta = rows.some((row) => row.delta !== undefined);

  return (
    <table data-slot="leaderboard" className="w-full border-collapse text-m text-foreground">
      <thead>
        <tr className="border-b border-border">
          <th scope="col" className={cn(HEAD_CLASS, 'w-12')}>
            {LABELS.rank}
          </th>
          <th scope="col" className={HEAD_CLASS}>
            {LABELS.participant}
          </th>
          <th scope="col" className={HEAD_NUM_CLASS}>
            <span className="inline-flex items-center gap-1">
              {LABELS.score}
              {hasDelta && (
                <Text as="span" size="xs" tone="tertiary">
                  ↓
                </Text>
              )}
            </span>
          </th>
          {hasSecondary && (
            <th scope="col" className={HEAD_NUM_CLASS}>
              {LABELS.secondary}
            </th>
          )}
          {hasTertiary && (
            <th scope="col" className={HEAD_NUM_CLASS}>
              {LABELS.tertiary}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={`${row.rank}-${row.label}`}
            className="border-b border-border last:border-b-0 hover:bg-option-hover"
          >
            <td className={CELL_CLASS}>{rankBadge(row.rank)}</td>
            <td className={CELL_CLASS}>
              <span className="flex min-w-0 items-center gap-3">
                <Avatar
                  src={row.avatar}
                  alt={row.label}
                  initials={initialsOf(row.label)}
                  size="s"
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground">
                    {row.label}
                    {row.isNew && <Badge tone="accent">{LABELS.new}</Badge>}
                  </span>
                  {row.parent && (
                    <Text as="span" size="xs" tone="tertiary">
                      {row.parent}
                    </Text>
                  )}
                </span>
              </span>
            </td>
            <td className={CELL_NUM_CLASS}>
              {row.delta !== undefined && (
                <Text
                  as="span"
                  size="xs"
                  className={cn(
                    'me-2 tabular-nums',
                    row.delta > 0 && 'text-success',
                    row.delta < 0 && 'text-error'
                  )}
                >
                  {row.delta > 0 ? `+${row.delta}` : row.delta}
                </Text>
              )}
              <Text as="span" weight="semibold" className="tabular-nums">
                {row.score}
              </Text>
            </td>
            {hasSecondary && (
              <td className={CELL_NUM_CLASS}>
                {row.secondary !== undefined ? formatNumber(row.secondary) : '—'}
              </td>
            )}
            {hasTertiary && (
              <td className={cn(CELL_NUM_CLASS, 'text-muted-foreground')}>
                {row.tertiary !== undefined ? formatNumber(row.tertiary) : '—'}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
