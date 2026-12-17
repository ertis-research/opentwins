import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

type Step = {
  key: string;
  title: string;
  text: string;
  /** Same-page anchor (starts with #) or a site route. */
  href: string;
  learnMore: string;
  icon: ReactNode;
  /** Letter badge for optional steps. */
  letter?: string;
};

const iconProps = {
  viewBox: '0 0 24 24',
  width: 28,
  height: 28,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
};

const coreSteps: Step[] = [
  {
    key: 'design',
    title: 'Design',
    text: 'Decide which parts of the real system the twin represents.',
    href: '#design',
    learnMore: '/docs/v2/overview/concepts',
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
      </svg>
    ),
  },
  {
    key: 'define',
    title: 'Define',
    text: 'Create the Things and the twin that describes them.',
    href: '#definition',
    learnMore: '/docs/v2/guides/things/domain-things/create-a-thing',
    icon: (
      <svg {...iconProps}>
        <path d="M12 2l9 5-9 5-9-5z" />
        <path d="M3 12l9 5 9-5" />
        <path d="M3 17l9 5 9-5" />
      </svg>
    ),
  },
  {
    key: 'connect',
    title: 'Connect',
    text: 'Connect the devices that send data to the Things.',
    href: '#connection',
    learnMore: '/docs/v2/guides/connections/how-connections-work',
    icon: (
      <svg {...iconProps}>
        <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
        <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
      </svg>
    ),
  },
  {
    key: 'visualize',
    title: 'Visualize',
    text: 'Show the data in the most useful way.',
    href: '#visualization',
    learnMore: '/docs/v2/guides/dashboards/visualize-thing-data',
    icon: (
      <svg {...iconProps}>
        <path d="M4 20V10" />
        <path d="M10 20V4" />
        <path d="M16 20v-8" />
        <path d="M22 20H2" />
      </svg>
    ),
  },
];

const optionalSteps: Step[] = [
  {
    key: 'ml',
    letter: 'A',
    title: 'Predict with machine learning',
    text: 'Train a model and run it on a schedule with an inference pipeline.',
    href: '#machine-learning',
    learnMore: '/docs/v2/guides/inference-pipelines/create-an-inference-pipeline',
    icon: (
      <svg {...iconProps}>
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
  },
  {
    key: 'semantics',
    letter: 'B',
    title: 'Add semantics',
    text: 'Describe your domain with an ontology and build twins from it.',
    href: '/docs/v2/guides/twins/create-a-twin-from-an-ontology',
    learnMore: '/docs/v2/guides/semantics/manage-ontologies',
    icon: (
      <svg {...iconProps}>
        <circle cx="6" cy="6" r="2.5" />
        <circle cx="18" cy="12" r="2.5" />
        <circle cx="6" cy="18" r="2.5" />
        <path d="M8.2 7.2l7.6 3.6" />
        <path d="M8.2 16.8l7.6-3.6" />
      </svg>
    ),
  },
  {
    key: 'query',
    letter: 'C',
    title: 'Query and validate',
    text: 'Query the twin with SPARQL and validate it with SHACL shapes.',
    href: '/docs/v2/guides/semantics/query-with-sparql',
    learnMore: '/docs/v2/guides/semantics/validate-with-shacl',
    icon: (
      <svg {...iconProps}>
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-5-5" />
      </svg>
    ),
  },
];

function Arrow({className, asListItem}: {className?: string; asListItem?: boolean}) {
  const Tag = asListItem ? 'li' : 'span';
  return (
    <Tag className={clsx(styles.arrow, className)} aria-hidden="true" role={asListItem ? 'presentation' : undefined}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <path d="M4 12h15" />
        <path d="M13 6l6 6-6 6" />
      </svg>
    </Tag>
  );
}

function StepCard({step, optional}: {step: Step; optional?: boolean}) {
  const internal = !step.href.startsWith('#');
  const body = (
    <>
      <span className={styles.icon}>{step.icon}</span>
      <span className={styles.title}>
        {step.letter && <span className={styles.letter}>{step.letter}</span>}
        {step.title}
      </span>
      <span className={styles.text}>{step.text}</span>
    </>
  );
  return (
    <li className={clsx(styles.card, optional && styles.optional)}>
      {internal ? (
        <Link to={step.href} className={styles.main}>
          {body}
        </Link>
      ) : (
        <a href={step.href} className={styles.main}>
          {body}
        </a>
      )}
      <span className={styles.footer}>
        <Link to={step.learnMore} className={styles.learn} aria-label={`Learn more: ${step.title}`}>
          Learn more
        </Link>
      </span>
    </li>
  );
}

export default function QuickstartSteps(): ReactNode {
  return (
    <nav className={styles.wrapper} aria-label="Steps to create a digital twin">
      <ol className={styles.core}>
        {coreSteps.map((step, i) => (
          <React.Fragment key={step.key}>
            <StepCard step={step} />
            {i < coreSteps.length - 1 && <Arrow className={styles.coreArrow} asListItem />}
          </React.Fragment>
        ))}
      </ol>

      <div className={styles.optionalHeader}>
        <Arrow className={styles.downArrow} />
        <span className={styles.optionalLabel}>Optional next steps</span>
      </div>

      <ol className={styles.optionalRow}>
        {optionalSteps.map((step) => (
          <StepCard key={step.key} step={step} optional />
        ))}
      </ol>
    </nav>
  );
}
