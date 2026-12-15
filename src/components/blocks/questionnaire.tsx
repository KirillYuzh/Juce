import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../ui/button';
import { Icon } from '../ui/icon';
import { useDomId } from '../../lib/use-id';
import { clamp } from '../../lib/clamp';
import { useLabels } from '../../lib/labels';

export type QuestionnaireAnswers = Record<string, string | string[]>;

export interface QuestionnaireChoiceConfig {
  value: string;
  label: string;
  description?: string;
}

export interface QuestionnaireItemConfig {
  name: string;
  prompt: string;
  description?: string;
  required?: boolean;
  multiple?: boolean;
  choices?: QuestionnaireChoiceConfig[];
  input?: { label: string; placeholder?: string };
}

interface QuestionnaireContextValue {
  items: readonly QuestionnaireItemConfig[];
  index: number;
  answers: QuestionnaireAnswers;
  error: string | null;
  errorId: string;
  isFirst: boolean;
  isLast: boolean;
  active: QuestionnaireItemConfig | undefined;
  toggleChoice: (item: QuestionnaireItemConfig, value: string) => void;
  setInput: (item: QuestionnaireItemConfig, value: string) => void;
  goTo: (index: number) => void;
  next: () => void;
  previous: () => void;
  skip: () => void;
  submit: () => void;
}

const QuestionnaireContext = createContext<QuestionnaireContextValue | null>(null);
const QuestionnaireItemContext = createContext<QuestionnaireItemConfig | null>(null);
const ChoiceOrderContext = createContext(-1);

function useQuestionnaire(component: string): QuestionnaireContextValue {
  const context = useContext(QuestionnaireContext);
  if (!context) throw new Error(`${component} must be used inside <Questionnaire>`);
  return context;
}

const otherKey = (name: string) => `${name}__other`;

function answered(item: QuestionnaireItemConfig, answers: QuestionnaireAnswers) {
  const other = answers[otherKey(item.name)];
  if (typeof other === 'string' && other.trim()) return true;
  const value = answers[item.name];
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value && value.trim());
}

export interface QuestionnaireProps
  extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  items: readonly QuestionnaireItemConfig[];
  onSubmit: (answers: QuestionnaireAnswers) => void;
  defaultValues?: QuestionnaireAnswers;
  children: ReactNode;
}

export function Questionnaire({
  items,
  onSubmit,
  defaultValues,
  children,
  className,
  ...rest
}: QuestionnaireProps) {
  const labels = useLabels();
  const errorId = useDomId();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>(defaultValues ?? {});
  const [error, setError] = useState<string | null>(null);

  const active = items[index];
  const isFirst = index === 0;
  const isLast = index === items.length - 1;

  const goTo = (next: number) => {
    setError(null);
    setIndex(clamp(next, 0, items.length - 1));
  };

  const toggleChoice = (item: QuestionnaireItemConfig, value: string) => {
    setError(null);
    setAnswers((current) => {
      const next = { ...current };
      if (!item.multiple) {
        delete next[otherKey(item.name)];
        return { ...next, [item.name]: value };
      }
      const list = Array.isArray(current[item.name]) ? (current[item.name] as string[]) : [];
      const exists = list.includes(value);
      return {
        ...next,
        [item.name]: exists ? list.filter((entry) => entry !== value) : [...list, value],
      };
    });
  };

  const setInput = (item: QuestionnaireItemConfig, value: string) => {
    setError(null);
    setAnswers((current) => {
      const next = { ...current, [otherKey(item.name)]: value };
      if (value.trim() && !item.multiple) delete next[item.name];
      return next;
    });
  };

  const next = () => {
    if (!active) return;
    if (active.required && !answered(active, answers)) {
      setError(labels.answerRequired);
      return;
    }
    goTo(index + 1);
  };

  const submit = () => {
    const invalid = items.findIndex((item) => item.required && !answered(item, answers));
    if (invalid >= 0) {
      setIndex(invalid);
      setError(labels.answerRequired);
      return;
    }
    const result: QuestionnaireAnswers = {};
    items.forEach((item) => {
      const other = answers[otherKey(item.name)];
      const value = answers[item.name];
      if (typeof other === 'string' && other.trim()) {
        const selected = Array.isArray(value) ? value : [];
        result[item.name] = item.multiple ? [...selected, other.trim()] : other.trim();
        return;
      }
      if (Array.isArray(value)) {
        if (value.length) result[item.name] = value;
      } else if (value) {
        result[item.name] = value;
      }
    });
    onSubmit(result);
  };

  return (
    <QuestionnaireContext.Provider
      value={{
        items,
        index,
        answers,
        error,
        errorId,
        isFirst,
        isLast,
        active,
        toggleChoice,
        setInput,
        goTo,
        next,
        previous: () => goTo(index - 1),
        skip: () => goTo(index + 1),
        submit,
      }}
    >
      <form
        data-slot="questionnaire"
        className={cn(
          'flex flex-col gap-5 rounded-surface bg-surface p-6 inset-ring-1 inset-ring-border',
          className
        )}
        {...rest}
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          if (isLast) submit();
          else next();
        }}
      >
        {children}
      </form>
    </QuestionnaireContext.Provider>
  );
}

export function QuestionnaireProgress({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  const labels = useLabels();
  const { index, items } = useQuestionnaire('QuestionnaireProgress');
  if (!items.length) return null;
  const total = items.length;
  return (
    <div
      data-slot="questionnaire-progress"
      className={cn('flex flex-col gap-2', className)}
      {...rest}
    >
      <span className="font-text text-s leading-4.5 font-medium text-muted-foreground">
        {labels.questionnaireStep(Math.min(index + 1, total), total)}
      </span>
      <div
        data-slot="questionnaire-progress-track"
        className="h-1 overflow-hidden rounded-pill bg-subtle"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-label={labels.questionnaireProgress}
      >
        <span
          className="block h-full [border-radius:inherit] bg-primary transition-[width] duration-slow ease-standard"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

export interface QuestionnaireItemProps extends React.HTMLAttributes<HTMLFieldSetElement> {
  name: string;
  children: ReactNode;
}

export function QuestionnaireItem({ name, children, className, ...rest }: QuestionnaireItemProps) {
  const { items, index, error, errorId } = useQuestionnaire('QuestionnaireItem');
  const item = items.find((entry) => entry.name === name);
  const position = items.findIndex((entry) => entry.name === name);
  const isActive = position === index;
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (!isActive) return;
    const first = fieldsetRef.current?.querySelector<HTMLInputElement>('input');
    first?.focus({ preventScroll: true });
  }, [isActive]);

  return (
    <QuestionnaireItemContext.Provider value={item ?? null}>
      <fieldset
        ref={fieldsetRef}
        data-slot="questionnaire-item"
        className={cn(
          'm-0 min-w-0 flex-col gap-2 border-0 p-0',
          isActive ? 'flex' : 'hidden',
          className
        )}
        hidden={!isActive}
        inert={!isActive || undefined}
        {...rest}
        aria-required={item?.required || undefined}
        aria-invalid={isActive && error ? true : undefined}
        aria-describedby={isActive && error ? errorId : undefined}
      >
        {children}
      </fieldset>
    </QuestionnaireItemContext.Provider>
  );
}

export function QuestionnaireTitle({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLLegendElement>) {
  return (
    <legend
      data-slot="questionnaire-title"
      className={cn('p-0 font-heading text-h4 font-bold text-foreground text-balance', className)}
      {...rest}
    >
      {children}
    </legend>
  );
}

export function QuestionnaireDescription({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLParagraphElement>) {
  if (!children) return null;
  return (
    <p
      data-slot="questionnaire-description"
      className={cn('m-0 font-text text-m text-muted-foreground', className)}
      {...rest}
    >
      {children}
    </p>
  );
}

export function QuestionnaireChoices({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  let order = 0;
  return (
    <div
      data-slot="questionnaire-choices"
      className={cn('mt-2 flex flex-col gap-2', className)}
      {...rest}
    >
      {Children.map(children, (child) => {
        if (!isValidElement(child) || child.type !== QuestionnaireChoice) return child;
        const current = order;
        order += 1;
        return <ChoiceOrderContext.Provider value={current}>{child}</ChoiceOrderContext.Provider>;
      })}
    </div>
  );
}

export interface QuestionnaireChoiceProps extends React.HTMLAttributes<HTMLLabelElement> {
  value: string;
  children: ReactNode;
}

export function QuestionnaireChoice({
  value,
  children,
  className,
  ...rest
}: QuestionnaireChoiceProps) {
  const { active, answers, toggleChoice } = useQuestionnaire('QuestionnaireChoice');
  const configured = useContext(QuestionnaireItemContext);
  const order = useContext(ChoiceOrderContext);
  const item = configured ?? active;
  if (!item) return null;

  const multiple = Boolean(item.multiple);
  const answer = answers[item.name];
  const selected = multiple ? Array.isArray(answer) && answer.includes(value) : answer === value;
  const index =
    order >= 0
      ? order
      : Math.max(item.choices?.findIndex((choice) => choice.value === value) ?? 0, 0);
  const letter = String.fromCharCode(65 + index);

  return (
    <label
      data-slot="questionnaire-choice"
      className={cn(
        'relative flex cursor-pointer items-center gap-3 rounded-control bg-surface px-4 py-3.5 inset-ring-1 inset-ring-border-control transition-[background-color,box-shadow] duration-fast has-[input:focus-visible]:inset-ring-[1.5px] has-[input:focus-visible]:inset-ring-primary has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-primary/12',
        selected ? 'bg-secondary inset-ring-[1.5px] inset-ring-primary' : 'hover:bg-hover',
        className
      )}
      data-selected={selected || undefined}
      data-multiple={multiple || undefined}
      {...rest}
    >
      <input
        className="pointer-events-none absolute h-px w-px opacity-0"
        type={multiple ? 'checkbox' : 'radio'}
        name={item.name}
        value={value}
        checked={selected}
        onChange={() => toggleChoice(item, value)}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-text text-m font-medium text-foreground [&>span:not(:first-child)]:text-s [&>span:not(:first-child)]:leading-4.5 [&>span:not(:first-child)]:font-normal [&>span:not(:first-child)]:text-muted-foreground">
        {children}
      </span>
      <span
        data-slot="questionnaire-choice-mark"
        className={cn(
          'inline-flex size-6 flex-none items-center justify-center rounded-circle text-xs leading-none font-medium transition-colors duration-fast',
          selected ? 'bg-primary text-primary-foreground' : 'bg-gray-100 text-muted-foreground'
        )}
        aria-hidden="true"
      >
        {multiple && selected ? <Icon name="check" size={16} /> : letter}
      </span>
    </label>
  );
}

export interface QuestionnaireInputProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  placeholder?: string;
}

export function QuestionnaireInput({
  label,
  placeholder,
  className,
  ...rest
}: QuestionnaireInputProps) {
  const { active, answers, setInput } = useQuestionnaire('QuestionnaireInput');
  const configured = useContext(QuestionnaireItemContext);
  const id = useDomId();
  const item = configured ?? active;
  if (!item) return null;
  const value = answers[otherKey(item.name)];

  return (
    <div
      data-slot="questionnaire-input"
      className={cn('flex flex-col gap-1.5', className)}
      {...rest}
    >
      <label
        className="font-text text-s leading-4.5 font-medium text-muted-foreground"
        htmlFor={id}
      >
        {label}
      </label>
      <input
        id={id}
        className="min-h-12 w-full rounded-control border-0 bg-surface px-4 py-3 font-text text-l font-normal text-foreground outline-none transition-[background-color,box-shadow] duration-fast inset-ring-1 inset-ring-border-control placeholder:text-faint-foreground hover:bg-muted focus:bg-surface focus:inset-ring-2 focus:inset-ring-primary"
        type="text"
        placeholder={placeholder}
        value={typeof value === 'string' ? value : ''}
        onChange={(event) => setInput(item, event.target.value)}
      />
    </div>
  );
}

export function QuestionnaireError({
  className,
  ...rest
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const { error, errorId } = useQuestionnaire('QuestionnaireError');
  if (!error) return null;
  return (
    <p
      id={errorId}
      data-slot="questionnaire-error"
      className={cn(
        'm-0 flex items-center gap-1.5 font-text text-s leading-4.5 text-error-text',
        className
      )}
      role="alert"
      {...rest}
    >
      <Icon name="alertCircle" size={16} />
      {error}
    </p>
  );
}

export function QuestionnaireActions({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="questionnaire-actions"
      className={cn('mt-1 flex items-center gap-2 [&>:last-child]:ml-auto', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function QuestionnairePrevious({
  label,
  ...rest
}: Omit<React.ComponentProps<typeof Button>, 'children'> & { label?: string }) {
  const labels = useLabels();
  const { isFirst, previous } = useQuestionnaire('QuestionnairePrevious');
  return (
    <Button variant="outline" size="m" disabled={isFirst} onClick={previous} {...rest}>
      {label ?? labels.back}
    </Button>
  );
}

export function QuestionnaireSkip({
  label,
  ...rest
}: Omit<React.ComponentProps<typeof Button>, 'children'> & { label?: string }) {
  const labels = useLabels();
  const { active, isLast, skip } = useQuestionnaire('QuestionnaireSkip');
  if (!active || active.required || isLast) return null;
  return (
    <Button variant="ghost" size="m" onClick={skip} {...rest}>
      {label ?? labels.skip}
    </Button>
  );
}

export function QuestionnaireNext({
  label,
  ...rest
}: Omit<React.ComponentProps<typeof Button>, 'children'> & { label?: string }) {
  const labels = useLabels();
  const { isLast } = useQuestionnaire('QuestionnaireNext');
  if (isLast) return null;
  return (
    <Button variant="primary" size="m" type="submit" {...rest}>
      {label ?? labels.next}
    </Button>
  );
}

export function QuestionnaireSubmit({
  label,
  ...rest
}: Omit<React.ComponentProps<typeof Button>, 'children'> & { label?: string }) {
  const labels = useLabels();
  const { isLast } = useQuestionnaire('QuestionnaireSubmit');
  if (!isLast) return null;
  return (
    <Button variant="secondary" size="m" type="submit" {...rest}>
      {label ?? labels.submit}
    </Button>
  );
}
