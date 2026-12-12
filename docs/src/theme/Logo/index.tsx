import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useThemeConfig} from '@docusaurus/theme-common';
import {useActivePluginAndVersion} from '@docusaurus/plugin-content-docs/client';
import ThemedImage from '@theme/ThemedImage';
import type {Props} from '@theme/Logo';

// Logo shown while browsing the v2 docs (the "current" docs version).
const V2_LOGO_SRC = 'img/logo-v2.svg';

/**
 * Navbar logo that switches to the OpenTwinsV2 logo on v2 pages.
 * Everywhere else (homepage, v1 docs) it uses the logo from docusaurus.config.js.
 */
export default function Logo(props: Props): ReactNode {
  const {
    siteConfig: {title},
  } = useDocusaurusContext();
  const {
    navbar: {title: navbarTitle, logo},
  } = useThemeConfig();
  const activeVersion = useActivePluginAndVersion()?.activeVersion;
  const isV2 = activeVersion?.name === 'current';

  const {imageClassName, titleClassName, ...propsRest} = props;
  const logoLink = useBaseUrl(logo?.href || '/');
  const v2Src = useBaseUrl(V2_LOGO_SRC);
  const lightSrc = useBaseUrl(logo?.src ?? '');
  const darkSrc = useBaseUrl(logo?.srcDark || logo?.src || '');
  const alt = logo?.alt ?? (navbarTitle ? '' : title);

  const sources = isV2
    ? {light: v2Src, dark: v2Src}
    : {light: lightSrc, dark: darkSrc};

  const image = logo && (
    <ThemedImage
      className={logo.className}
      sources={sources}
      height={logo.height}
      width={logo.width}
      alt={isV2 ? 'OpenTwinsV2 Logo' : alt}
      style={logo.style}
    />
  );

  return (
    <Link
      to={logoLink}
      {...propsRest}
      {...(logo?.target && {target: logo.target})}>
      {image && (imageClassName ? <div className={imageClassName}>{image}</div> : image)}
      {navbarTitle != null && <b className={titleClassName}>{navbarTitle}</b>}
    </Link>
  );
}
