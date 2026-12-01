import { useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './architecture-flow.css';

type Layer = 'pages' | 'blocks' | 'patterns' | 'ai' | 'prebuilt' | 'data' | 'ui' | 'lib';

const COPY = {
  ru: {
    layers: {
      pages: 'Страницы',
      blocks: 'Блоки',
      patterns: 'Паттерны',
      ai: 'AI-компоненты',
      prebuilt: 'Prebuilt',
      data: 'Данные',
      ui: 'UI-примитивы',
      lib: 'Утилиты',
    } satisfies Record<Layer, string>,
    can: 'может импортировать',
    own: 'только свой слой',
    caption: 'Стрелка идёт от слоя к тому, что он имеет право импортировать.',
  },
  en: {
    layers: {
      pages: 'Pages',
      blocks: 'Blocks',
      patterns: 'Patterns',
      ai: 'AI components',
      prebuilt: 'Prebuilt',
      data: 'Data',
      ui: 'UI primitives',
      lib: 'Utilities',
    } satisfies Record<Layer, string>,
    can: 'may import',
    own: 'own layer only',
    caption: 'An arrow points from a layer to what it is allowed to import.',
  },
};

// Ровно те правила, что проверяет boundaries/dependencies в eslint.config.js.
const IMPORTS: Record<Layer, Layer[]> = {
  pages: ['blocks', 'patterns', 'ai', 'prebuilt', 'data', 'ui', 'lib'],
  blocks: ['prebuilt', 'ui', 'data', 'lib'],
  patterns: ['ui', 'prebuilt', 'lib'],
  ai: ['ui', 'lib'],
  prebuilt: ['ui', 'lib'],
  data: ['lib'],
  ui: ['lib'],
  lib: [],
};

const POSITION: Record<Layer, { x: number; y: number }> = {
  pages: { x: 170, y: 0 },
  patterns: { x: 0, y: 130 },
  blocks: { x: 340, y: 130 },
  prebuilt: { x: 230, y: 260 },
  ai: { x: 510, y: 260 },
  data: { x: 340, y: 390 },
  ui: { x: 110, y: 390 },
  lib: { x: 230, y: 520 },
};

// Куда ведёт клик по слою: раздел, который объясняет слой.
const DOCS_PATH: Record<Layer, string> = {
  pages: 'foundations/layers',
  blocks: 'components',
  patterns: 'patterns',
  prebuilt: 'components/card',
  ai: 'components/chat',
  data: 'foundations/layers',
  ui: 'components/button',
  lib: 'foundations/tokens',
};

export default function ArchitectureFlow({ lang }: { lang: 'ru' | 'en' }) {
  const copy = COPY[lang];
  const href = (layer: Layer) => `${import.meta.env.BASE_URL}${lang}/${DOCS_PATH[layer]}/`;

  const nodes = useMemo<Node[]>(
    () =>
      (Object.keys(IMPORTS) as Layer[]).map((layer) => ({
        id: layer,
        position: POSITION[layer],
        data: {
          label: (
            <div className="arch-node">
              <a className="arch-node__title" href={href(layer)}>
                {copy.layers[layer]}
              </a>
              <span className="arch-node__can">
                {IMPORTS[layer].length === 0
                  ? copy.own
                  : `${copy.can}: ${IMPORTS[layer].map((item) => copy.layers[item]).join(', ')}`}
              </span>
            </div>
          ),
        },
        style: { width: 220, padding: 0, border: 'none', background: 'none' },
        draggable: false,
      })),
    [copy]
  );

  const edges = useMemo<Edge[]>(
    () =>
      (Object.keys(IMPORTS) as Layer[]).flatMap((from) =>
        IMPORTS[from].map((to) => ({
          id: `${from}-${to}`,
          source: from,
          target: to,
          type: 'smoothstep',
          markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14 },
        }))
      ),
    []
  );

  return (
    <figure className="arch">
      <div className="arch__canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          defaultViewport={{ x: 30, y: 20, zoom: 0.9 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          proOptions={{ hideAttribution: false }}
          aria-label={copy.caption}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      <figcaption>{copy.caption}</figcaption>
    </figure>
  );
}
