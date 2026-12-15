import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './checkbox';
import { ChipSelect } from './chip-select';
import { FileUpload } from './file-upload';
import { Input } from './input';
import { Radio } from './radio';
import { Select } from './select';
import { Switch } from './switch';
import { Textarea } from './textarea';

const meta: Meta = {
  title: 'Primitives/Forms',
};

export default meta;
type Story = StoryObj;

const column = { display: 'flex', flexDirection: 'column' as const, gap: 16, width: 400 };

export const Inputs: Story = {
  render: () => (
    <div style={column}>
      <Input variant="default" placeholder="Имя пользователя (обычное поле)" required />
      <Input variant="floating" placeholder="Имя пользователя (уезжающий текст)" required />
      <Input variant="default" placeholder="Telegram" />
      <Input variant="floating" placeholder="Электронная почта" />
      <Input
        variant="default"
        placeholder="Промокод курса"
        error="Такого промокода нет или он истёк"
        defaultValue="JUCE2026"
      />
      <Input
        variant="floating"
        label="Промокод курса"
        hint="Подпись уезжает вверх при фокусе и заполнении"
        defaultValue="JUCE2026"
      />
    </div>
  ),
};

export const WithLabels: Story = {
  name: 'Labels',
  render: () => (
    <div style={column}>
      <Input label="Почта" placeholder="you@example.com" required />
      <Textarea label="Комментарий" placeholder="Что уже пробовали?" rows={3} />
    </div>
  ),
};

export const InputSizes: Story = {
  name: 'Field sizes',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 640 }}>
      {(['l', 'm', 's'] as const).map((size) => (
        <div
          key={size}
          style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}
        >
          <Input size={size} variant="default" placeholder={`Input ${size}`} required />
          <Input size={size} variant="floating" placeholder={`Input ${size} floating`} />
          <Select
            size={size}
            aria-label={`Select ${size}`}
            defaultValue="a"
            options={[
              { value: 'a', label: `Select ${size}` },
              { value: 'b', label: 'Второй вариант' },
            ]}
          />
          <Textarea size={size} rows={2} placeholder={`Textarea ${size}`} />
        </div>
      ))}
    </div>
  ),
};

export const ChoiceSizes: Story = {
  name: 'Choice sizes',
  render: () => (
    <div style={column}>
      {(['l', 'm', 's'] as const).map((size) => (
        <div key={size} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Checkbox size={size} label={`Checkbox ${size}`} defaultChecked />
          <Radio size={size} label={`Radio ${size}`} name={`radio-${size}`} defaultChecked />
          <Switch size={size} label={`Switch ${size}`} defaultChecked />
        </div>
      ))}
    </div>
  ),
};

export const ChipSizes: Story = {
  name: 'Chip sizes',
  render: () => <ChipSizeDemo />,
};

function ChipSizeDemo() {
  const [value, setValue] = useState(['java']);
  const options = [
    { value: 'java', label: 'Java' },
    { value: 'go', label: 'Go' },
    { value: 'sql', label: 'SQL' },
  ];
  return (
    <div style={column}>
      {(['l', 'm', 's'] as const).map((size) => (
        <ChipSelect
          key={size}
          size={size}
          options={options}
          value={value}
          onChange={setValue}
          aria-label={`Навыки ${size}`}
        />
      ))}
    </div>
  );
}

export const UploadSizes: Story = {
  name: 'Upload sizes',
  render: () => (
    <div style={column}>
      {(['l', 'm', 's'] as const).map((size) => (
        <FileUpload key={size} size={size} label={`Загрузка ${size}`} onFiles={() => {}} />
      ))}
    </div>
  ),
};

export const InputValues: Story = {
  name: 'Input values',
  render: () => (
    <div style={column}>
      <Input
        size="l"
        variant="default"
        placeholder="l — 56px"
        defaultValue="gpqy — 56px"
        required
      />
      <Input size="l" variant="floating" placeholder="l floating" defaultValue="gpqy — 56px" />
      <Input size="m" variant="default" placeholder="m — 52px" defaultValue="gpqy — 52px" />
      <Input size="m" variant="floating" placeholder="m floating" defaultValue="gpqy — 52px" />
      <Input size="s" variant="default" placeholder="s — 44px" defaultValue="gpqy — 44px" />
      <Input size="s" variant="floating" placeholder="s floating" defaultValue="gpqy — 44px" />
    </div>
  ),
};

export const Narrow: Story = {
  name: 'Narrow container',
  render: () => (
    <div style={{ ...column, width: 180 }}>
      <Input placeholder="Длинный placeholder в узком поле" />
      <Input size="s" placeholder="Узкое поле с suffix" suffixSlot="₽" />
    </div>
  ),
};

export const Textareas: Story = {
  render: () => (
    <div style={column}>
      <Textarea placeholder="Комментарий" />
    </div>
  ),
};

export const Selects: Story = {
  render: () => (
    <div style={column}>
      <Select
        aria-label="Язык разбора"
        options={[
          { value: 'all', label: 'Выберите язык (доступно четыре)' },
          { value: 'java', label: 'Java' },
          { value: 'go', label: 'Go' },
          { value: 'python', label: 'Python' },
        ]}
      />
      <Select
        aria-label="Формат объяснения"
        options={[
          { value: 'short', label: 'Кратко' },
          { value: 'deep', label: 'Подробно' },
          { value: 'code', label: 'С примерами кода' },
        ]}
      />
    </div>
  ),
};

const directions = [
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'math', label: 'Математика' },
  { value: 'algorithms', label: 'Алгоритмы' },
  { value: 'databases', label: 'Базы данных' },
  { value: 'frontend', label: 'Фронтенд' },
];

function ChipSelectDemo() {
  const [value, setValue] = useState(['go']);
  return (
    <div style={column}>
      <ChipSelect
        label="Направления"
        options={directions}
        value={value}
        onChange={setValue}
        hint="Можно выбрать несколько"
      />
    </div>
  );
}

export const MultipleChoice: Story = {
  name: 'Multiple choice',
  render: () => <ChipSelectDemo />,
  parameters: {
    docs: {
      source: {
        code: `<ChipSelect
  label="Направления"
  options={directions}
  value={value}
  onChange={setValue}
  hint="Можно выбрать несколько"
/>`,
      },
    },
  },
};

export const Checkboxes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Checkbox label="Присылать разборы по Java и Go" />
      <Checkbox label="Отмеченный пункт" defaultChecked />
      <Checkbox label="Недоступный пункт" disabled />
    </div>
  ),
};

export const Radios: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Radio name="experience" label="Да" defaultChecked />
      <Radio name="experience" label="Нет" />
      <Radio name="experience" label="Недоступно" disabled />
    </div>
  ),
};

export const Switches: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Switch label="Уведомления о новых разборах" defaultChecked />
      <Switch label="Напоминания о дедлайнах" />
    </div>
  ),
};

const submit = (event: FormEvent<HTMLFormElement>) => event.preventDefault();

export const WholeForm: Story = {
  render: () => (
    <form style={{ ...column, gap: 12 }} onSubmit={submit}>
      <Input placeholder="Имя пользователя" required />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Input placeholder="Telegram" required />
        <Input placeholder="Электронная почта" type="email" />
      </div>
      <Input placeholder="Дата старта курса" required />
      <Select
        aria-label="Язык разбора"
        options={[
          { value: 'all', label: 'Выберите язык (доступно четыре)' },
          { value: 'java', label: 'Java' },
        ]}
      />
      <Checkbox label="Соглашаюсь получать разборы задач и новости платформы" />
    </form>
  ),
};
