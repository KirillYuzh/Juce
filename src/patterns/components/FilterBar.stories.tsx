import type { Meta, StoryObj } from '@storybook/react-vite';

import { FilterBar } from './FilterBar';
import type { FilterBarField } from './FilterBar';
import { useFilterBar, type FilterBarOption } from './filter-bar-state';

const fields: FilterBarField[] = [
  {
    key: 'type',
    label: 'Тип',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'article', label: 'Статья' },
      { value: 'report', label: 'Доклад' },
    ],
  },
  {
    key: 'status',
    label: 'Проверка',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'verified', label: 'Подтверждено' },
      { value: 'pending', label: 'На проверке' },
    ],
  },
  {
    key: 'year',
    label: 'Год',
    options: [
      { value: 'all', label: 'Все' },
      { value: '2025', label: '2025' },
      { value: '2024', label: '2024' },
    ],
  },
];

const sortOptions: FilterBarOption[] = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
  { value: 'popular', label: 'Популярные' },
];

const defaultValues = { status: 'verified', year: '2025' };

const SOURCE = `import { FilterBar, useFilterBar } from './FilterBar';

const fields = [
  {
    key: 'type',
    label: 'Тип',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'article', label: 'Статья' },
      { value: 'report', label: 'Доклад' },
    ],
  },
  {
    key: 'status',
    label: 'Проверка',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'verified', label: 'Подтверждено' },
      { value: 'pending', label: 'На проверке' },
    ],
  },
  {
    key: 'year',
    label: 'Год',
    options: [
      { value: 'all', label: 'Все' },
      { value: '2025', label: '2025' },
      { value: '2024', label: '2024' },
    ],
  },
];

const sortOptions = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
  { value: 'popular', label: 'Популярные' },
];

const defaultValues = { status: 'verified', year: '2025' };

export const Default = () => {
  const filterBar = useFilterBar({
    fields,
    defaultValues,
    sortOptions,
    defaultSort: 'newest',
  });

  return (
    <div style={{ width: 720 }}>
      <FilterBar
        fields={fields}
        values={filterBar.values}
        onChange={filterBar.setFilter}
        sortOptions={sortOptions}
        sortValue={filterBar.sort}
        defaultSortValue="newest"
        onSortChange={filterBar.setSort}
        onReset={filterBar.reset}
      />
    </div>
  );
};`;

const WITHOUT_SORT_SOURCE = `import { FilterBar, useFilterBar } from './FilterBar';

const fields = [
  {
    key: 'type',
    label: 'Тип',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'article', label: 'Статья' },
      { value: 'report', label: 'Доклад' },
    ],
  },
  {
    key: 'status',
    label: 'Проверка',
    options: [
      { value: 'all', label: 'Все' },
      { value: 'verified', label: 'Подтверждено' },
      { value: 'pending', label: 'На проверке' },
    ],
  },
  {
    key: 'year',
    label: 'Год',
    options: [
      { value: 'all', label: 'Все' },
      { value: '2025', label: '2025' },
      { value: '2024', label: '2024' },
    ],
  },
];

const defaultValues = { status: 'verified', year: '2025' };

export const WithoutSort = () => {
  const filterBar = useFilterBar({ fields, defaultValues });

  return (
    <div style={{ width: 720 }}>
      <FilterBar
        fields={fields}
        values={filterBar.values}
        onChange={filterBar.setFilter}
        onReset={filterBar.reset}
      />
    </div>
  );
};`;

const meta = {
  title: 'Blocks/FilterBar',
  component: FilterBar,
  args: { fields },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { docs: { source: { code: SOURCE } } },
  render: function Render(args) {
    const filterBar = useFilterBar({
      fields,
      defaultValues,
      sortOptions,
      defaultSort: 'newest',
    });

    return (
      <div style={{ width: 720 }}>
        <FilterBar
          {...args}
          values={filterBar.values}
          onChange={filterBar.setFilter}
          sortOptions={sortOptions}
          sortValue={filterBar.sort}
          defaultSortValue="newest"
          onSortChange={filterBar.setSort}
          onReset={filterBar.reset}
        />
      </div>
    );
  },
};

export const WithoutSort: Story = {
  name: 'Without sort',
  parameters: { docs: { source: { code: WITHOUT_SORT_SOURCE } } },
  render: function Render(args) {
    const filterBar = useFilterBar({ fields, defaultValues });

    return (
      <div style={{ width: 720 }}>
        <FilterBar
          {...args}
          values={filterBar.values}
          onChange={filterBar.setFilter}
          onReset={filterBar.reset}
        />
      </div>
    );
  },
};
