// @ts-check
import { defineConfig } from 'astro/config';

// User site: https://weipm.com — no base path.
export default defineConfig({
  site: 'https://weipm.com',
  vite: {
    server: {
      fs: {
        // Keep Vite's default exclusions and protect local copies of personal files.
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.private/**'],
      },
    },
  },
});
