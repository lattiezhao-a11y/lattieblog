import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { SITE_CONFIG } from './src/site.config';

export default defineConfig({
  site: SITE_CONFIG.url,
  output: 'static',
  integrations: [mdx(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
