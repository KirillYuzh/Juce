# Forms

## Purpose

Правила полей ввода: что служит видимой подписью, как помечается обязательность и как не потерять доступное имя.

## Requirements

### Requirement: Placeholder служит видимой подписью

The system SHALL use the placeholder as the visible field label by default, SHALL float it above the input text on focus or when the field has a value, and SHALL keep it static when a `label` is provided.

#### Scenario: Поле без label

- **WHEN** `Input` или `Textarea` получает `placeholder` и не получает `label`
- **THEN** над полем нет отдельной подписи, а placeholder показывает назначение поля

#### Scenario: Пустое поле без фокуса

- **WHEN** поле пустое и не в фокусе
- **THEN** placeholder стоит по центру поля

#### Scenario: Фокус или значение

- **WHEN** поле получает фокус или в нём есть значение
- **THEN** placeholder уезжает наверх, уменьшается и остаётся видимым

#### Scenario: Явная подпись

- **WHEN** передан `label`
- **THEN** подпись стоит над полем и связывается с ним через `htmlFor`, а placeholder остаётся внутри поля и не уезжает

### Requirement: Обязательное поле помечается автоматически

The system SHALL render a red asterisk for a required field without extra markup in the consumer, and SHALL allow suppressing it with `requiredMark={false}`.

#### Scenario: Флаг required

- **WHEN** поле получает `required`
- **THEN** рядом с подписью или placeholder появляется красная звёздочка

#### Scenario: Скрытая звёздочка

- **WHEN** у обязательного поля стоит `requiredMark={false}`
- **THEN** звёздочки нет, но поле остаётся обязательным

### Requirement: Доступное имя не теряется

The system SHALL expose an accessible name from `label`, then `aria-label`, then `placeholder`.

#### Scenario: Только placeholder

- **WHEN** у поля нет `label` и `aria-label`
- **THEN** `placeholder` становится доступным именем поля

#### Scenario: Явный aria-label

- **WHEN** передан `aria-label`
- **THEN** он остаётся доступным именем, даже если placeholder короче или содержит подсказку

### Requirement: Значение Select не подменяется

The system SHALL keep the `Select` value as `string | undefined`, SHALL treat an absent value as the placeholder state, and SHALL NOT replace a controlled value that is missing from `options` with another value or write it back to the parent.

#### Scenario: Опции пришли позже

- **WHEN** `options` обновляются и выбранного значения пока нет в списке
- **THEN** выбор сохраняется, `onChange` сам по себе не вызывается, а после появления опции то же значение снова отображается

#### Scenario: Контролируемое значение вне options

- **WHEN** `value` передан, но его нет в `options`
- **THEN** ни одна опция не отмечена, показывается placeholder, и в родителя ничего не пишется

#### Scenario: Пустой выбор

- **WHEN** пользователь ничего не выбрал
- **THEN** состояние — `undefined`, а не пустая строка; hidden input сериализует `''` только для формы

#### Scenario: Когда вызывается onChange

- **WHEN** `Select` монтируется, меняет `options` или получает контролируемый `value`
- **THEN** `onChange` не вызывается; он срабатывает ровно один раз, когда пользователь выбирает опцию

#### Scenario: Закрытие списка

- **WHEN** список открыт и пользователь нажимает `Escape` или кликает снаружи
- **THEN** список закрывается; после `Escape` фокус возвращается на триггер, а после клика снаружи остаётся там, куда его перенёс браузер

### Requirement: Поля и выбор работают в трёх размерах

The system SHALL accept `size` `'s' | 'm' | 'l'` on `Input`, `Textarea`, `Select`, `ChipSelect`, `Checkbox`, `Radio`, `Switch` and `FileUpload`, and SHALL keep the control readable at every size.

#### Scenario: Поле и выбор

- **WHEN** `Input`, `Textarea` или `Select` получает `size`
- **THEN** высота без плавающей подписи 56/44/36 px, с плавающей 56/52/44 px, текст берётся из `--tb-type-size-*`

#### Scenario: Чипы и переключатели

- **WHEN** `ChipSelect`, `Checkbox`, `Radio`, `Switch` или `FileUpload` получает `size`
- **THEN** чипы меняют высоту 48/40/32 px, переключатель масштабирует трек и кнопку, зона загрузки меняет отступ и иконку

#### Scenario: Минимальная цель нажатия

- **WHEN** `Checkbox` или `Radio` получает `size="s"`
- **THEN** область нажатия остаётся не меньше 24 px, поэтому рамка не уменьшается ниже цели

#### Scenario: Pill

- **WHEN** `Input` получает `radius="pill"`
- **THEN** боковой отступ равен половине высоты поля, то есть радиусу скругления
