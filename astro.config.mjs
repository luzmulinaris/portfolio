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
  redirects: {
    '/es/work/aagos-redes/': '/es/work/aagos-2025/',
    '/es/work/aagos-credencial/': '/es/work/aagos-2025/',
    '/en/work/aagos-redes/': '/en/work/aagos-2025/',
    '/en/work/aagos-credencial/': '/en/work/aagos-2025/',
  },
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
      // Only the public, localized pages: this leaves out the root / (a
      // noindex redirect to /es/) and the private /<code>/ proposal pages.
      filter: (page) => /^\/(es|en)\//.test(new URL(page).pathname),
      i18n: {
        defaultLocale: 'es',
        locales: { es: 'es', en: 'en' },
      },
    }),
  ],
});
