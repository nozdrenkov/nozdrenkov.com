import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import languages from './src/syntax/languages.mjs';
export default defineConfig({
  site: 'https://www.nozdrenkov.com',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  markdown: {
    processor: satteri({ features: { smartPunctuation: false } }),
    shikiConfig: { langs: languages, themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
