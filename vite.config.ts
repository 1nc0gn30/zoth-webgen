import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cloudflareDevProxyVitePlugin as remixCloudflareDevProxy, vitePlugin as remixVitePlugin } from '@remix-run/dev';
import * as dotenv from 'dotenv';
import UnoCSS from 'unocss/vite';
import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import { optimizeCssModules } from 'vite-plugin-optimize-css-modules';
import tsconfigPaths from 'vite-tsconfig-paths';

/*
 * Vite 8 (rolldown optimizer) does not run the polyfill plugin's esbuild
 * shim-resolver, so prebundled chunks keep bare `vite-plugin-node-polyfills/
 * shims/*` imports the browser cannot resolve (blank app). Alias them to the
 * real dist files so both the optimizer and the dev transform resolve them.
 */
const polyfillShim = (name: string) =>
  fileURLToPath(new URL(`./node_modules/vite-plugin-node-polyfills/shims/${name}/dist/index.js`, import.meta.url));

/*
 * WebContainer needs SharedArrayBuffer -> crossOriginIsolated -> COOP/COEP on
 * EVERY response, not just SSR HTML (entry.server.tsx only covers that).
 * Vite 8's transform middleware bypasses server.headers for .js modules and
 * zothDepsMimeGuardPlugin sends its own headers, so hook writeHead once before
 * any middleware runs and stamp the headers on every response.
 */
function zothIsolationHeadersPlugin(): Plugin {
  return {
    name: 'zoth-isolation-headers',
    enforce: 'pre',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        const orig = res.writeHead.bind(res);
        res.writeHead = ((statusCode: number, ...args: unknown[]) => {
          res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
          res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
          res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

          return (orig as (...a: unknown[]) => ReturnType<typeof res.writeHead>)(statusCode, ...args);
        }) as typeof res.writeHead;
        next();
      });
    },
  };
}

// Load environment variables from multiple files
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });
dotenv.config();

export default defineConfig((config) => {
  return {
    define: {
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
    },
    build: {
      target: 'esnext',
    },
    resolve: {
      alias: {
        'vite-plugin-node-polyfills/shims/buffer': polyfillShim('buffer'),
        'vite-plugin-node-polyfills/shims/global': polyfillShim('global'),
        'vite-plugin-node-polyfills/shims/process': polyfillShim('process'),
      },
    },
    optimizeDeps: {
      include: [
        'react-markdown',
        'remark-gfm',
        'rehype-raw',
        'shiki',
        'react-resizable-panels',
        'react-window',
        '@radix-ui/react-checkbox',
        '@radix-ui/react-dialog',
        '@radix-ui/react-label',
        '@radix-ui/react-tooltip',
        '@radix-ui/react-tabs',
        '@radix-ui/react-switch',
        '@codemirror/autocomplete',
        '@codemirror/commands',
        '@codemirror/language',
        '@codemirror/search',
        '@codemirror/state',
        '@codemirror/view',
        '@lezer/highlight',
        '@nanostores/react',
        'nanostores',
        'framer-motion',
        'lucide-react',
        'clsx',
        'tailwind-merge',
        'diff',
        'file-saver',
        'jszip',
        'js-cookie',
        'react-toastify',
        'zustand',
        '@webcontainer/api',
        'isomorphic-git',
        'isomorphic-git/http/web',
        '@ai-sdk/openai',
        '@ai-sdk/google',
        '@ai-sdk/anthropic',
        '@ai-sdk/amazon-bedrock',
        '@ai-sdk/cerebras',
        '@ai-sdk/cohere',
        '@ai-sdk/deepseek',
        '@ai-sdk/fireworks',
        '@ai-sdk/mistral',
        '@openrouter/ai-sdk-provider',
        'ollama-ai-provider',
        '@codemirror/lang-cpp',
        '@codemirror/lang-css',
        '@codemirror/lang-html',
        '@codemirror/lang-javascript',
        '@codemirror/lang-json',
        '@codemirror/lang-markdown',
        '@codemirror/lang-python',
        '@codemirror/lang-sass',
        '@codemirror/lang-vue',
        '@codemirror/lang-wast',
        '@uiw/codemirror-theme-vscode',
        '@radix-ui/react-collapsible',
        '@radix-ui/react-context-menu',
        '@radix-ui/react-popover',
        '@radix-ui/react-scroll-area',
        '@xterm/addon-fit',
        '@xterm/addon-web-links',
        '@xterm/xterm',
        'chart.js',
        'class-variance-authority',
        'date-fns',
        'istextorbinary',
        'jspdf',
        'path-browserify',
        'react-chartjs-2',
        'react-icons/bi',
        'react-icons/bs',
        'react-icons/fa',
        'react-icons/si',
        'react-icons/tb',
        'react-qrcode-logo',
        'rehype-sanitize',
        'unist-util-visit',
        'vite-plugin-node-polyfills/shims/process',
        'react-dnd',
        'react-dnd-html5-backend',
        'remix-island',
        'remix-utils/client-only',
      ],
    },
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      allowedHosts: ['localhost', '127.0.0.1', 'zothos.tailb0828c.ts.net', '.ts.net'],

      /*
       * WebContainer needs SharedArrayBuffer → crossOriginIsolated, which
       * requires COOP/COEP on EVERY response. entry.server.tsx only covers
       * SSR HTML; Vite-served modules/assets need them too, or the container
       * worker dies with "SharedArrayBuffer transfer requires
       * self.crossOriginIsolated". Loopback-only bind keeps this safe.
       */
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
        'Cross-Origin-Resource-Policy': 'cross-origin',
      },
      warmup: {
        clientFiles: ['./app/root.tsx', './app/routes/**/*.tsx'],
      },
    },
    plugins: [
      nodePolyfills({
        include: ['buffer', 'process', 'util', 'stream'],
        globals: {
          Buffer: true,
          process: true,
          global: true,
        },
        protocolImports: true,
        exclude: ['child_process', 'fs', 'path'],
      }),
      {
        name: 'buffer-polyfill',
        transform(code, id) {
          if (id.includes('env.mjs')) {
            return {
              code: `import { Buffer } from 'buffer';\n${code}`,
              map: null,
            };
          }

          return null;
        },
      },
      config.mode !== 'test' && remixCloudflareDevProxy(),
      remixVitePlugin({
        future: {
          v3_fetcherPersist: true,
          v3_relativeSplatPath: true,
          v3_throwAbortReason: true,
          v3_lazyRouteDiscovery: true,
        },
      }),
      UnoCSS(),
      tsconfigPaths(),
      zothIsolationHeadersPlugin(),
      zothDepsMimeGuardPlugin(),
      chrome129IssuePlugin(),
      config.mode === 'production' && optimizeCssModules({ apply: 'build' }),
    ],
    envPrefix: [
      'VITE_',
      'OPENAI_LIKE_API_BASE_URL',
      'OPENAI_LIKE_API_MODELS',
      'OLLAMA_API_BASE_URL',
      'LMSTUDIO_API_BASE_URL',
      'TOGETHER_API_BASE_URL',
    ],
    test: {
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/cypress/**',
        '**/.{idea,git,cache,output,temp}/**',
        '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
        '**/tests/preview/**', // Exclude preview tests that require Playwright
        '**/tests/e2e/**', // Exclude e2e tests that require Playwright
      ],
    },
  };
});

function zothDepsMimeGuardPlugin() {
  return {
    name: 'zothDepsMimeGuardPlugin',
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/node_modules/.vite/deps/')) {
          const cleanPath = req.url.split('?')[0];
          const fileName = path.basename(cleanPath);
          const viteDir = path.resolve(process.cwd(), 'node_modules/.vite');
          const primaryFile = path.join(viteDir, 'deps', fileName);

          let resolvedFile: string | null = null;

          if (fs.existsSync(primaryFile)) {
            resolvedFile = primaryFile;
          } else if (fs.existsSync(viteDir)) {
            const entries = fs.readdirSync(viteDir);

            for (const entry of entries) {
              if (entry.startsWith('deps')) {
                const candidate = path.join(viteDir, entry, fileName);

                if (fs.existsSync(candidate)) {
                  resolvedFile = candidate;
                  break;
                }
              }
            }
          }

          if (resolvedFile) {
            const isMap = fileName.endsWith('.map');
            res.statusCode = 200;
            res.setHeader(
              'Content-Type',
              isMap ? 'application/json; charset=utf-8' : 'application/javascript; charset=utf-8',
            );
            res.setHeader('Cache-Control', 'no-cache');

            let text = fs.readFileSync(resolvedFile, 'utf8');

            /*
             * Vite 8's rolldown optimizer leaves bare polyfill-shim imports in
             * prebundled chunks (the plugin's esbuild resolver never runs).
             * Rewrite them to the optimized shim files the browser can load.
             */
            if (!isMap) {
              /*
               * Version every intra-deps import the same way Vite's import
               * analysis versions app-side imports (?v=browserHash). Without
               * this, "./react.js" and "react.js?v=…" load as two modules and
               * React's shared internals end up null (duplicate React).
               */
              let browserHash = '';

              try {
                browserHash =
                  JSON.parse(fs.readFileSync(path.join(viteDir, 'deps', '_metadata.json'), 'utf8')).browserHash || '';
              } catch {
                /* metadata absent — keep unversioned */
              }

              const vq = browserHash ? `?v=${browserHash}` : '';

              const shims: Array<[string, string]> = [
                ['buffer', 'vite-plugin-node-polyfills_shims_buffer.js'],
                ['global', 'vite-plugin-node-polyfills_shims_global.js'],
                ['process', 'vite-plugin-node-polyfills_shims_process.js'],
              ];

              for (const [name, file] of shims) {
                text = text.replaceAll(
                  `"vite-plugin-node-polyfills/shims/${name}"`,
                  `"/node_modules/.vite/deps/${file}${vq}"`,
                );
              }
              text = text.replace(
                /(from\s*|import\(\s*)"\.\/([^"]+)"/g,
                (_m, lead, rel) => `${lead}"/node_modules/.vite/deps/${rel}${vq}"`,
              );
            }

            res.end(text);

            return;
          }
        }

        next();
      });
    },
  };
}

function chrome129IssuePlugin() {
  return {
    name: 'chrome129IssuePlugin',
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        const raw = req.headers['user-agent']?.match(/Chrom(e|ium)\/([0-9]+)\./);

        if (raw) {
          const version = parseInt(raw[2], 10);

          if (version === 129) {
            res.setHeader('content-type', 'text/html');
            res.end(
              '<body><h1>Please use Chrome Canary or latest Chrome for testing.</h1><p>Chrome 129 had an upstream issue with JavaScript modules & Vite local development.</p><p><b>Note:</b> This only impacts <u>local development</u>. `pnpm run build` and `pnpm run start` will work fine in this browser.</p></body>',
            );

            return;
          }
        }

        next();
      });
    },
  };
}
