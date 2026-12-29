import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Public release vs. private preview.
 * - Without VITE_PUBLIC_URL (default): preview build. Stays noindex, social image URLs stay relative.
 * - With VITE_PUBLIC_URL=https://…/ (set by the GitHub Pages workflow): indexable public build with a canonical
 *   link and absolute og:/twitter: URLs, which X and other link previews require.
 */
function releaseHead(publicUrl: string | undefined): Plugin {
  return {
    name: 'release-head',
    transformIndexHtml(html) {
      if (!publicUrl) return html;
      const base = publicUrl.endsWith('/') ? publicUrl : publicUrl + '/';
      return html
        .replace(/\s*<!-- Preview build:[^>]*-->\s*<meta name="robots"[^>]*>/, '\n    <meta name="robots" content="index, follow" />')
        .replace(/\s*<meta name="claude:search"[^>]*>/, '')
        .replace(/content="\.\/og\.png"/g, `content="${base}og.png"`)
        .replace('<meta property="og:type"', `<link rel="canonical" href="${base}" />\n    <meta property="og:url" content="${base}" />\n    <meta property="og:type"`);
    },
  };
}

// Relative base so the static build works from any folder: a private preview host or a GitHub Pages project path.
export default defineConfig({
  base: './',
  plugins: [react(), releaseHead(process.env.VITE_PUBLIC_URL)],
  build: { target: 'es2020', cssCodeSplit: false, assetsInlineLimit: 4096, sourcemap: false },
  test: { environment: 'jsdom', include: ['src/__tests__/**/*.test.{ts,tsx}'], setupFiles: [] },
} as never);
