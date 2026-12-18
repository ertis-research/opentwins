import React, {type ReactNode} from 'react';
import styles from './styles.module.css';

type Props = {
  /** Planned file name, without extension. The capture goes in the page's img/ folder as <name>.png and <name>-dark.png. */
  name: string;
  /** Alt text the final image will use. */
  alt: string;
  /** What the capture must show: app state, selected elements, sample values. */
  children: ReactNode;
};

/**
 * Reserves the place of a Grafana app screenshot that is not taken yet, and says what it must show.
 * Replace it with the real image once the front-end is stable. Find them all with:
 * grep -rn "<ScreenshotPlaceholder" docs/
 */
export default function ScreenshotPlaceholder({name, alt, children}: Props): ReactNode {
  return (
    <figure className={styles.placeholder} aria-label={`Screenshot pending: ${alt}`}>
      <figcaption className={styles.header}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        <span className={styles.title}>Screenshot pending</span>
        <code className={styles.file}>img/{name}.png</code>
      </figcaption>
      <p className={styles.alt}>{alt}</p>
      <div className={styles.body}>{children}</div>
    </figure>
  );
}
