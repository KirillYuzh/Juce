import { useState } from 'react';
import SideRays from '@kit/patterns/using-other-libs/react-bits/backgrounds/SideRays/SideRays';
import { useThemeTokens } from '@kit/lib/use-theme-tokens';
import { Button } from '@kit/components/ui/button';
import { Heading } from '@kit/components/ui/heading';
import { Text } from '@kit/components/ui/text';
import { storyUrl } from '@docs/lib/links';
import './docs-hero.css';

const COPY = {
  ru: {
    eyebrow: 'React UI-кит',
    title: 'Juce',
    lead: 'Примитивы, AI-паттерны, блоки и страницы. Темы по data-theme, токены вместо литералов, клавиатура и скринридер с первого дня.',
    install: 'Установка',
    storybook: 'Компоненты в Storybook',
    layers: 'Слои и границы',
  },
  en: {
    eyebrow: 'React UI kit',
    title: 'Juce',
    lead: 'Primitives, AI patterns, blocks and pages. Themes by data-theme, tokens instead of literals, keyboard and screen reader support from day one.',
    install: 'Install',
    storybook: 'Components in Storybook',
    layers: 'Layers and boundaries',
  },
};

export default function DocsHero({
  lang,
  installHref,
  layersHref,
}: {
  lang: 'ru' | 'en';
  installHref: string;
  layersHref: string;
}) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const { text, accent, dark } = useThemeTokens(host);
  const copy = COPY[lang];

  return (
    <section className="docs-hero" ref={setHost}>
      <div className="docs-hero__rays" aria-hidden="true">
        <SideRays
          rayColor1={accent}
          rayColor2={text}
          lightMode={!dark}
          origin="right"
          intensity={2.2}
          opacity={0.85}
        />
      </div>
      <div className="docs-hero__scrim" aria-hidden="true" />
      <div className="docs-hero__content">
        <Text as="span" size="s" weight="semibold" tone="tertiary">
          {copy.eyebrow}
        </Text>
        <Heading level={1} id="_top">
          {copy.title}
        </Heading>
        <Text size="l" tone="secondary">
          {copy.lead}
        </Text>
        <div className="docs-hero__actions">
          <Button href={installHref}>{copy.install}</Button>
          <Button variant="outline" href={storyUrl('primitives-button--docs')}>
            {copy.storybook}
          </Button>
          <Button variant="ghost" href={layersHref}>
            {copy.layers}
          </Button>
        </div>
      </div>
    </section>
  );
}
