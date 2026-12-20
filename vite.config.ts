import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'serve-exact-khai-minh-html',
        configureServer(server) {
          const exactHtmlPath = path.resolve(
            __dirname,
            'public/assets/aistudio/_ng_D_ng_Khai_Minh_45112adc.html',
          );
          let cachedMtime = -1;
          let cachedHtml: Buffer | null = null;

          const getExactHtml = (): Buffer => {
            const stat = fs.statSync(exactHtmlPath);
            if (!cachedHtml || stat.mtimeMs !== cachedMtime) {
              cachedHtml = fs.readFileSync(exactHtmlPath);
              cachedMtime = stat.mtimeMs;
            }
            return cachedHtml;
          };

          server.middlewares.use((req, res, next) => {
            const pathname = (req.url || '/').split('?')[0];
            if (
              (req.method === 'GET' || req.method === 'HEAD') &&
              (pathname === '/' || pathname === '/index.html')
            ) {
              if (fs.existsSync(exactHtmlPath)) {
                const html = getExactHtml();
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.setHeader('Content-Length', html.length);
                res.setHeader('Cache-Control', 'no-cache');
                res.end(req.method === 'HEAD' ? undefined : html);
                return;
              }
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const exactHtmlPath = path.resolve(
            __dirname,
            'public/assets/aistudio/_ng_D_ng_Khai_Minh_45112adc.html',
          );
          const distHtmlPath = path.resolve(__dirname, 'dist/index.html');
          if (fs.existsSync(exactHtmlPath) && fs.existsSync(path.dirname(distHtmlPath))) {
            fs.copyFileSync(exactHtmlPath, distHtmlPath);
          }
        },
      },
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
