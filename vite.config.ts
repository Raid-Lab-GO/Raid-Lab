import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

// Cookieless analytics (Umami Cloud). The deploy workflow passes the site ID from
// the repository variable UMAMI_WEBSITE_ID; without it nothing is injected, so local
// dev, AI Studio and forks send no data. data-domains keeps other hosts out too.
const umamiWebsiteId = process.env.UMAMI_WEBSITE_ID?.trim();

export default defineConfig({
  // GitHub Pages serves the site from /<repo>/; the deploy workflow sets VITE_BASE.
  base: process.env.VITE_BASE || '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'inject-umami-analytics',
      apply: 'build',
      transformIndexHtml: () =>
        umamiWebsiteId
          ? [
              {
                tag: 'script',
                attrs: {
                  defer: true,
                  src: 'https://cloud.umami.is/script.js',
                  'data-website-id': umamiWebsiteId,
                  'data-domains': 'raid-lab-go.github.io',
                },
                injectTo: 'head',
              },
            ]
          : [],
    },
    // Google AI Studio: copies src/assets into dist/ so root-relative URLs like
    // "/src/assets/images/..." (e.g. generate_image output) still resolve in
    // production builds. Keep it so the app keeps working in AI Studio.
    {
      name: 'copy-unbundled-src-assets',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const distDir = path.resolve(root, 'dist');
        const srcAssets = path.resolve(root, 'src/assets');
        if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
          fs.cpSync(srcAssets, path.resolve(distDir, 'src/assets'), { recursive: true, force: true });
        }
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        // Keep the game data and React in their own chunks so an app-only
        // change doesn't force visitors to download the data again.
        advancedChunks: {
          groups: [
            { name: 'data', test: /src[\\/]data[\\/].*\.json$/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
  server: {
    // Google AI Studio sets DISABLE_HMR=true while its agent edits files, to
    // avoid flickering. Keep this switch so the app keeps working there.
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
