import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
  type QuestionnaireAnswers,
  type QuestionnaireItemConfig,
} from './Questionnaire';

function SingleForm({
  multiple,
  onSubmit,
}: {
  multiple: boolean;
  onSubmit: (answers: QuestionnaireAnswers) => void;
}) {
  const items: QuestionnaireItemConfig[] = [
    {
      name: 'stack',
      prompt: 'Стек',
      multiple,
      choices: [
        { value: 'react', label: 'React' },
        { value: 'vue', label: 'Vue' },
      ],
    },
  ];

  return (
    <Questionnaire items={items} onSubmit={onSubmit}>
      <QuestionnaireItem name="stack">
        <QuestionnaireTitle>Стек</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="react">React</QuestionnaireChoice>
          <QuestionnaireChoice value="vue">Vue</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireInput label="Свой вариант" />
        <QuestionnaireActions>
          <QuestionnaireSubmit />
        </QuestionnaireActions>
      </QuestionnaireItem>
    </Questionnaire>
  );
}

const items: QuestionnaireItemConfig[] = [
  {
    name: 'topic',
    prompt: 'Тема',
    choices: [
      { value: 'java', label: 'Java' },
      { value: 'go', label: 'Go' },
    ],
  },
  {
    name: 'depth',
    prompt: 'Глубина',
    choices: [
      { value: 'short', label: 'Коротко' },
      { value: 'deep', label: 'Подробно' },
    ],
  },
];

function renderQuestionnaire(onSubmit = vi.fn()) {
  render(
    <Questionnaire items={items} onSubmit={onSubmit}>
      <QuestionnaireProgress />
      <QuestionnaireItem name="topic">
        <QuestionnaireTitle>Тема</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="java">Java</QuestionnaireChoice>
          <QuestionnaireChoice value="go">Go</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="depth">
        <QuestionnaireTitle>Глубина</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="short">Коротко</QuestionnaireChoice>
          <QuestionnaireChoice value="deep">Подробно</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>
  );
  return onSubmit;
}

describe('Questionnaire', () => {
  it('keeps selected choices when a custom answer is typed for a multiple item', () => {
    const onSubmit = vi.fn();
    render(<SingleForm multiple onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'React' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Vue' }));
    fireEvent.change(screen.getByLabelText('Свой вариант'), { target: { value: 'Svelte' } });
    fireEvent.click(screen.getByRole('button', { name: 'Отправить' }));

    expect(onSubmit).toHaveBeenCalledWith({ stack: ['react', 'vue', 'Svelte'] });
  });

  it('replaces a single choice with the custom answer', () => {
    const onSubmit = vi.fn();
    render(<SingleForm multiple={false} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('radio', { name: 'React' }));
    fireEvent.change(screen.getByLabelText('Свой вариант'), { target: { value: 'Svelte' } });
    fireEvent.click(screen.getByRole('button', { name: 'Отправить' }));

    expect(onSubmit).toHaveBeenCalledWith({ stack: 'Svelte' });
  });

  it('сохраняет свой вариант при клике по чипу множественного вопроса', () => {
    const onSubmit = vi.fn();
    render(<SingleForm multiple onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'React' }));
    fireEvent.change(screen.getByLabelText('Свой вариант'), { target: { value: 'Svelte' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Vue' }));
    fireEvent.click(screen.getByRole('button', { name: 'Отправить' }));

    expect(onSubmit).toHaveBeenCalledWith({ stack: ['react', 'vue', 'Svelte'] });
  });

  it('связывает ошибку обязательного вопроса с группой', () => {
    const required: QuestionnaireItemConfig[] = [
      {
        name: 'topic',
        prompt: 'Тема',
        required: true,
        choices: [{ value: 'java', label: 'Java' }],
      },
    ];

    render(
      <Questionnaire items={required} onSubmit={vi.fn()}>
        <QuestionnaireItem name="topic">
          <QuestionnaireTitle>Тема</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="java">Java</QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
          <QuestionnaireActions>
            <QuestionnaireSubmit />
          </QuestionnaireActions>
        </QuestionnaireItem>
      </Questionnaire>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Отправить' }));

    const group = screen.getByRole('group', { name: 'Тема' });
    const alert = screen.getByRole('alert');

    expect(group.getAttribute('aria-required')).toBe('true');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.getAttribute('aria-describedby')).toBe(alert.id);
  });

  it('не показывает шаг прогресса для пустого списка вопросов', () => {
    render(
      <Questionnaire items={[]} onSubmit={vi.fn()}>
        <QuestionnaireProgress />
      </Questionnaire>
    );

    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByText(/Вопрос/)).toBeNull();
  });

  it('берёт name из своего вопроса, а не из активного', () => {
    const { container } = render(
      <Questionnaire items={items} onSubmit={vi.fn()}>
        <QuestionnaireItem name="topic">
          <QuestionnaireChoice value="java">Java</QuestionnaireChoice>
          <QuestionnaireChoice value="go">Go</QuestionnaireChoice>
        </QuestionnaireItem>
        <QuestionnaireItem name="depth">
          <QuestionnaireChoice value="short">Коротко</QuestionnaireChoice>
          <QuestionnaireChoice value="deep">Подробно</QuestionnaireChoice>
        </QuestionnaireItem>
      </Questionnaire>
    );

    const radios = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    const names = (question: string) =>
      radios.filter((input) => input.name === question).map((input) => input.value);

    expect(names('topic')).toEqual(['java', 'go']);
    expect(names('depth')).toEqual(['short', 'deep']);
  });

  it('пишет ответ во втором вопросе в его собственный ключ', () => {
    const onSubmit = renderQuestionnaire();

    fireEvent.click(screen.getByRole('button', { name: 'Далее' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Подробно' }));
    fireEvent.click(screen.getByRole('button', { name: 'Отправить' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ depth: 'deep' });
  });

  it('держит прогресс в диапазоне 0..total с текущим шагом', () => {
    renderQuestionnaire();
    const progress = screen.getByRole('progressbar');

    expect(progress.getAttribute('aria-valuemin')).toBe('0');
    expect(progress.getAttribute('aria-valuemax')).toBe('2');
    expect(progress.getAttribute('aria-valuenow')).toBe('1');
  });
});
