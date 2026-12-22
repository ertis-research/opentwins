// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion
const lightCodeTheme = require('prism-react-renderer').themes.github;
const darkCodeTheme = require('prism-react-renderer').themes.dracula;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'OpenTwins',
  tagline: 'Open Source Digital Twins Platform',
  url: 'https://ertis-research.github.io',
  baseUrl: '/opentwins',
  onBrokenLinks: 'throw',
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  favicon: 'img/favicon.ico',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'ertis-research', // Usually your GitHub org/user name.
  projectName: 'OpenTwins', // Usually your repo name.
  trailingSlash: false,

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },
  themes: ['@docusaurus/theme-mermaid'],
  clientModules: [require.resolve('./src/clientModules/d3Transition.js')],
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // The current docs (v2, release 2.0.0-alpha.1) are the default and live
          // at /docs. v1 is a separate product line, kept reachable at /docs/v1.
          lastVersion: 'current',
          versions: {
            current: {
              label: 'v2.0.0-alpha.1',
              path: '',
              banner: 'none',
            },
            v1: {
              label: 'v1',
              path: 'v1',
              // v1 is a different product line, not an outdated copy of v2.
              banner: 'none',
            },
          },
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'OpenTwins',
        logo: {
          alt: 'OpenTwins Logo',
          src: 'img/logo.svg',
        },
        items: [
          {
            // Linked by sidebar because each version has different pages.
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'left',
            label: 'Documentation',
          },
          {
            type: 'docsVersionDropdown',
            position: 'right',
          },
          {
            href: 'https://github.com/ertis-research/opentwins',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: `Copyright © ${new Date().getFullYear()} OpenTwins. Built with Docusaurus. Icons from Flaticon.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
        additionalLanguages: ['csharp']
      },
      colorMode: {
        defaultMode: 'dark'
      },
      mermaid: {
        theme: { light: 'neutral', dark: 'dark' },
      },
    }),
};

module.exports = config;
