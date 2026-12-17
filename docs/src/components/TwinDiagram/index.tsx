import React, {useState, type ReactNode, type KeyboardEvent} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

type Kind = 'context' | 'domain' | 'resource' | 'model';

type NodeDef = {
  id: string;
  label: string;
  kind: Kind;
  kindLabel: string;
  subtitle: string;
  thingId?: string;
  properties: [string, string][];
  text: string;
  /** Added after `text` when the machine learning part is shown. */
  mlText?: string;
  guide: string;
  ml?: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
};

const nodes: NodeDef[] = [
  {
    id: 'site',
    label: 'Malaga plant',
    kind: 'context',
    kindLabel: 'Context node',
    subtitle: 'context node',
    thingId: 'urn:demo:plant:site-malaga',
    properties: [
      ['city', 'Malaga'],
      ['country', 'Spain'],
    ],
    text: 'Gives the twin its place in the real world. It holds descriptive properties and has no behaviour.',
    guide: '/docs/v2/guides/twins/create-a-twin',
    x: 415, y: 50, w: 170, h: 56,
  },
  {
    id: 'line',
    label: 'Line 1',
    kind: 'context',
    kindLabel: 'Context node',
    subtitle: 'context node',
    thingId: 'urn:demo:plant:line-1',
    properties: [['nominalRatePerHour', '240']],
    text: 'Groups the machines of the production line.',
    guide: '/docs/v2/guides/twins/create-a-twin',
    x: 415, y: 140, w: 170, h: 56,
  },
  {
    id: 'press',
    label: 'Press 1',
    kind: 'domain',
    kindLabel: 'Domain Thing',
    subtitle: 'domain Thing',
    thingId: 'urn:demo:workshop:press-1',
    properties: [
      ['rpm', 'number'],
      ['temperature', 'number (°C)'],
      ['vibration', 'number'],
      ['pressure', 'number'],
    ],
    text: 'Copies the MQTT telemetry to its state. Emits OVERHEATING when the temperature is above 90 °C, and TEMPERATURE_NORMAL otherwise.',
    guide: '/docs/v2/guides/things/domain-things/create-a-thing',
    x: 282, y: 250, w: 170, h: 56,
  },
  {
    id: 'andon',
    label: 'Line 1 andon light',
    kind: 'domain',
    kindLabel: 'Domain Thing',
    subtitle: 'domain Thing',
    thingId: 'urn:demo:workshop:andon-1',
    properties: [
      ['overheating', 'boolean'],
      ['failurePredicted', 'boolean'],
      ['alarm', 'boolean, derived'],
      ['color', 'string, derived'],
    ],
    text: 'Records the OVERHEATING and TEMPERATURE_NORMAL events of Press 1 in overheating. alarm and color are derived properties: the light is red when overheating or failurePredicted is true.',
    mlText: 'With the machine learning part, it also records the FAILURE_PREDICTION events of the pipeline in failurePredicted, so the light turns red when Press 1 overheats, when the model predicts a failure, or both.',
    guide: '/docs/v2/guides/things/domain-things/react-to-events',
    x: 545, y: 250, w: 170, h: 56,
  },
  {
    id: 'connection',
    label: 'Demo workshop sensors',
    kind: 'resource',
    kindLabel: 'Resource Thing (connection)',
    subtitle: 'resource Thing · connection',
    thingId: 'urn:connections:mqtt:demo-workshop',
    properties: [['topics', 'demo/workshop/#']],
    text: 'Subscribes to the MQTT broker and publishes each message as an mqtt:telemetry event.',
    guide: '/docs/v2/guides/connections/connect-mqtt',
    x: 4, y: 250, w: 164, h: 56,
  },
  {
    id: 'pipeline',
    label: 'Press failure',
    kind: 'resource',
    kindLabel: 'Resource Thing (inference pipeline)',
    subtitle: 'resource Thing · pipeline',
    thingId: 'urn:inference-pipelines:press-failure',
    properties: [
      ['schedule', 'every minute'],
      ['model', 'press-failure'],
      ['output event', 'FAILURE_PREDICTION'],
    ],
    text: 'Every minute, reads the state of Press 1, calls the model and publishes the prediction as a FAILURE_PREDICTION event. It works with the twin, but it is not part of it.',
    guide: '/docs/v2/guides/inference-pipelines/create-an-inference-pipeline',
    ml: true,
    x: 392, y: 400, w: 216, h: 54,
  },
  {
    id: 'model',
    label: 'press-failure',
    kind: 'model',
    kindLabel: 'Model (not a Thing)',
    subtitle: 'model',
    properties: [
      ['inputs', 'rpm, temperature, vibration, pressure, machine_type'],
      ['output', 'failure'],
    ],
    text: 'Ludwig model trained with kMLOps and served by Bentloy. Models are not Things.',
    guide: '/docs/v2/guides/models/train-a-model',
    ml: true,
    x: 392, y: 494, w: 216, h: 48,
  },
];

const byId = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<string, NodeDef>;
const mlIds = new Set(nodes.filter((n) => n.ml).map((n) => n.id));

type Pt = [number, number];
const top = (n: NodeDef, dx = 0): Pt => [n.x + n.w / 2 + dx, n.y];
const bottom = (n: NodeDef, dx = 0): Pt => [n.x + n.w / 2 + dx, n.y + n.h];
const left = (n: NodeDef): Pt => [n.x, n.y + n.h / 2];
const right = (n: NodeDef): Pt => [n.x + n.w, n.y + n.h / 2];

type EdgeKind = 'composition' | 'event' | 'assoc' | 'call';
type Edge = {
  key: string;
  kind: EdgeKind;
  from: Pt;
  to: Pt;
  label?: string[];
  lx?: number;
  ly?: number;
  anchor?: 'start' | 'middle' | 'end';
  ml?: boolean;
  /** Hidden when the machine learning part is shown. */
  coreOnly?: boolean;
};

const edges: Edge[] = [
  {key: 'site-line', kind: 'composition', from: bottom(byId.site), to: top(byId.line), label: ['hasChild'], lx: 508, ly: 127, anchor: 'start'},
  {key: 'line-press', kind: 'composition', from: bottom(byId.line), to: top(byId.press), label: ['hasChild'], lx: 410, ly: 226, anchor: 'end'},
  {key: 'line-andon', kind: 'composition', from: bottom(byId.line), to: top(byId.andon), label: ['hasChild'], lx: 590, ly: 226, anchor: 'start'},
  // TODO: connections emit the fixed event type mqtt:telemetry (Dec 2026). Update this label, and the
  // connection and Press 1 texts above, when a connection can emit other event names.
  {key: 'conn-press', kind: 'event', from: right(byId.connection), to: left(byId.press), label: ['mqtt:telemetry'], lx: 210, ly: 244, anchor: 'middle'},
  {key: 'press-andon', kind: 'event', from: right(byId.press), to: left(byId.andon), label: ['OVERHEATING', 'TEMPERATURE_NORMAL'], lx: 491, ly: 326, anchor: 'middle'},
  {key: 'pipe-press', kind: 'call', from: top(byId.pipeline, -60), to: bottom(byId.press), label: ['reads state'], lx: 392, ly: 352, anchor: 'end', ml: true},
  {key: 'pipe-andon', kind: 'event', from: top(byId.pipeline, 40), to: bottom(byId.andon, -20), label: ['FAILURE_PREDICTION'], lx: 584, ly: 352, anchor: 'start', ml: true},
  {key: 'pipe-model', kind: 'call', from: bottom(byId.pipeline), to: top(byId.model), label: ['predict'], lx: 510, ly: 480, anchor: 'start', ml: true},
];

function edgeMarkers(kind: EdgeKind): {start?: string; end?: string} {
  switch (kind) {
    case 'composition':
      return {start: 'url(#otd-diamond)'};
    case 'event':
      return {end: 'url(#otd-arrow-event)'};
    case 'assoc':
      return {end: 'url(#otd-arrow-open)'};
    default:
      return {};
  }
}

const kindClass: Record<Kind, string> = {
  context: styles.context,
  domain: styles.domain,
  resource: styles.resource,
  model: styles.model,
};

function NodeShape({n, selected, onSelect}: {n: NodeDef; selected: boolean; onSelect: () => void}) {
  const onKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    }
  };
  const rx = n.kind === 'model' ? n.h / 2 : 10;
  return (
    <g
      className={clsx(styles.node, kindClass[n.kind], selected && styles.selected, n.ml && styles.mlFade)}
      role="button"
      tabIndex={0}
      aria-label={`${n.label}, ${n.kindLabel}`}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={onKeyDown}>
      <rect className={styles.shape} x={n.x} y={n.y} width={n.w} height={n.h} rx={rx} />
      <text className={styles.nodeLabel} x={n.x + n.w / 2} y={n.y + n.h / 2 - 4} textAnchor="middle">
        {n.label}
      </text>
      <text className={styles.nodeSub} x={n.x + n.w / 2} y={n.y + n.h / 2 + 14} textAnchor="middle">
        {n.subtitle}
      </text>
    </g>
  );
}

function LegendLine({kind}: {kind: EdgeKind}) {
  const m = edgeMarkers(kind);
  return (
    <svg className={styles.legendSvg} viewBox="0 0 44 16" width="33" height="12" aria-hidden="true" focusable="false">
      <line
        className={clsx(styles.edge, styles[`edge_${kind}`])}
        x1={kind === 'composition' ? 2 : 2}
        y1="8"
        x2="40"
        y2="8"
        markerStart={m.start}
        markerEnd={m.end}
      />
    </svg>
  );
}

function LegendBox({kind}: {kind: Kind}) {
  return (
    <svg className={clsx(styles.legendSvg, kindClass[kind])} viewBox="0 0 32 16" width="24" height="12" aria-hidden="true" focusable="false">
      <rect className={styles.shape} x="1.5" y="1.5" width="29" height="13" rx={kind === 'model' ? 6.5 : 3} />
    </svg>
  );
}

export default function TwinDiagram(): ReactNode {
  const [ml, setMl] = useState(false);
  const [selectedId, setSelectedId] = useState('press');

  const effectiveId = !ml && mlIds.has(selectedId) ? 'press' : selectedId;
  const selected = byId[effectiveId];

  const visibleNodes = nodes.filter((n) => ml || !n.ml);
  const visibleEdges = edges.filter((e) => (ml ? !e.coreOnly : !e.ml));

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <button
          type="button"
          className={clsx(styles.toggle, ml && styles.toggleOn)}
          aria-pressed={ml}
          onClick={() => setMl((v) => !v)}>
          <span className={styles.track} aria-hidden="true">
            <span className={styles.thumb} />
          </span>
          Show the machine learning part
        </button>
      </div>

      <div className={styles.layout}>
        <div className={styles.diagram}>
          <svg
            className={styles.svg}
            viewBox={ml ? '0 0 760 550' : '0 0 760 380'}
            role="group"
            aria-label="Diagram of the ACME Metal Parts digital twin. Select a node to see its details.">
            <defs>
              <marker id="otd-diamond" viewBox="0 0 16 12" refX="0" refY="6" markerWidth="16" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto">
                <path className={styles.markDiamond} d="M0,6 L8,0 L16,6 L8,12 Z" />
              </marker>
              <marker id="otd-arrow-event" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
                <path className={styles.markEvent} d="M0,0 L10,5 L0,10 Z" />
              </marker>
              <marker id="otd-arrow-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
                <path className={styles.markOpen} d="M1,1 L9,5 L1,9" />
              </marker>
            </defs>

            <rect className={styles.twinBox} x="262" y="10" width="490" height="360" rx="14" />
            <text className={styles.twinLabel} x="278" y="34">
              Twin urn:demo:line-1:twin
            </text>

            {visibleEdges.map((e) => {
              const m = edgeMarkers(e.kind);
              return (
                <g key={e.key} className={e.ml ? styles.mlFade : undefined}>
                  <line
                    className={clsx(styles.edge, styles[`edge_${e.kind}`])}
                    x1={e.from[0]}
                    y1={e.from[1]}
                    x2={e.to[0]}
                    y2={e.to[1]}
                    markerStart={m.start}
                    markerEnd={m.end}
                  />
                  {e.label && (
                    <text
                      className={clsx(styles.edgeLabel, e.kind === 'event' && styles.edgeLabelEvent)}
                      x={e.lx}
                      y={e.ly}
                      textAnchor={e.anchor}>
                      {e.label.map((l, i) => (
                        <tspan key={l} x={e.lx} dy={i === 0 ? 0 : 15}>
                          {l}
                        </tspan>
                      ))}
                    </text>
                  )}
                </g>
              );
            })}

            {visibleNodes.map((n) => (
              <NodeShape key={n.id} n={n} selected={n.id === effectiveId} onSelect={() => setSelectedId(n.id)} />
            ))}
          </svg>
        </div>

        <aside className={styles.panel} aria-live="polite" aria-label="Node details">
          <h3 className={styles.panelTitle}>{selected.label}</h3>
          <span className={clsx(styles.badge, kindClass[selected.kind])}>{selected.kindLabel}</span>
          {selected.thingId ? (
            <p className={styles.panelRow}>
              <strong>ID</strong> <code>{selected.thingId}</code>
            </p>
          ) : (
            <p className={styles.panelRow}>
              <strong>ID</strong> None. Models are not Things.
            </p>
          )}
          <p className={styles.panelRow}>{selected.text}</p>
          {ml && selected.mlText && <p className={styles.panelRow}>{selected.mlText}</p>}
          <p className={styles.panelHeading}>Properties</p>
          <ul className={styles.props}>
            {selected.properties.map(([k, v]) => (
              <li key={k}>
                <code>{k}</code>: {v}
              </li>
            ))}
          </ul>
          <Link to={selected.guide} className={styles.learn}>
            Learn more
          </Link>
        </aside>
      </div>

      <ul className={styles.legend} aria-label="Legend">
        <li><LegendBox kind="context" /> Context node</li>
        <li><LegendBox kind="domain" /> Domain Thing</li>
        <li><LegendBox kind="resource" /> Resource Thing</li>
        <li><LegendBox kind="model" /> Model</li>
        <li><LegendLine kind="composition" /> Composition (hasChild)</li>
        <li><LegendLine kind="event" /> Event</li>
        <li><LegendLine kind="call" /> Reads or calls (pipeline)</li>
      </ul>
    </div>
  );
}
