import { useLayoutEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Badge } from '../../components/ui/Display';
import { useThemeTokens } from '../../lib/use-theme-tokens';
import styles from './PlatformPage.module.css';

const PROBE = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none';

interface Palette {
  surface: string;
  bg: string;
  text: string;
  border: string;
  borderStrong: string;
  radius: string;
  font: string;
  padding: string;
}

function readPalette(host: HTMLElement): Palette {
  const probe = document.createElement('span');
  probe.style.cssText = PROBE;
  host.appendChild(probe);
  const style = getComputedStyle(probe);
  const color = (role: string) => {
    probe.style.color = `var(${role})`;
    return style.color;
  };
  const palette: Palette = {
    surface: color('--tb-surface'),
    bg: color('--tb-bg-secondary'),
    text: color('--tb-text-primary'),
    border: color('--tb-border'),
    borderStrong: color('--tb-border-strong'),
    radius: style.getPropertyValue('--tb-radius-control').trim(),
    font: style.getPropertyValue('--tb-font-text').trim(),
    padding: style.getPropertyValue('--tb-space-3').trim(),
  };
  probe.remove();
  return palette;
}

interface Stage {
  id: string;
  title: string;
  caption: string;
  badge: string;
  x: number;
  y: number;
}

const STAGES: Stage[] = [
  { id: 'request', title: 'Запрос', caption: 'Вопрос и репозиторий', badge: 'вход', x: 0, y: 132 },
  { id: 'router', title: 'Роутер', caption: 'Выбор стратегии', badge: 'policy', x: 208, y: 132 },
  { id: 'search', title: 'Поиск', caption: 'BM25 и вектор', badge: 'retrieval', x: 416, y: 36 },
  { id: 'graph', title: 'Граф кода', caption: 'Связи и история', badge: 'graph', x: 416, y: 228 },
  { id: 'answer', title: 'Ответ', caption: 'Шаги и цитаты', badge: 'LLM', x: 636, y: 132 },
  { id: 'check', title: 'Проверка', caption: 'Ссылки и тесты', badge: 'guard', x: 852, y: 132 },
];

const LINKS: [string, string][] = [
  ['request', 'router'],
  ['router', 'search'],
  ['router', 'graph'],
  ['search', 'answer'],
  ['graph', 'answer'],
  ['answer', 'check'],
  ['check', 'search'],
];

const stageLabel = (stage: Stage): ReactNode => (
  <div className={styles.flowLabel}>
    <span className={styles.flowTitle}>{stage.title}</span>
    <span className={styles.flowCaption}>{stage.caption}</span>
    <Badge>{stage.badge}</Badge>
  </div>
);

const nodeStyle = (palette: Palette): CSSProperties => ({
  width: 176,
  background: palette.surface,
  color: palette.text,
  border: `1px solid ${palette.borderStrong}`,
  borderRadius: palette.radius,
  fontFamily: palette.font,
  padding: palette.padding,
});

const controlsStyle = (palette: Palette): CSSProperties =>
  ({
    background: palette.surface,
    border: `1px solid ${palette.border}`,
    borderRadius: palette.radius,
    overflow: 'hidden',
    '--xy-controls-button-background-color': palette.surface,
    '--xy-controls-button-border-color': palette.border,
    '--xy-controls-button-color': palette.text,
  }) as CSSProperties;

export function PlatformGraph() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const tokens = useThemeTokens(host);
  const [palette, setPalette] = useState<Palette | null>(null);

  useLayoutEffect(() => {
    if (!host) return;
    setPalette(readPalette(host));
  }, [host, tokens]);

  const graph = useMemo(() => {
    if (!palette) return null;

    const nodes: Node[] = STAGES.map((stage) => ({
      id: stage.id,
      position: { x: stage.x, y: stage.y },
      data: { label: stageLabel(stage) },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      style: nodeStyle(palette),
    }));

    const edges: Edge[] = LINKS.map(([source, target]) => ({
      id: `${source}-${target}`,
      source,
      target,
      style: { stroke: palette.borderStrong, strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: palette.borderStrong },
    }));

    return { nodes, edges };
  }, [palette]);

  return (
    <div ref={setHost} className={styles.flowScene}>
      {graph && palette && (
        <ReactFlow
          key={`${palette.surface}-${palette.borderStrong}`}
          nodes={graph.nodes}
          edges={graph.edges}
          fitView
          nodesConnectable={false}
          edgesFocusable={false}
        >
          <Background color={palette.border} bgColor={palette.bg} gap={20} />
          <Controls style={controlsStyle(palette)} />
          <MiniMap
            pannable
            zoomable
            position="top-right"
            ariaLabel="Мини-карта конвейера"
            bgColor={palette.surface}
            nodeColor={palette.border}
            nodeStrokeColor={palette.borderStrong}
            style={{
              border: `1px solid ${palette.border}`,
              borderRadius: palette.radius,
              width: 140,
              height: 96,
            }}
          />
        </ReactFlow>
      )}
    </div>
  );
}
