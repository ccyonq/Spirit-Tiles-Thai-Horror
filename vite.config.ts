import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({command}) => {
  const pkgPath = path.resolve(__dirname, 'package.json');
  let baseVersion = '1.0.0';
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8')) as {version?: string};
    if (pkg.version && pkg.version !== '0.0.0') {
      baseVersion = pkg.version;
    }
  } catch {
    // fallback to 1.0.0
  }

  const buildId =
    command === 'build' ? `${baseVersion}-${Date.now().toString(36)}` : 'dev';

  return {
    base: './',
    define: {
      __APP_VERSION__: JSON.stringify(baseVersion),
      __APP_BUILD_ID__: JSON.stringify(buildId),
    },
    plugins: [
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
      // Automatically stamp dist/version.json and dist/sw.js on every build
      // so installed PWAs always detect and fetch new deployments.
      {
        name: 'pwa-auto-update-stamp',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }

          const versionPayload = {
            version: buildId,
            appVersion: baseVersion,
            buildId,
            builtAt: new Date().toISOString(),
          };
          fs.writeFileSync(
            path.resolve(distDir, 'version.json'),
            `${JSON.stringify(versionPayload, null, 2)}\n`,
            'utf-8'
          );

          const swDistPath = path.resolve(distDir, 'sw.js');
          if (fs.existsSync(swDistPath)) {
            const swContent = fs.readFileSync(swDistPath, 'utf-8');
            const stampedSw = swContent.replace(
              /__SW_CACHE_VERSION__/g,
              buildId
            );
            fs.writeFileSync(swDistPath, stampedSw, 'utf-8');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/firebase')) return 'vendor-firebase';
            if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
            return undefined;
          },
        },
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
