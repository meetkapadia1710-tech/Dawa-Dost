import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';

const STATIC_SHELL_EXT_RE = /\.(html|js|css|svg|png|webmanifest|woff2?)$/i;

function normalizeBasePath(base: string | undefined): string {
  if (!base || base === './') return '/';
  const withLeading = base.startsWith('/') ? base : `/${base}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function collectStaticPaths(
  rootDir: string,
  currentDir: string,
  basePath: string,
  outPaths: string[],
  hasher: crypto.Hash,
): void {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      collectStaticPaths(rootDir, fullPath, basePath, outPaths, hasher);
      continue;
    }
    const relPosix = path.relative(rootDir, fullPath).split(path.sep).join('/');
    if (relPosix === 'sw.js' || relPosix === '404.html' || !STATIC_SHELL_EXT_RE.test(relPosix)) {
      continue;
    }
    const publicPath = `${basePath}${relPosix}`;
    outPaths.push(publicPath);
    hasher.update(publicPath);
    hasher.update(fs.readFileSync(fullPath));
  }
}

function staticShellServiceWorkerPlugin(): Plugin {
  let resolvedConfig: ResolvedConfig | null = null;

  return {
    name: 'dawa-dost-static-sw-precache',
    apply: 'build',
    configResolved(config) {
      resolvedConfig = config;
    },
    closeBundle() {
      if (!resolvedConfig) return;
      const outDir = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
      const indexPath = path.join(outDir, 'index.html');
      const fallback404Path = path.join(outDir, '404.html');
      // Copy index.html to 404.html so direct refreshes on client routes load on GitHub Pages.
      if (fs.existsSync(indexPath)) {
        fs.writeFileSync(fallback404Path, fs.readFileSync(indexPath, 'utf8'), 'utf8');
      }

      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const basePath = normalizeBasePath(resolvedConfig.base);
      const staticPaths: string[] = [basePath];
      const hasher = crypto.createHash('sha256');
      collectStaticPaths(outDir, outDir, basePath, staticPaths, hasher);
      const uniqueSortedPaths = Array.from(new Set(staticPaths)).sort();
      const buildVersion = hasher.digest('hex').slice(0, 12);

      const originalSw = fs.readFileSync(swPath, 'utf8');
      const updatedSw = originalSw
        .replace('__DAWA_DOST_BUILD_VERSION__', buildVersion)
        .replace(
          /const PRECACHE_ASSETS = \[[\s\S]*?\];/,
          `const PRECACHE_ASSETS = ${JSON.stringify(uniqueSortedPaths, null, 2)};`,
        );

      fs.writeFileSync(swPath, updatedSw, 'utf8');
    },
  };
}

export default defineConfig({
  base: '/Dawa-Dost/',
  plugins: [react(), staticShellServiceWorkerPlugin()],
});
