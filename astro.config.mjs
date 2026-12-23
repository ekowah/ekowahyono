import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwind from '@astrojs/tailwind';
import vercel from '@astrojs/vercel/serverless';

// Astrofy runs on Vercel with server rendering for the protected admin area.
export default defineConfig({
  site: 'https://ekowahyono.vercel.app',
  output: 'server',
  adapter: vercel(),
  integrations: [mdx(), tailwind()],
});
