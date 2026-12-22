import React, {type ReactNode} from 'react';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';
import DocVersionRoot from '@theme-original/DocVersionRoot';
import type DocVersionRootType from '@theme/DocVersionRoot';
import type {WrapperProps} from '@docusaurus/types';

type Props = WrapperProps<typeof DocVersionRootType>;

// Favicon shown while browsing the v2 docs (the "current" docs version).
const V2_FAVICON_SRC = 'img/logo-v2.svg';

/**
 * Adds the OpenTwinsV2 favicon on v2 pages. It is declared after the
 * site-wide favicon, so browsers use it instead.
 */
export default function DocVersionRootWrapper(props: Props): ReactNode {
  const v2Favicon = useBaseUrl(V2_FAVICON_SRC);
  const isV2 = props.version.version === 'current';
  return (
    <>
      {isV2 && (
        <Head>
          <link rel="icon" type="image/svg+xml" href={v2Favicon} />
        </Head>
      )}
      <DocVersionRoot {...props} />
    </>
  );
}
