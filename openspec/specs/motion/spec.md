# Motion

## Purpose

Единый стандарт движения: длительности и кривые берутся из токенов, декоративная анимация уважает системную настройку, а отклонение ловит `npm run lint:rules` для Tailwind-классов и `npm run lint:css` для CSS `src/styles/*` и вендора.

## Requirements

### Requirement: Движение берётся из токенов

The system SHALL express every transition duration through `--tb-duration-fast|base|slow` and every easing through `--tb-ease-standard`; in components — through Tailwind classes `duration-fast|base|slow` and `ease-standard`/`ease-out` mapped in `src/styles/tailwind.css`.

#### Scenario: Литерал вместо токена

- **WHEN** в Tailwind-классе компонента встречается `duration-[150ms]` или `ease-[cubic-bezier(...)]`
- **THEN** `npm run lint:rules` (правило `no-tailwind-literal`) завершается ошибкой и требует `duration-fast|base|slow` или `ease-standard`

#### Scenario: Многострочное объявление

- **WHEN** в CSS `src/styles/*` (не вендор) значения `transition` перенесены на следующие строки
- **THEN** `npm run lint:css` читает объявление целиком и находит литерал

#### Scenario: Своя кривая

- **WHEN** вместо токена указан `cubic-bezier(...)` в CSS `src/styles/*` или Tailwind-класс `ease-[cubic-bezier(...)]`
- **THEN** `npm run lint:css` или `npm run lint:rules` завершается ошибкой

### Requirement: Свойства перечисляются явно

The system SHALL forbid `transition: all` and Tailwind `transition-all`.

#### Scenario: Переход всех свойств

- **WHEN** компонент объявляет класс `transition-all` или в CSS `src/styles/*` (не вендор) появляется `transition: all var(--tb-duration-fast) var(--tb-ease-standard)`
- **THEN** `npm run lint:rules` или `npm run lint:css` завершается ошибкой

### Requirement: Системная настройка отключает декоративное движение

The system SHALL collapse decorative animation and transitions to an imperceptible duration when `prefers-reduced-motion: reduce` is requested, while keeping progress indicators animated.

#### Scenario: Пользователь отключил движение

- **WHEN** система сообщает `prefers-reduced-motion: reduce`
- **THEN** переходы и декоративные анимации выполняются за `0.01ms`

#### Scenario: Индикатор загрузки

- **WHEN** тот же режим активен и компонент помечен классом `tb-motion-essential`
- **THEN** индикатор продолжает вращаться, потому что передаёт состояние, а не украшение

### Requirement: Защита движения объявлена в одном месте

The system SHALL declare the `prefers-reduced-motion` behavior only in `src/styles`, and SHALL fail when CSS outside `src/styles/motion.css` and vendor declares its own reduced-motion block.

#### Scenario: Локальная копия защиты

- **WHEN** в CSS вне `src/styles/motion.css` и вендора появляется `@media (prefers-reduced-motion: reduce)`
- **THEN** `npm run lint:css` завершается ошибкой и указывает на `src/styles/motion.css`

### Requirement: Стандарт подключается вместе со стилями

The system SHALL load the motion guard from `src/styles/index.css`, so the library, the demo app and Storybook receive it with one styles import.

#### Scenario: Новый потребитель библиотеки

- **WHEN** приложение импортирует `juce-ui/styles.css`
- **THEN** глобальная защита движения применяется без дополнительного импорта

#### Scenario: Демо и Storybook

- **WHEN** открыты демо или Storybook
- **THEN** они подключают тот же `src/styles/index.css` и получают ту же защиту
