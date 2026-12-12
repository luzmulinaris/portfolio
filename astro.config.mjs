// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// GitHub Pages with custom domain: https://luzmulinaris.com (served at the root).
const SITE = 'https://luzmulinaris.com';
const BASE = '/';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },

  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: true,
      // Root -> /es/ is handled by src/pages/index.astro (base-aware), so the
      // automatic locale redirect is disabled to keep it deterministic.
      redirectToDefaultLocale: false,
    },
  },

  integrations: [
    react(),
    mdx(),
    sitemap({
      // The root / page is a noindex redirect to /es/.
      // Exclude it so Search Console doesn't flag "Submitted URL marked
      // 'noindex'" and so the home cluster doesn't emit duplicate hreflang=en.
      filter: (page) => page !== `${SITE}/`,
      i18n: {
        defaultLocale: 'es',
        locales: { es: 'es', en: 'en' },
      },
    }),
  ],
});
